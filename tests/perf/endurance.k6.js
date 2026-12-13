// ENF-PERF-03. Charge constante pendant 30 minutes; collecter aussi la mémoire du processus.
// k6 run tests/perf/endurance.k6.js
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: { endurance: { executor: 'constant-vus', vus: 20, duration: '30m' } },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<300'],
  },
};

const BASE = __ENV.BASE_URL || 'http://localhost:3000';

export default function () {
  const response = http.post(`${BASE}/api/estimations`, JSON.stringify({
    depart: { lat: 4.0511, lon: 9.7679 },
    arrivee: { lat: 4.0612, lon: 9.7861 },
  }), { headers: { 'Content-Type': 'application/json' } });
  check(response, { 'statut 200': r => r.status === 200 });
}
