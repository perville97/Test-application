/**
 * Prépare 10 000 courses payées en passant par l'API publique.
 * À exécuter seulement sur une base de performance isolée: /api/test/reset efface
 * les données de cette base. Aucun accès direct à MongoDB ou aux modules internes.
 * Usage: BASE_URL=http://localhost:3000 ALLOW_DEMO_RESET=1 node tests/perf/precharger-stats.mjs
 */
const base = new URL(process.env.BASE_URL || 'http://localhost:3000');
if (base.hostname !== 'localhost' && base.hostname !== '127.0.0.1') {
  throw new Error('Le préchargement est limité à un serveur local isolé.');
}
if (process.env.ALLOW_DEMO_RESET !== '1') {
  throw new Error('Confirmer la remise à zéro de la base locale avec ALLOW_DEMO_RESET=1.');
}

const positions = {
  depart: { lat: 4.0511, lon: 9.7679 },
  arrivee: { lat: 4.0511 + 0.023383, lon: 9.7679 },
};
const chauffeurs = [1, 2, 3, 4];
const tokens = new Map();

async function call(method, path, body, token) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(new URL(path, base), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error(`${method} ${path}: HTTP ${response.status}`);
  return data;
}

await call('POST', '/api/test/reset', {});
await call('POST', '/api/test/passerelle', { mode: 'ok', latenceMs: 0 });
const login = await call('POST', '/api/auth/connexion', {
  telephone: '+237677000001', motDePasse: 'motdepasse-demo',
});
for (const n of chauffeurs) {
  const c = await call('POST', '/api/auth/connexion', {
    telephone: `+23769900000${n}`, motDePasse: 'motdepasse-demo',
  });
  tokens.set(`chf-${n}`, c.token);
}

for (let n = 1; n <= 10_000; n++) {
  const created = await call('POST', '/api/courses', positions, login.token);
  const assigned = await call('POST', `/api/courses/${created.id}/attribuer`, {}, login.token);
  const driverToken = tokens.get(assigned.chauffeurId);
  if (!driverToken) throw new Error(`Chauffeur attribué inconnu à l'itération ${n}`);
  const route = `/api/courses/${created.id}`;
  await call('POST', `${route}/arriver`, {}, driverToken);
  await call('POST', `${route}/demarrer`, {}, driverToken);
  await call('POST', `${route}/terminer`, { trace: [positions.depart, positions.arrivee], attenteSec: 0 }, driverToken);
  await call('POST', `${route}/payer`, { operateur: 'MTN' }, login.token);
  if (n % 100 === 0) console.log(`${n}/10000 courses payées créées`);
}
console.log('Préchargement terminé. Vérifier GET /api/admin/stats avant le scénario k6.');
