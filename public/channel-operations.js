(()=>{'use strict';
const labels={sports_world:'Guvaza Sports World',sports_news:'World Sports News',world_music:'World Music Channel',world_religion:'World Religious Channel',movie_world:'Movie World',drama_lab:'The Drama Lab',business_enterprise:'Business & Enterprise TV',lifestyle_living:'Lifestyle & Living',technology_innovation:'Technology & Innovation',documentary_world:'Documentary World',children_family:'Children & Family TV',agriculture_environment:'Agriculture & Environment TV',wildlife_safari:'Wildlife & Safari TV',travel_discovery:'Travel & Discovery TV',health_wellness:'Health & Wellness TV',news_current_affairs:'News & Current Affairs'};
const homeLinks={sports_world:'guvaza-sports',sports_news:'world-sports-news',world_music:'world-music',world_religion:'world-religion',movie_world:'movie-world',drama_lab:'drama-lab',business_enterprise:'business-enterprise',lifestyle_living:'lifestyle-living',technology_innovation:'technology-innovation',documentary_world:'documentary-world',children_family:'children-family',agriculture_environment:'agriculture-environment',wildlife_safari:'wildlife-safari',travel_discovery:'travel-discovery',health_wellness:'health-wellness',news_current_affairs:'news-current-affairs'};
const channel=document.body.dataset.tvChannel||'';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const style=document.createElement('style');style.textContent='.gft-live-schedule{padding:38px 5%;background:#0a1a30;border-top:1px solid #24415f;border-bottom:1px solid #24415f}.gft-live-schedule-inner{max-width:1450px;margin:auto}.gft-live-schedule-inner>div:first-child>span{color:#48adff;font-size:10px;font-weight:800;letter-spacing:2px}.gft-live-schedule h2{margin:8px 0;color:#fff}.gft-live-schedule p{color:#b8c8dc}.gft-live-programmes{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:13px;margin-top:18px}.gft-live-programmes article,.gft-programme-empty{padding:16px;background:#10213a;border:1px solid #294360;border-radius:10px}.gft-live-programmes small{color:#48adff;font-weight:700}.gft-live-programmes h3{color:#fff;margin:8px 0}.gft-live-programmes time{font-size:11px;color:#b8c8dc}.gft-channel-unavailable{margin:12vh auto;max-width:680px;padding:36px;background:#10213a;border:1px solid #294360;border-radius:16px;color:#fff;text-align:center}.gft-channel-unavailable a{display:inline-block;margin-top:14px;padding:10px 16px;background:#0878e8;border-radius:8px}.gft-channel-featured{display:inline-block;margin-bottom:10px;padding:5px 8px;background:#0878e8;border-radius:5px;color:white;font-size:10px;font-weight:800;letter-spacing:1px}@media(max-width:600px){.gft-live-schedule{padding:28px 5%}}';document.head.append(style);
function date(v){const d=new Date(v);return Number.isNaN(+d)?'':d.toLocaleString([], {dateStyle:'medium',timeStyle:'short'});}
function schedule(items){
 const list=items.filter(x=>!channel||x.channel===channel);
 const section=document.createElement('section');section.className='gft-live-schedule';
 section.innerHTML='<div class="gft-live-schedule-inner"><div><span>GFT.TV PROGRAMMING</span><h2>Upcoming on GFT.TV</h2><p>Scheduled programming from the approved GFT.TV catalogue.</p></div><div class="gft-live-programmes">'+(list.length?list.map(x=>'<article><small>'+esc(labels[x.channel]||x.channel)+'</small><h3>'+esc(x.slot_label||x.title)+'</h3><p>'+esc(x.title)+'</p><time>'+esc(date(x.starts_at))+' – '+esc(date(x.ends_at))+'</time></article>').join(''):'<div class="gft-programme-empty">No upcoming programmes have been scheduled yet.</div>')+'</div></div>';
 const main=document.querySelector('main');if(main)main.insertBefore(section,main.children[1]||null);
}
fetch('/api/operations/public',{credentials:'omit',cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
 if(!data?.ok)return;
 const channels=new Map(data.channels.map(x=>[x.channel,x]));
 if(!channel){
  for(const [key,anchorId] of Object.entries(homeLinks)){
   const item=channels.get(key),anchor=document.getElementById(anchorId);
   if(anchor&&!item?.enabled) (anchor.closest('.gate')||anchor).hidden=true;
   if(anchor&&item?.display_name){const heading=anchor.querySelector('h3');if(heading)heading.textContent=item.display_name;}
   if(anchor&&item?.featured){const badge=document.createElement('span');badge.className='gft-channel-featured';badge.textContent='FEATURED CHANNEL';anchor.querySelector('.gate-content')?.prepend(badge);}
  }
 }else{
  const item=channels.get(channel);
  if(item&&!item.enabled){
   const main=document.querySelector('main');if(main)main.hidden=true;
   const notice=document.createElement('section');notice.className='gft-channel-unavailable';notice.innerHTML='<strong>'+esc(item.display_name||labels[channel])+'</strong><p>This channel is temporarily unavailable. Please return to GFT.TV Home.</p><a href="/gft-tv.html">Return to GFT.TV Home</a>';
   document.body.insertBefore(notice,document.body.querySelector('footer'));
  }else if(item){
   document.title=(item.display_name||labels[channel])+' | GFT.TV';
   const small=document.querySelector('.brand small');if(small)small.textContent=item.display_name||labels[channel];
   const h1=document.querySelector('main h1');if(h1&&item.display_name)h1.dataset.channelName=item.display_name;
  }
 }
 schedule(data.programming||[]);
}).catch(()=>{});
})();