(() => {
  const script = document.currentScript;
  const section = script?.previousElementSibling;
  const face = script?.dataset.face || '';
  if (!section || !face) return;
  const grid = section.querySelector('[data-spotlight-grid]');
  const status = section.querySelector('[data-spotlight-status]');
  const label = section.dataset.faceLabel || 'GFT.TV';

  function addText(parent, tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    parent.append(element);
    return element;
  }

  function render(items) {
    grid.replaceChildren();
    if (!items.length) {
      addText(grid, 'p', 'No approved Spotlight releases are available in this channel yet.', 'spotlight-tv-empty');
      return;
    }
    for (const item of items) {
      const card = document.createElement('article');
      card.className = 'spotlight-tv-card';
      const body = document.createElement('div');
      body.className = 'spotlight-tv-card-body';
      addText(body, 'h3', item.title || 'Untitled release');
      addText(body, 'span', item.publication_class_label || 'Spotlight release', 'spotlight-tv-class');
      const profile = item.profile || item.profile_snapshot || {};
      addText(body, 'p', 'Creator: ' + (profile.display_name || profile.name || 'Spotlight creator'), 'spotlight-tv-meta');
      addText(body, 'p', item.tv_face_label || label, 'spotlight-tv-meta');
      if (item.description) addText(body, 'p', item.description, 'spotlight-tv-description');
      if (item.accessTier === 'premium') {
        addText(body, 'p', 'Premium title · playback will open when GFT.TV subscription access is connected.', 'spotlight-tv-locked');
      } else {
        const video = document.createElement('video');
        video.controls = true;
        video.preload = 'metadata';
        video.playsInline = true;
        video.setAttribute('aria-label', item.title || 'Spotlight video');
        const source = document.createElement('source');
        source.src = item.mediaUrl;
        source.type = item.media_type || 'video/mp4';
        video.append(source);
        card.append(video);
      }
      card.append(body);
      grid.append(card);
    }
  }

  fetch('/api/spotlight/publications?face=' + encodeURIComponent(face), { cache: 'no-store' })
    .then(async response => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || 'Spotlight releases are temporarily unavailable.');
      render(Array.isArray(data.items) ? data.items : []);
      status.textContent = '';
    })
    .catch(error => { status.textContent = error.message; });
})();
