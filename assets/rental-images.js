'use strict';
(() => {
  const labels = {
    listing: '挂牌图片',
    community: '社区实景',
    address: '同址挂牌图',
    historical: '同址历史挂牌',
    model: '物业示例图',
    floorplan: '挂牌户型图',
  };
  const aerialSource = 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer';
  const escape = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const safe = (value) => (typeof value === 'string' && /^https:\/\//i.test(value) ? value : '');
  const aerialPath = (id) =>
    /^[a-f0-9]{14}$/.test(id || '') ? 'assets/aerial/' + id.slice(0, 2) + '/' + id.slice(2) + '.webp' : '';
  function markup(
    { name, photo, aerialId, aerialArea },
    { details = false, compact = false, priority = false } = {},
  ) {
    const remote = safe(photo?.[0]),
      aerial = aerialPath(aerialId),
      alternate = safe(photo?.[3]);
    const localLabel = aerialArea || '地址周边航拍';
    const remoteLabel = labels[photo?.[2]] || '挂牌图片';
    const source = safe(photo?.[1]);
    const label = aerial ? localLabel : remote ? '挂牌图片载入中' : '图片待核';
    const stage = remote ? 'loading' : 'aerial';
    const src = remote || aerial;
    const image = src
      ? `<img src="${escape(src)}" loading="${details || priority ? 'eager' : 'lazy'}" fetchpriority="${priority ? 'high' : 'auto'}" decoding="async" referrerpolicy="strict-origin-when-cross-origin" alt="${escape(name + ' · ' + label)}">`
      : '';
    const credit =
      details && (aerial || source)
        ? `<a class="image-source" href="${escape(aerial ? aerialSource : source)}" rel="noopener noreferrer" target="_blank">${aerial ? 'USGS 航拍出处' : '图片出处'} ↗</a>`
        : '';
    // The local aerial can paint immediately, even when the listing's CDN responds slowly.
    const background = remote && aerial ? ` style="background-image:url('${aerial}')"` : '';
    return `<span class="housing-image${compact ? ' compact-image' : ''}" data-name="${escape(name)}" data-aerial="${escape(aerial)}" data-aerial-label="${escape(localLabel)}" data-source="${escape(source)}" data-label="${escape(remoteLabel)}" data-alternate="${escape(alternate)}" data-stage="${stage}"${background}>${image}<small class="image-kind">${escape(label)}</small>${credit}</span>`;
  }
  function caption(box, label, source, linkText) {
    box.querySelector('.image-kind').textContent = label;
    const image = box.querySelector('img'),
      credit = box.querySelector('.image-source');
    if (image) image.alt = box.dataset.name + ' · ' + label;
    const cardSource = box.closest('.home-card')?.querySelector('.card-source');
    if (cardSource && source) {
      cardSource.href = source;
      cardSource.setAttribute('aria-label', box.dataset.name + ' · ' + linkText);
    }
    if (credit && source) {
      credit.href = source;
      credit.textContent = linkText + ' ↗';
    }
  }
  document.addEventListener(
    'load',
    (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement)) return;
      const box = image.closest('.housing-image');
      if (!box || !box.dataset.stage.startsWith('loading')) return;
      box.dataset.stage = box.dataset.stage === 'loading' ? 'primary' : 'alternate';
      caption(box, box.dataset.label, box.dataset.source, '图片出处');
    },
    true,
  );
  document.addEventListener(
    'error',
    (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement)) return;
      const box = image.closest('.housing-image');
      if (!box) return;
      if (
        box.dataset.stage === 'loading' &&
        box.dataset.alternate &&
        box.dataset.alternate !== image.getAttribute('src')
      ) {
        box.dataset.stage = 'loading-alternate';
        image.src = box.dataset.alternate;
      } else if (box.dataset.stage !== 'aerial' && box.dataset.aerial) {
        box.dataset.stage = 'aerial';
        caption(box, box.dataset.aerialLabel, aerialSource, 'USGS 航拍出处');
        image.src = box.dataset.aerial;
      } else {
        box.dataset.stage = 'unavailable';
        image.remove();
        box.style.backgroundImage = '';
        box.querySelector('.image-kind').textContent = '图片暂不可用';
      }
    },
    true,
  );
  window.NashImages = { markup, aerialSource };
})();
