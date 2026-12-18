(() => {
  const script = document.currentScript;
  const face = script?.dataset.face;
  if (!face) return;
const FACE_CATEGORIES = {"sports_world":[["SPORT_SOCCER","Soccer"],["SPORT_NETBALL","Netball"],["SPORT_RUGBY","Rugby"],["SPORT_CRICKET","Cricket"],["SPORT_GOLF","Golf"],["SPORT_TENNIS","Tennis"],["SPORT_ATHLETICS","Athletics"],["SPORT_BASKETBALL","Basketball"],["SPORT_SWIMMING","Swimming"],["SPORT_BOXING_COMBAT","Boxing & Combat"],["SPORT_MOTORSPORT","Motorsport"],["SPORT_MORE","More Sports"],["SPORT_OTHER","Other sports"]],"sports_news":[["NEWS_MATCH_REPORTS","Match Reports"],["NEWS_TRANSFERS","Transfers"],["NEWS_AFRICAN_SPORTS","African Sports"],["NEWS_INTERNATIONAL","International"],["NEWS_INTERVIEWS","Interviews"],["NEWS_ANALYSIS","Analysis"],["NEWS_FIXTURES_RESULTS","Fixtures & Results"],["NEWS_VIDEO_REPORTS","Video Reports"],["NEWS_OTHER","Other sports news"]],"world_music":[["MUSIC_AFRICAN_TRADITIONAL","African Traditional"],["MUSIC_SUNGURA_CHIMURENGA","Sungura & Chimurenga"],["MUSIC_AMAPIANO_AFROBEAT","Amapiano & Afrobeat"],["MUSIC_GOSPEL_SPIRITUAL","Gospel & Spiritual"],["MUSIC_POP","Pop"],["MUSIC_ROCK_METAL","Rock & Metal"],["MUSIC_HIP_HOP_RAP","Hip-Hop & Rap"],["MUSIC_RNB_SOUL","R&B & Soul"],["MUSIC_JAZZ_BLUES","Jazz & Blues"],["MUSIC_REGGAE_DANCEHALL","Reggae & Dancehall"],["MUSIC_CLASSICAL_OPERA","Classical & Opera"],["MUSIC_ELECTRONIC_DANCE","Electronic & Dance"],["MUSIC_COUNTRY_FOLK","Country & Folk"],["MUSIC_LATIN_CARIBBEAN","Latin & Caribbean"],["MUSIC_ASIAN","Asian Music"],["MUSIC_MORE_GENRES","More Genres"],["MUSIC_OTHER","Other music genre"]],"world_religion":[["REL_CHRISTIANITY","Christianity"],["REL_ISLAM","Islam"],["REL_HINDU_TRADITIONS","Hindu traditions"],["REL_BUDDHISM","Buddhism"],["REL_JUDAISM","Judaism"],["REL_SIKHISM","Sikhism"],["REL_BAHAI_FAITH","Baháʼí Faith"],["REL_INDIGENOUS_TRADITIONS","Indigenous traditions"],["REL_INTERFAITH","Interfaith & worldviews"],["REL_OTHER","Other religion or worldview"]],"movie_world":[["FILM_ACTION","Action"],["FILM_ADVENTURE","Adventure"],["FILM_DRAMA","Drama"],["FILM_COMEDY","Comedy"],["FILM_ROMANCE","Romance"],["FILM_THRILLER","Thriller"],["FILM_MYSTERY","Mystery"],["FILM_SCIENCE_FICTION","Science Fiction"],["FILM_FANTASY","Fantasy"],["FILM_HORROR","Horror"],["FILM_CRIME","Crime"],["FILM_FAMILY","Family"],["FILM_HISTORICAL","Historical"],["FILM_BIOGRAPHY","Biography"],["FILM_MUSICAL","Musical"],["FILM_SHORT_FILMS","Short Films"],["FILM_OTHER","Other film category"]],"drama_lab":[["DRAMA_THEATRE_STAGE","Theatre & Stage Plays"],["DRAMA_ACTING_PERFORMANCE","Acting & Performance"],["DRAMA_TRADITIONAL_STORYTELLING","Traditional Storytelling"],["DRAMA_BEHIND_SCENES","Behind the Scenes"],["DRAMA_PLAYWRITING_SCRIPTS","Playwriting & Scripts"],["DRAMA_EDUCATION","Drama Education"],["DRAMA_OTHER","Other drama or theatre"]],"gft_live":[["GFTLIVE_AUTHORISED_BROADCAST","Authorised broadcasts"],["GFTLIVE_EVENT_RECORDINGS","Live event recordings"],["GFTLIVE_SPORTS_BROADCASTS","Sports broadcasts"],["GFTLIVE_MUSIC_PERFORMANCES","Music performances"],["GFTLIVE_COMMUNITY_CULTURE","Community & cultural events"],["GFTLIVE_OTHER","Other GFT Live"]],"gft_replay":[["REPLAY_PROGRAMMES","Programmes"],["REPLAY_EVENT_REPLAYS","Event replays"],["REPLAY_SERIES_EPISODES","Series & episodes"],["REPLAY_DOCUMENTARIES","Documentaries"],["REPLAY_INTERVIEWS","Interviews"],["REPLAY_OTHER","Other GFT Replay"]],"gft_podcasts":[["PODCAST_CONVERSATIONS","Conversations"],["PODCAST_INTERVIEWS","Interviews"],["PODCAST_NEWS_CURRENT_AFFAIRS","News & current affairs"],["PODCAST_CULTURE_STORIES","Culture & storytelling"],["PODCAST_EDUCATION","Education"],["PODCAST_OTHER","Other podcast"]],"gft_learning":[["LEARNING_LESSONS_COURSES","Lessons & courses"],["LEARNING_TUTORIALS","Tutorials & demonstrations"],["LEARNING_CULTURE_HERITAGE","Culture & heritage"],["LEARNING_SKILLS_TRAINING","Skills & training"],["LEARNING_HEALTH_WELLBEING","Health & wellbeing"],["LEARNING_CHILDREN_FAMILY","Children & family learning"],["LEARNING_OTHER","Other GFT Learning"]]};

  const section = document.createElement('section');
  section.className = 'spotlight-publications';
  section.id = 'spotlight-face-' + face;
  section.style.cssText = 'max-width:1500px;margin:36px auto;padding:32px 5%;color:inherit';
  section.innerHTML = '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:12px;margin-bottom:20px"><div><div style="font-size:11px;letter-spacing:2px;font-weight:800;opacity:.75">APPROVED PROGRAMMES</div><h2 style="margin:8px 0">Approved publications</h2><p style="margin:0;opacity:.75">Explore approved programmes available on this channel or service.</p></div></div><p data-catalog-status role="status" aria-live="polite">Loading approved publications…</p><div data-catalog-grid style="display:grid;grid-template-columns:1fr;gap:22px"></div>';
  const footer = document.getElementById('gft-public-footer');
  (footer || document.querySelector('main') || document.body).before(section);
  const status = section.querySelector('[data-catalog-status]');
  const grid = section.querySelector('[data-catalog-grid]');
  const el = (tag, text) => { const node=document.createElement(tag); node.textContent=text || ''; return node; };
  fetch('/api/spotlight/publishing/catalog?destination=tv&face='+encodeURIComponent(face), {cache:'no-store',headers:{Accept:'application/json'}})
    .then(async response => { const type=response.headers.get('content-type')||''; const body=await response.text(); if(!type.includes('application/json')) throw Error('The publications service returned an unexpected response. Please refresh shortly.'); let data; try{data=JSON.parse(body);}catch{throw Error('The publications service returned invalid data. Please refresh shortly.');} if(!response.ok || !data.ok) throw Error(data.error || 'Catalogue unavailable'); return data.items || []; })
    .then(items => {
      grid.replaceChildren();
      const categories=FACE_CATEGORIES[face]||[];
      const knownClasses=new Set(categories.map(([code])=>code));
      const byClass=new Map();
      for(const item of items){let code=String(item.publication_class||'').toUpperCase();if(!knownClasses.has(code))code='LEGACY_CLASSIFICATIONS';if(!byClass.has(code))byClass.set(code,[]);byClass.get(code).push(item);}
      if(byClass.has('LEGACY_CLASSIFICATIONS'))categories.push(['LEGACY_CLASSIFICATIONS','Previously classified releases']);
      for(const [code,label] of categories){
        const group=document.createElement('section');
        group.id='spotlight-class-'+code;
        group.style.cssText='scroll-margin-top:24px';
        const heading=el('h3',label);heading.style.cssText='margin:0 0 12px';
        const cards=document.createElement('div');cards.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:18px';
        const matched=byClass.get(code)||[];
        for(const item of matched){
          const card=document.createElement('article');
          card.id='publication-'+item.publication_id;
          card.dataset.publicationId=item.publication_id;
          card.style.cssText='overflow:hidden;border:1px solid currentColor;border-radius:14px;padding:16px;background:rgba(127,127,127,.08);min-width:0';
          const isAudio=String(item.media_type||'').toLowerCase().startsWith('audio/');const media=document.createElement(isAudio?'audio':'video');media.controls=true;media.preload='metadata';if(!isAudio)media.playsInline=true;media.src=item.mediaUrl;media.style.cssText='width:100%;max-height:260px;border-radius:9px;background:#050b14';
          const title=el('h4',item.title);title.style.margin='12px 0 6px';
          const desc=el('p',item.description);desc.style.cssText='font-size:.9rem;line-height:1.6;opacity:.85';
          
          card.append(media,title,desc);
          if(Array.isArray(item.credits)&&item.credits.length){const credit=el('p','Credits: '+item.credits.map(c=>[c.name,c.role].filter(Boolean).join(' — ')).join('; '));credit.style.cssText='font-size:.78rem;opacity:.75';card.append(credit);}
          cards.append(card);
        }
        group.append(heading);
        if(!matched.length){const empty=el('p','No approved Spotlight releases in this category yet.');empty.style.cssText='margin:0 0 18px;opacity:.7';group.append(empty);}
        else group.append(cards);
        grid.append(group);
      }
      if(!categories.length){status.textContent='No approved creator releases in this channel yet.';return [];}
      status.textContent=items.length?items.length+' approved publication(s) across '+categories.length+' categories':'Browse the channel categories below. Approved Spotlight releases will appear in their selected category.';
      return items;
    })
    .then(async publications => {
      const response=await fetch('/api/spotlight/marketing/distribution?channel='+encodeURIComponent(face),{cache:'no-store'});
      const data=await response.json();
      if(!response.ok||!data.ok)throw Error(data.error||'Campaign placements unavailable');
      const placements=Array.isArray(data.items)?data.items:[];
      if(!placements.length)return;
      const promos=document.createElement('section');
      promos.className='spotlight-campaign-placements';
      promos.style.cssText='max-width:1500px;margin:24px auto;padding:0 5%;display:grid;gap:14px';
      const heading=document.createElement('h2');heading.textContent='Featured creator campaigns';promos.append(heading);
      const send=(distributionId,eventType)=>{
        const eventId=crypto.randomUUID();
        fetch('/api/spotlight/marketing/analytics/events',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,
          body:JSON.stringify({eventId,distributionId,eventType})}).catch(()=>{});
      };
      for(const placement of placements){
        const card=document.createElement('article');
        card.style.cssText='border:1px solid currentColor;border-radius:14px;padding:20px;background:rgba(127,127,127,.12)';
        const title=document.createElement('h3');title.textContent=placement.title;
        const description=document.createElement('p');description.textContent=placement.description||placement.objective||'Featured creator campaign';
        const linked=document.createElement('p');linked.textContent='Featuring: '+(placement.publication_title||'Approved creator release');
        const cta=document.createElement('a');cta.href='#publication-'+placement.publication_id;cta.textContent='Open featured release';cta.style.cssText='display:inline-block;padding:10px 16px;border-radius:24px;background:#d9a85f;color:#101827;text-decoration:none;font-weight:800';
        cta.addEventListener('click',()=>send(placement.distribution_id,'click'));
        card.append(title,description,linked,cta);
        (Array.isArray(placement.assets)?placement.assets:[]).filter(a=>a&&a.kind==='poster'&&/^https:\/\//i.test(a.url||'')).slice(0,1).forEach(a=>{
          const img=document.createElement('img');img.src=a.url;img.alt=a.label||placement.title;img.loading='lazy';img.referrerPolicy='no-referrer';img.style.cssText='max-width:180px;max-height:160px;object-fit:contain;display:block;margin:10px 0';card.insertBefore(img,description);
        });
        promos.append(card);
        if('IntersectionObserver' in window){
          const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){send(placement.distribution_id,'impression');observer.disconnect()}},{threshold:.5});
          observer.observe(card);
        } else send(placement.distribution_id,'impression');
        const videoCard=document.getElementById('publication-'+placement.publication_id);
        const video=videoCard?.querySelector('video,audio');
        if(video){
          let played=false,completed=false;
          video.addEventListener('play',()=>{if(!played){played=true;send(placement.distribution_id,'play')}});
          video.addEventListener('ended',()=>{if(!completed){completed=true;send(placement.distribution_id,'complete')}});
        }
      }
      section.before(promos);
    })
    .catch(error => { status.textContent=(status.textContent||'')+' · '+(error.message || 'Campaign placements unavailable.'); });
})();
