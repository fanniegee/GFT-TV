const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use(express.json());
app.get('/app-worker.js', (_req, res) => res.set({'Cache-Control':'no-store','Service-Worker-Allowed':'/'}).sendFile(path.join(__dirname, '../public/app-worker.js')));
app.use(express.static(path.join(__dirname, '../public')));

app.get('/api/trust-public-config', async (_req, res) => {
  try {
    const upstream = await fetch('https://guvazafamilytrust.com/api/config/public', { signal: AbortSignal.timeout(8000) });
    if (!upstream.ok) return res.status(503).json({ ok:false });
    const result = await upstream.json();
    if (!result.ok || !result.config) return res.status(503).json({ ok:false });
    return res.set('Cache-Control','public, max-age=60').json({ ok:true, config:result.config });
  } catch { return res.status(503).json({ ok:false, error:'Public Trust settings are temporarily unavailable.' }); }
});

app.get('/api/operations/public', async (_req, res) => {
  try {
    const upstream = await fetch('https://gft-fmt.onrender.com/api/gft-tv/public-operations', {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'application/json' }
    });
    if (!upstream.ok) return res.status(503).json({ ok: false, error: 'Channel operations are temporarily unavailable.' });
    const data = await upstream.json();
    if (!data.ok || !Array.isArray(data.channels) || !Array.isArray(data.programming)) {
      return res.status(503).json({ ok: false, error: 'Channel operations returned an invalid response.' });
    }
    return res.set('Cache-Control', 'public, max-age=30').json(data);
  } catch {
    return res.status(503).json({ ok: false, error: 'Channel operations are temporarily unavailable.' });
  }
});


/* Public Spotlight publication catalogue/media proxy.
   The publishing API lives on GFT-FMT; GFT.TV pages must not request it
   from this static site's own origin (which otherwise returns the HTML 404 page). */
app.use('/api/spotlight/publishing', async (req, res) => {
  try {
    const upstreamUrl = new URL('/api/spotlight/publishing' + req.url, 'https://gft-fmt.onrender.com');
    const upstream = await fetch(upstreamUrl, {
      method: req.method,
      headers: { Accept: req.get('accept') || 'application/json' },
      signal: AbortSignal.timeout(20000)
    });
    const body = await upstream.arrayBuffer();
    res.status(upstream.status);
    const type = upstream.headers.get('content-type');
    if (type) res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'no-store');
    return res.send(Buffer.from(body));
  } catch (error) {
    console.error('GFT.TV Spotlight catalogue proxy:', error.name || 'proxy_error');
    return res.status(503).json({ ok:false, error:'Spotlight publications are temporarily unavailable. Please try again shortly.' });
  }
});

/* Viewer-account API proxy: keep viewer sessions on the GFT.TV domain while
   using the central GFT-FMT GFT.TV account and channel services. */
app.use('/api/gft-tv', async (req, res) => {
  try {
    const upstreamUrl = new URL('/api/gft-tv' + req.url, 'https://gft-fmt.onrender.com');
    const headers = { Accept: req.get('accept') || 'application/json' };
    if (req.headers.cookie) headers.Cookie = req.headers.cookie;
    if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type'];
    const init = { method: req.method, headers, signal: AbortSignal.timeout(15000) };
    if (!['GET', 'HEAD'].includes(req.method)) init.body = JSON.stringify(req.body || {});
    const upstream = await fetch(upstreamUrl, init);
    const body = await upstream.text();
    const setCookies = upstream.headers.getSetCookie?.() || [];
    if (setCookies.length) res.setHeader('Set-Cookie', setCookies);
    res.status(upstream.status);
    const type = upstream.headers.get('content-type');
    if (type) res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'no-store');
    return res.send(body);
  } catch (error) {
    console.error('GFT.TV viewer API proxy:', error.name || 'proxy_error');
    return res.status(503).json({ ok:false, error:'GFT.TV viewer services are temporarily unavailable.' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    service: 'GFT.TV',
    status: 'running'
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/gft-tv.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`GFT.TV server running on port ${PORT}`);
});
