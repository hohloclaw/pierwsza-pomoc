// GET /api/wyniki?key=admin key (only its SHA-256 is stored here) – lists saved results (admin only)
const J = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const KEY_SHA256 = 'c85a3fdc1c11f229a1215438a85195c949e5ae758d22495839469f7f9c153e06';
async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
export async function onRequestGet({ request, env }) {
  const k = new URL(request.url).searchParams.get('key') || '';
  if (!k || (await sha(k)) !== KEY_SHA256) return J({ error: 'forbidden' }, 403);
  if (!env.RESULTS) return J({ error: 'no_store' }, 503);
  const out = []; let cursor;
  do { const l = await env.RESULTS.list({ prefix: 'r:', cursor }); for (const x of l.keys) { const v = await env.RESULTS.get(x.name); if (v) out.push(Object.assign({ id: x.name }, JSON.parse(v))); } cursor = l.list_complete ? null : l.cursor; } while (cursor);
  return J({ results: out });
}
