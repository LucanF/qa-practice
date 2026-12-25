// Temporary: checks on a protected preview that the AI Gateway answers. Never merged.
export default async function handler(req, res) {
  const out = [];
  { const r = await fetch('https://ai-gateway.vercel.sh/v1/credits', { headers: { authorization: `Bearer ${req.headers['x-vercel-oidc-token']}` } }); out.push(['credits', r.status, (await r.text()).slice(0, 300)]); }
  for (const model of ['anthropic/claude-haiku-5.5', 'anthropic/claude-haiku-4.5']) {
    const r = await fetch('https://ai-gateway.vercel.sh/v1/messages', { method: 'POST', headers: { authorization: `Bearer ${req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || ''}`, 'content-type': 'application/json', 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model, max_tokens: 60, messages: [{ role: 'user', content: 'Say hi in five words.' }] }) });
    out.push([model, r.status, (await r.text()).slice(0, 600)]);
  }
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ hasHeader: Boolean(req.headers['x-vercel-oidc-token']), out }));
}
