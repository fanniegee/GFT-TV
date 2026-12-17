const express = require('express');
const path = require('path');
const { Readable } = require('node:stream');
const { createHmac } = require('node:crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const GFT_FMT_ORIGIN = new URL(process.env.GFT_FMT_ORIGIN || 'https://gft-fmt.onrender.com').origin;
const publicationIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

app.disable('x-powered-by');
app.use(express.json());

// GFT.TV serves the viewer account UI and securely proxies its authenticated account
// API to the Trust backend. The HttpOnly session cookie is passed through unchanged.
const viewerProxyAllowed = (method, route) => {
  if (method === 'GET' && ['/channels','/plans','/viewer/me'].includes(route)) return true;
  if (method === 'GET' && route === '/viewer/verify') return true;
  if (method === 'POST' && ['/viewer/register','/viewer/resend-verification','/viewer/login','/viewer/logout','/viewer/subscriptions'].includes(route)) return true;
  if (method === 'POST' && /^\/viewer\/(?:subscriptions|checkout)\/[0-9a-f-]+(?:\/cancel)?$/i.test(route)) return true;
  return false;
};

app.use('/api/gft-tv', async (req, res, next) => {
  const route = req.path;
  if (!viewerProxyAllowed(req.method, route)) return next();
  const upstreamUrl = new URL('/api/gft-tv' + req.originalUrl.slice('/api/gft-tv'.length), GFT_FMT_ORIGIN);
  const headers = { Accept: 'application/json' };
  if (req.headers.cookie) headers.Cookie = req.headers.cookie;
  if (req.is('application/json')) headers['Content-Type'] = 'application/json';
  try {
    const upstream = await fetch(upstreamUrl, {
      method: req.method,
      headers,
      ...(req.method === 'GET' || req.method === 'HEAD' ? {} : { body: JSON.stringify(req.body || {}) }),
      signal: AbortSignal.timeout(15000)
    });
    const cookies = upstream.headers.getSetCookie?.() || (upstream.headers.get('set-cookie') ? [upstream.headers.get('set-cookie')] : []);
    for (const cookie of cookies) res.append('Set-Cookie', cookie);
    res.set('Cache-Control', 'no-store');
    const contentType = upstream.headers.get('content-type');
    if (contentType) res.set('Content-Type', contentType);
    return res.status(upstream.status).send(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error('GFT.TV viewer API proxy unavailable:', error.name || 'request error');
    return res.status(503).json({ ok:false, error:'GFT.TV account services are temporarily unavailable. Please try again shortly.' });
  }
});


app.get('/api/spotlight/publishing/catalog', async (req, res) => {
  res.set('Cache-Control', 'public, max-age=60');
  const face = String(req.query.face || '');
  const allowedFaces = new Set(['sports_world','sports_news','world_music','world_religion','movie_world','drama_lab','gft_live','gft_replay','gft_podcasts','gft_learning']);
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

app.get('/api/spotlight/marketing/distribution', async (req,res)=>{
  const channel=String(req.query.channel||'');
  if(!['sports_world','sports_news','world_music','world_religion','movie_world','drama_lab'].includes(channel))
    return res.status(400).json({ok:false,error:'Invalid GFT.TV channel.'});
  try {
    const upstream=await fetch(new URL('/api/spotlight/marketing/distribution?channel='+encodeURIComponent(channel),GFT_FMT_ORIGIN),{
      headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000),redirect:'error'
    });
    if(!upstream.ok)return res.status(503).json({ok:false,error:'Approved campaign placements are temporarily unavailable.'});
    const data=await upstream.json();
    return res.set('Cache-Control','public, max-age=30').json(data);
  } catch(error) {
    console.error('GFT.TV marketing distribution:',error.name||'upstream_error');
    return res.status(503).json({ok:false,error:'Approved campaign placements are temporarily unavailable.'});
  }
});
app.post('/api/spotlight/marketing/analytics/events', express.json({limit:'4kb',verify:(req,_res,buffer)=>{req.marketingAnalyticsRawBody=Buffer.from(buffer)}}), async(req,res)=>{
  try {
    const secret=process.env.GFT_TV_ANALYTICS_SECRET,raw=req.marketingAnalyticsRawBody;
    if(!secret||!raw)return res.status(503).json({ok:false,error:'Campaign analytics are not configured.'});
    const timestamp=String(Date.now());
    const signature=createHmac('sha256',secret).update(timestamp+'.').update(raw).digest('base64url');
    const upstream=await fetch(new URL('/api/spotlight/marketing/analytics/events',GFT_FMT_ORIGIN),{
      method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json','X-GFT-TV-Timestamp':timestamp,'X-GFT-TV-Signature':signature},
      body:raw,signal:AbortSignal.timeout(8000),redirect:'error'
    });
    const data=await upstream.json().catch(()=>({ok:false}));
    return res.status(upstream.status).set('Cache-Control','no-store').json(data);
  } catch(error) {
    console.error('GFT.TV marketing analytics:',error.name||'upstream_error');
    return res.status(503).json({ok:false,error:'Campaign analytics are temporarily unavailable.'});
  }
});

app.get('/api/operations/public', async (_req, res) => {
  try {
    const upstream = await fetch(new URL('/api/gft-tv/public-operations', GFT_FMT_ORIGIN), {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
      redirect: 'error'
    });
    if (!upstream.ok) return res.status(503).json({ ok:false, error:'Channel operations are temporarily unavailable.' });
    const data = await upstream.json();
    if (!data.ok || !Array.isArray(data.channels) || !Array.isArray(data.programming)) {
      return res.status(503).json({ ok:false, error:'Channel operations returned an invalid response.' });
    }
    return res.set('Cache-Control','public, max-age=30').json(data);
  } catch (error) {
    console.error('GFT.TV channel operations:', error.name || 'upstream_error');
    return res.status(503).json({ ok:false, error:'Channel operations are temporarily unavailable.' });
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

app.get('/api/health', (_req, res) => {
  res.json({ service:'GFT.TV', status:'running' });
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, '../public/gft-tv.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`GFT.TV server running on port ${PORT}`);
});
