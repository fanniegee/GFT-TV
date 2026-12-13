(() => {
  const script = document.currentScript;
  const face = script?.dataset.face;
  if (!face) return;
  const section = document.createElement('section');
  section.className = 'spotlight-publications';
  section.style.cssText = 'max-width:1500px;margin:36px auto;padding:32px 5%;color:inherit';
  section.innerHTML = '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:12px;margin-bottom:20px"><div><div style="font-size:11px;letter-spacing:2px;font-weight:800;opacity:.75">SPOTLIGHT CREATOR RELEASES</div><h2 style="margin:8px 0">Approved publications</h2><p style="margin:0;opacity:.75">Original work reviewed and approved for this GFT.TV channel.</p></div></div><p data-catalog-status role="status" aria-live="polite">Loading approved publications…</p><div data-catalog-grid style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:18px"></div>';
  const footer = document.getElementById('gft-public-footer');
  (footer || document.querySelector('main') || document.body).before(section);
  const status = section.querySelector('[data-catalog-status]');
  const grid = section.querySelector('[data-catalog-grid]');
  const el = (tag, text) => { const node=document.createElement(tag); node.textContent=text || ''; return node; };
  fetch('/api/spotlight/publishing/catalog?face='+encodeURIComponent(face), {cache:'no-store'})
    .then(async response => { const data=await response.json(); if(!response.ok || !data.ok) throw Error(data.error || 'Catalogue unavailable'); return data.items || []; })
    .then(items => {
      grid.replaceChildren();
      if (!items.length) { status.textContent='No approved creator releases in this channel yet.'; return; }
      for (const item of items) {
        const card=document.createElement('article');
        card.style.cssText='overflow:hidden;border:1px solid currentColor;border-radius:14px;padding:16px;background:rgba(127,127,127,.08);min-width:0';
        const video=document.createElement('video');
        video.controls=true; video.preload='metadata'; video.playsInline=true;
        video.src=item.mediaUrl; video.style.cssText='width:100%;max-height:260px;border-radius:9px;background:#050b14';
        const heading=el('h3',item.title); heading.style.margin='12px 0 6px';
        const category=el('p',item.publication_class_label || item.tv_face_label); category.style.cssText='font-size:.82rem;font-weight:700;opacity:.8;margin:0 0 8px';
        const description=el('p',item.description); description.style.cssText='font-size:.9rem;line-height:1.6;opacity:.85';
        const creator=el('p',item.profile?.display_name ? 'Creator: '+item.profile.display_name : 'Spotlight Creator'); creator.style.cssText='font-size:.82rem;opacity:.8';
        card.append(video,heading,category,description,creator);
        if (Array.isArray(item.credits) && item.credits.length) {
          const credits=el('p','Credits: '+item.credits.map(c=>[c.name,c.role].filter(Boolean).join(' — ')).join('; '));
          credits.style.cssText='font-size:.78rem;opacity:.75';
          card.append(credits);
        }
        grid.append(card);
      }
      status.textContent=items.length+' approved publication(s)';
    })
    .catch(error => { status.textContent=error.message || 'Approved publications could not be loaded.'; });
})();
