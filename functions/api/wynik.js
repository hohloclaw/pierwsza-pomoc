// POST /api/wynik – saves a passed result (name, surname, score, signature) to KV binding RESULTS
const RX = /^[A-Za-zÀ-ɏ][A-Za-zÀ-ɏ' .-]{0,59}$/;
const J = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export async function onRequestPost({ request, env }) {
  if (!env.RESULTS) return J({ error: 'no_store' }, 503);
  let d; try { d = await request.json(); } catch (e) { return J({ error: 'bad_json' }, 400); }
  const first = String(d.first || '').trim(), last = String(d.last || '').trim();
  const score = d.score | 0, total = d.total | 0, sig = String(d.sig || '');
  if (!RX.test(first) || !RX.test(last)) return J({ error: 'name' }, 400);
  if (total !== 10 || score < 8 || score > 10) return J({ error: 'score' }, 400);
  if (d.materials !== true || d.training !== true) return J({ error: 'materials' }, 400);
  if (!sig.startsWith('data:image/png;base64,') || sig.length > 400000) return J({ error: 'sig' }, 400);
  const at = new Date().toISOString();
  const key = 'r:' + at + ':' + Math.random().toString(36).slice(2, 8);
  const rec = { first, last, score, total, materials: true, training: true, lang: String(d.lang || '').slice(0, 2), answers: Array.isArray(d.answers) ? d.answers.slice(0, 10) : [], sig, at };
  await env.RESULTS.put(key, JSON.stringify(rec));
  return J({ ok: true });
}
