// Guarda y lee los datos del campeonato en una base Redis (Upstash) conectada desde Vercel.
// Variables de entorno que usa:
//   - KV_REST_API_URL / KV_REST_API_TOKEN (o UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN):
//     las crea Vercel solas al conectar la base de datos.
//   - ADMIN_PASSWORD: la clave del organizador para cargar resultados (la defines tú).

const KEY = 'padel:campeonato';

function db() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return async (command) => {
    const r = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
    });
    if (!r.ok) throw new Error('Error de base de datos: ' + r.status);
    return (await r.json()).result;
  };
}

function isValid(d) {
  return (
    d && typeof d === 'object' &&
    typeof d.title === 'string' &&
    Array.isArray(d.pairs) && d.pairs.length >= 2 && d.pairs.length <= 16 &&
    Array.isArray(d.matches) && d.matches.length <= 200 &&
    JSON.stringify(d).length < 100000
  );
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const run = db();
  if (!run) return res.status(503).json({ error: 'no-db' });

  try {
    if (req.method === 'GET') {
      const raw = await run(['GET', KEY]);
      return res.status(200).json({ data: raw ? JSON.parse(raw) : null });
    }

    if (req.method === 'POST') {
      const expected = process.env.ADMIN_PASSWORD;
      if (!expected) return res.status(503).json({ error: 'no-password' });
      if (req.headers['x-admin-password'] !== expected) {
        return res.status(401).json({ error: 'Clave incorrecta' });
      }
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      if (body.check) return res.status(200).json({ ok: true });
      if (!isValid(body.data)) return res.status(400).json({ error: 'Datos no válidos' });
      body.data.updatedAt = new Date().toISOString();
      await run(['SET', KEY, JSON.stringify(body.data)]);
      return res.status(200).json({ ok: true, data: body.data });
    }

    return res.status(405).json({ error: 'Método no permitido' });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
};
