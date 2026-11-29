import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE_URL; // e.g. http://taxbilling-dev-alb-123.us-east-1.elb.amazonaws.com

export const options = {
  stages: [
    { duration: '1m', target: 10 },  // ramp up to 10 virtual users
    { duration: '6m', target: 30 },  // hold at 30 (failover happens here)
    { duration: '1m', target: 0 },   // ramp down
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],    // under 1% errors
    http_req_duration: ['p(95)<300'],  // p95 under 300 ms
  },
};

export default function () {
  const list = http.get(`${BASE}/bills`, { tags: { endpoint: 'list' } });
  check(list, { 'GET /bills 200': (r) => r.status === 200 });

  const one = http.get(`${BASE}/bills/R-1001`, { tags: { endpoint: 'single' } });
  check(one, { 'GET /bills/{id} 200': (r) => r.status === 200 });

  sleep(1);
}
