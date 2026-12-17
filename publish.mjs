import { createHash, timingSafeEqual } from 'node:crypto';

const REPO = 'nooryt13/owlmc';
const BRANCH = 'main';
const sha = s => createHash('sha256').update(s).digest();
const reply = (status, msg) => new Response(msg, { status });
const PASS_HASH = '0837badc29e9aa7bc14825d52314d018ba926243591281a85ac101d6f958f718';

export async function POST(request) {
  const { GITHUB_TOKEN } = process.env;
  if (!GITHUB_TOKEN)
    return reply(500, 'Vercel mein GITHUB_TOKEN set karo');

  const form = await request.formData();
  if (!timingSafeEqual(sha(String(form.get('password') || '')), Buffer.from(PASS_HASH, 'hex'))) {
    await new Promise(r => setTimeout(r, 3000));
    return reply(403, 'Galat password');
  }

  const file = form.get('html');
  if (!file || typeof file === 'string' || file.size > 900000) return reply(400, 'File upload fail');
  const html = await file.text();
  if (!html.includes('id="owl-data"') || !html.includes('</html>')) return reply(400, 'File adhoori hai');

  const url = `https://api.github.com/repos/${REPO}/contents/index.html`;
  const headers = { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'owlmc' };

  const old = await fetch(`${url}?ref=${BRANCH}`, { headers });
  if (!old.ok) return reply(502, 'GitHub read fail: ' + old.status);

  const res = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: 'Admin panel se publish',
      branch: BRANCH,
      sha: (await old.json()).sha,
      content: Buffer.from(html).toString('base64')
    })
  });
  return res.ok ? reply(200, 'OK') : reply(502, 'GitHub save fail: ' + res.status);
}
