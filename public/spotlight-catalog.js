(() => {
  const script = document.currentScript;
  const face = script?.dataset.face;
  if (!face) return;

  const FACE_CATEGORIES = {"sports_world":[["SPORT_SOCCER","Soccer"],["SPORT_NETBALL","Netball"],["SPORT_RUGBY","Rugby"],["SPORT_CRICKET","Cricket"],["SPORT_GOLF","Golf"],["SPORT_TENNIS","Tennis"],["SPORT_ATHLETICS","Athletics"],["SPORT_BASKETBALL","Basketball"],["SPORT_SWIMMING","Swimming"],["SPORT_BOXING_COMBAT","Boxing & Combat"],["SPORT_MOTORSPORT","Motorsport"],["SPORT_MORE","More Sports"],["SPORT_OTHER","Other sports"]],"sports_news":[["NEWS_MATCH_REPORTS","Match Reports"],["NEWS_TRANSFERS","Transfers"],["NEWS_AFRICAN_SPORTS","African Sports"],["NEWS_INTERNATIONAL","International"],["NEWS_INTERVIEWS","Interviews"],["NEWS_ANALYSIS","Analysis"],["NEWS_FIXTURES_RESULTS","Fixtures & Results"],["NEWS_VIDEO_REPORTS","Video Reports"],["NEWS_OTHER","Other sports news"]],"world_music":[["MUSIC_AFRICAN_TRADITIONAL","African Traditional"],["MUSIC_SUNGURA_CHIMURENGA","Sungura & Chimurenga"],["MUSIC_AMAPIANO_AFROBEAT","Amapiano & Afrobeat"],["MUSIC_GOSPEL_SPIRITUAL","Gospel & Spiritual"],["MUSIC_POP","Pop"],["MUSIC_ROCK_METAL","Rock & Metal"],["MUSIC_HIP_HOP_RAP","Hip-Hop & Rap"],["MUSIC_RNB_SOUL","R&B & Soul"],["MUSIC_JAZZ_BLUES","Jazz & Blues"],["MUSIC_REGGAE_DANCEHALL","Reggae & Dancehall"],["MUSIC_CLASSICAL_OPERA","Classical & Opera"],["MUSIC_ELECTRONIC_DANCE","Electronic & Dance"],["MUSIC_COUNTRY_FOLK","Country & Folk"],["MUSIC_LATIN_CARIBBEAN","Latin & Caribbean"],["MUSIC_ASIAN","Asian Music"],["MUSIC_MORE_GENRES","More Genres"],["MUSIC_OTHER","Other music genre"]],"world_religion":[["REL_CHRISTIANITY","Christianity"],["REL_ISLAM","Islam"],["REL_HINDU_TRADITIONS","Hindu traditions"],["REL_BUDDHISM","Buddhism"],["REL_JUDAISM","Judaism"],["REL_SIKHISM","Sikhism"],["REL_BAHAI_FAITH","Baháʼí Faith"],["REL_INDIGENOUS_TRADITIONS","Indigenous traditions"],["REL_INTERFAITH","Interfaith & worldviews"],["REL_OTHER","Other religion or worldview"]],"movie_world":[["FILM_ACTION","Action"],["FILM_ADVENTURE","Adventure"],["FILM_DRAMA","Drama"],["FILM_COMEDY","Comedy"],["FILM_ROMANCE","Romance"],["FILM_THRILLER","Thriller"],["FILM_MYSTERY","Mystery"],["FILM_SCIENCE_FICTION","Science Fiction"],["FILM_FANTASY","Fantasy"],["FILM_HORROR","Horror"],["FILM_CRIME","Crime"],["FILM_FAMILY","Family"],["FILM_HISTORICAL","Historical"],["FILM_BIOGRAPHY","Biography"],["FILM_MUSICAL","Musical"],["FILM_SHORT_FILMS","Short Films"],["FILM_OTHER","Other film category"]],"drama_lab":[["DRAMA_THEATRE_STAGE","Theatre & Stage Plays"],["DRAMA_ACTING_PERFORMANCE","Acting & Performance"],["DRAMA_TRADITIONAL_STORYTELLING","Traditional Storytelling"],["DRAMA_BEHIND_SCENES","Behind the Scenes"],["DRAMA_PLAYWRITING_SCRIPTS","Playwriting & Scripts"],["DRAMA_EDUCATION","Drama Education"],["DRAMA_OTHER","Other drama or theatre"]],"gft_live":[["GFTLIVE_AUTHORISED_BROADCAST","Authorised broadcasts"],["GFTLIVE_EVENT_RECORDINGS","Live event recordings"],["GFTLIVE_SPORTS_BROADCASTS","Sports broadcasts"],["GFTLIVE_MUSIC_PERFORMANCES","Music performances"],["GFTLIVE_COMMUNITY_CULTURE","Community & cultural events"],["GFTLIVE_OTHER","Other GFT Live"]],"gft_replay":[["REPLAY_PROGRAMMES","Programmes"],["REPLAY_EVENT_REPLAYS","Event replays"],["REPLAY_SERIES_EPISODES","Series & episodes"],["REPLAY_DOCUMENTARIES","Documentaries"],["REPLAY_INTERVIEWS","Interviews"],["REPLAY_OTHER","Other GFT Replay"]],"gft_podcasts":[["PODCAST_CONVERSATIONS","Conversations"],["PODCAST_INTERVIEWS","Interviews"],["PODCAST_NEWS_CURRENT_AFFAIRS","News & current affairs"],["PODCAST_CULTURE_STORIES","Culture & storytelling"],["PODCAST_EDUCATION","Education"],["PODCAST_OTHER","Other podcast"]],"gft_learning":[["LEARNING_LESSONS_COURSES","Lessons & courses"],["LEARNING_TUTORIALS","Tutorials & demonstrations"],["LEARNING_CULTURE_HERITAGE","Culture & heritage"],["LEARNING_SKILLS_TRAINING","Skills & training"],["LEARNING_HEALTH_WELLBEING","Health & wellbeing"],["LEARNING_CHILDREN_FAMILY","Children & family learning"],["LEARNING_OTHER","Other GFT Learning"]]};
  const categories = FACE_CATEGORIES[face] || [];
  const section = document.createElement('section');
  section.className = 'spotlight-publications';
  section.id = 'spotlight-face-' + face;
  section.style.cssText = 'max-width:1440px;margin:42px auto;padding:12px 5% 48px;color:inherit';
  section.innerHTML = '<div style="text-align:center;margin-bottom:28px"><h2 style="margin:0;font-size:clamp(1.5rem,3vw,2rem)">Explore this channel</h2></div><div data-catalog-grid style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:22px;align-items:stretch"></div>';
  const footer = document.getElementById('gft-public-footer');
  (footer || document.querySelector('main') || document.body).before(section);
  const grid = section.querySelector('[data-catalog-grid]');
  const el = (tag, text) => { const node=document.createElement(tag); node.textContent=text || ''; return node; };

  const groups = new Map();
  for (const [code,label] of categories) {
    const card=document.createElement('section');
    card.className='gft-programme-category';
    card.style.cssText='display:flex;flex-direction:column;min-height:220px;overflow:hidden;border:1px solid rgba(148,163,184,.25);border-radius:18px;background:linear-gradient(145deg,rgba(22,43,70,.78),rgba(7,19,37,.94));box-shadow:0 12px 30px rgba(0,0,0,.16);';
    const head=document.createElement('div');
    head.style.cssText='padding:20px 20px 14px;border-bottom:1px solid rgba(148,163,184,.16);';
    const title=el('h3',label);
    title.style.cssText='margin:0;font-size:1.08rem;font-weight:750;letter-spacing:.1px;text-align:left';
    head.append(title);
    const body=document.createElement('div');
    body.style.cssText='display:grid;gap:14px;padding:16px;flex:1;align-content:start;min-height:120px';
    const placeholder=document.createElement('div');
    placeholder.setAttribute('aria-hidden','true');
    placeholder.style.cssText='min-height:84px;border:1px dashed rgba(148,163,184,.16);border-radius:12px;background:rgba(148,163,184,.025)';
    body.append(placeholder);
    card.append(head,body);
    grid.append(card);
    groups.set(code,{body,placeholder});
  }

  fetch('/api/spotlight/publishing/catalog?destination=tv&face='+encodeURIComponent(face),{cache:'no-store',headers:{Accept:'application/json'}})
    .then(async response=>{
      const type=response.headers.get('content-type')||'';
      const body=await response.text();
      if(!type.includes('application/json')) throw new Error('Unexpected catalogue response');
      let data; try{data=JSON.parse(body);}catch{throw new Error('Invalid catalogue response');}
      if(!response.ok||!data.ok)throw new Error(data.error||'Catalogue unavailable');
      return Array.isArray(data.items)?data.items:[];
    })
    .then(items=>{
      const known=new Set(categories.map(([code])=>code));
      for(const item of items){
        let code=String(item.publication_class||'').toUpperCase();
        if(!known.has(code))continue;
        const group=groups.get(code); if(!group)continue;
        if(group.placeholder){group.placeholder.remove();group.placeholder=null;}
        const card=document.createElement('article');
        card.style.cssText='overflow:hidden;border:1px solid rgba(148,163,184,.2);border-radius:12px;padding:12px;background:rgba(3,12,25,.55);';
        const isAudio=String(item.media_type||'').toLowerCase().startsWith('audio/');
        const media=document.createElement(isAudio?'audio':'video');
        media.controls=true;media.preload='metadata';if(!isAudio)media.playsInline=true;
        media.src=item.mediaUrl;media.style.cssText='display:block;width:100%;max-height:240px;border-radius:8px;background:#050b14';
        const title=el('h4',item.title);title.style.cssText='margin:12px 0 5px;font-size:1rem;text-align:left';
        card.append(media,title);
        if(item.description){const desc=el('p',item.description);desc.style.cssText='margin:0;font-size:.88rem;line-height:1.55;opacity:.8;text-align:left';card.append(desc);}
        if(Array.isArray(item.credits)&&item.credits.length){const credit=el('p',item.credits.map(c=>[c.name,c.role].filter(Boolean).join(' — ')).join('; '));credit.style.cssText='margin:8px 0 0;font-size:.78rem;opacity:.7;text-align:left';card.append(credit);}
        group.body.append(card);
      }
    })
    .catch(error=>console.error('GFT.TV channel catalogue:',error));
})();
