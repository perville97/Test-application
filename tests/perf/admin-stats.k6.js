// ENF-PERF-02. Précharger MongoDB avec au moins 10 000 courses PAYEE avant le lancement.
// BASE_URL=http://localhost:3000 TOKEN=... k6 run tests/perf/admin-stats.k6.js
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: { stats: { executor: 'constant-vus', vus: 20, duration: '1m' } },
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE = __ENV.BASE_URL || 'http://localhost:3000';
const TOKEN = __ENV.TOKEN;

export default function () {
  if (!TOKEN) throw new Error('Définir TOKEN avec un JWT administrateur valide');
  const response = http.get(`${BASE}/api/admin/stats`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  check(response, {
    'statut 200': r => r.status === 200,
    'corps JSON': r => r.headers['Content-Type']?.includes('application/json'),
  });
}
