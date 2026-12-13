const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use(express.json());
app.get('/app-worker.js', (_req, res) => res.set({'Cache-Control':'no-store','Service-Worker-Allowed':'/'}).sendFile(path.join(__dirname, '../public/app-worker.js')));
app.use(express.static(path.join(__dirname, '../public')));

const gftOrigin = (process.env.GFT_PUBLIC_API_ORIGIN || 'https://guvazafamilytrust.com').replace(/\/$/, '');
async function loadSpotlightTvCatalog() {
  const upstream = await fetch(gftOrigin + '/api/spotlight/publishing/catalog?destination=tv', { signal: AbortSignal.timeout(10000) });
  if (!upstream.ok) throw new Error('The Spotlight catalogue is temporarily unavailable.');
  const result = await upstream.json();
  if (!result.ok || !Array.isArray(result.items)) throw new Error('The Spotlight catalogue is temporarily unavailable.');
  return result.items;
}

function publicationAccessTier(item) {
  const tier = String(item?.access_tier || item?.accessTier || item?.release_type || item?.releaseType || item?.pricing?.accessTier || 'free').trim().toLowerCase();
  return tier === 'premium' ? 'premium' : 'free';
}

app.get('/api/spotlight/publications', async (req, res) => {
  try {
    const face = String(req.query.face || '').trim();
    const catalog = await loadSpotlightTvCatalog();
    const items = face ? catalog.filter(item => String(item.tv_face || '') === face) : catalog;
    return res.set('Cache-Control','public, max-age=60').json({
      ok:true,
      items:items.map(item=>({
        ...item,
        tvFace:item.tv_face || '',
        tvFaceLabel:item.tv_face_label || '',
        accessTier:publicationAccessTier(item),
        playbackAvailable:publicationAccessTier(item) === 'free',
        mediaUrl:'/api/spotlight/publications/'+encodeURIComponent(item.publication_id)+'/media'
      }))
    });
  } catch { return res.status(503).json({ ok:false, error:'The Spotlight catalogue is temporarily unavailable.' }); }
});
app.get('/api/spotlight/publications/:id/media', async (req, res) => {
  try {
    const items = await loadSpotlightTvCatalog();
    const publication = items.find(item=>String(item.publication_id) === String(req.params.id));
    if (!publication) return res.sendStatus(404);
    if (publicationAccessTier(publication) === 'premium') {
      res.set('Cache-Control','no-store');
      return res.status(403).json({
        ok:false,
        code:'PREMIUM_PLAYBACK_NOT_CONFIGURED',
        error:'Premium playback is not open yet. This title remains locked until secure viewer sign-in and payment verification are connected.'
      });
    }
    const upstream = await fetch(gftOrigin + '/api/spotlight/publishing/media/' + encodeURIComponent(req.params.id) + '?play=1', { signal: AbortSignal.timeout(30000) });
    if (!upstream.ok) return res.sendStatus(upstream.status);
    res.set('Content-Type', upstream.headers.get('content-type') || 'application/octet-stream');
    res.set('Cache-Control','public, max-age=300');
    return res.send(Buffer.from(await upstream.arrayBuffer()));
  } catch { return res.status(503).json({ ok:false, error:'This programme is temporarily unavailable.' }); }
});

app.get('/api/trust-public-config', async (_req, res) => {
  try {
    const upstream = await fetch('https://guvazafamilytrust.com/api/config/public', { signal: AbortSignal.timeout(8000) });
    if (!upstream.ok) return res.status(503).json({ ok:false });
    const result = await upstream.json();
    if (!result.ok || !result.config) return res.status(503).json({ ok:false });
    return res.set('Cache-Control','public, max-age=60').json({ ok:true, config:result.config });
  } catch { return res.status(503).json({ ok:false, error:'Public Trust settings are temporarily unavailable.' }); }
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
