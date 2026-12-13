(()=>{'use strict';
const labels={sports_world:'Guvaza Sports World',sports_news:'World Sports News',world_music:'World Music Channel',world_religion:'World Religious Channel',movie_world:'Movie World',drama_lab:'The Drama Lab'};
const homeLinks={sports_world:'guvaza-sports',sports_news:'world-sports-news',world_music:'world-music',world_religion:'world-religion',movie_world:'movie-world',drama_lab:'drama-lab'};
const channel=document.body.dataset.tvChannel||'';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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