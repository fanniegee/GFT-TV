const express = require('express');
const path = require('path');
const { Readable } = require('node:stream');

const app = express();
const PORT = process.env.PORT || 3000;
const GFT_FMT_ORIGIN = new URL(process.env.GFT_FMT_ORIGIN || 'https://gft-fmt.onrender.com').origin;
const publicationIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

app.disable('x-powered-by');
app.use(express.json());

app.get('/api/spotlight/publishing/catalog', async (req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  const face = String(req.query.face || '');
  const allowedFaces = new Set(['sports_world','sports_news','world_music','world_religion','movie_world','drama_lab']);
  if (face && !allowedFaces.has(face)) return res.status(400).json({ ok:false, error:'Invalid GFT.TV channel.' });
  try {
    const upstream = await fetch(new URL('/api/spotlight/publishing/catalog?destination=tv', GFT_FMT_ORIGIN), {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000)
    });
    if (!upstream.ok) return res.status(503).json({ ok:false, error:'The published catalogue is temporarily unavailable.' });
    const payload = await upstream.json();
    const items = (Array.isArray(payload.items) ? payload.items : [])
      .filter(item => item && item.tv_face && (!face || item.tv_face === face))
      .map(item => ({
        publication_id: item.publication_id,
        title: item.title,
        description: item.description || '',
        language: item.language || '',
        publication_class_label: item.publication_class_label || '',
        tv_face: item.tv_face,
        tv_face_label: item.tv_face_label || '',
        published_at: item.published_at,
        credits: Array.isArray(item.credits) ? item.credits : [],
        profile: item.profile || null,
        media_type: item.media_type || 'video/mp4',
        mediaUrl: '/api/spotlight/publishing/media/' + encodeURIComponent(item.publication_id) + '?play=1'
      }));
    return res.json({ ok:true, count:items.length, items });
  } catch (error) {
    console.error('GFT.TV Spotlight catalogue:', error.name || 'upstream_error');
    return res.status(503).json({ ok:false, error:'The published catalogue is temporarily unavailable.' });
  }
});

app.get('/api/spotlight/publishing/media/:id', async (req, res) => {
  if (!publicationIdPattern.test(req.params.id)) return res.sendStatus(404);
  try {
    const upstreamUrl = new URL('/api/spotlight/publishing/media/' + encodeURIComponent(req.params.id), GFT_FMT_ORIGIN);
    if (req.query.play === '1') upstreamUrl.searchParams.set('play', '1');
    const upstream = await fetch(upstreamUrl, { headers: req.headers.range ? { Range:req.headers.range } : {}, signal:AbortSignal.timeout(30000), redirect:'error' });
    if (!upstream.ok || !upstream.body) return res.sendStatus(upstream.status === 404 ? 404 : 503);
    res.status(upstream.status).set({
      'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
      'Content-Disposition': upstream.headers.get('content-disposition') || 'inline',
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
      'Accept-Ranges': upstream.headers.get('accept-ranges') || 'bytes'
    });
    for (const header of ['content-length','content-range']) if (upstream.headers.get(header)) res.set(header, upstream.headers.get(header));
    return Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    console.error('GFT.TV Spotlight media:', error.name || 'upstream_error');
    if (!res.headersSent) return res.sendStatus(503);
    return res.end();
  }
});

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

app.get('/api/health', (_req, res) => {
  res.json({ service:'GFT.TV', status:'running' });
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, '../public/gft-tv.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`GFT.TV server running on port ${PORT}`);
});
