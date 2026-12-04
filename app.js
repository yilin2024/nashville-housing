'use strict';
const homes = window.NASH_HOMES;
const publicGuide = location.protocol !== 'file:';
function cardImage(h) {
  return publicGuide ? (h.coords ? 'locations/' + h.id + '.webp' : 'nashville-map.webp') : h.image;
}
document.addEventListener('error', (event) => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || publicGuide || img.dataset.fallback) return;
  const file = img.getAttribute('src')?.split('/').pop();
  const home = homes.find((h) => h.image === file);
  if (!home) return;
  img.dataset.fallback = 'true';
  img.src = 'assets/' + (home.coords ? 'locations/' + home.id + '.webp' : 'nashville-map.webp');
  img.alt = home.coords ? home.name + ' 所在街道的位置图' : 'Nashville 区域图，未公开门牌';
}, true);
function cardImageAlt(h) {
  return publicGuide ? (h.coords ? h.name + ' 所在街道的位置图' : 'Nashville 区域图，房东未公开门牌') : (h.photoAlt || h.name + ' 物业实景');
}
const routeData = window.NASH_ROUTES || {};
const destination = { name: '1025 16th Ave S, Nashville, TN 37212', coords: [36.1449567, -86.793179] };
const types = { apartment: '公寓', house: '独栋住宅', townhome: '联排住宅', duplex: '双拼住宅' };
const typeIcons = { apartment: 'building', house: 'home', townhome: 'town', duplex: 'town' };
const iconPaths = {
  pin: '<path d="M20 10c0 5.3-8 11.7-8 11.7S4 15.3 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  target:
    '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
  home: '<path d="m2.5 11 9.5-8 9.5 8M5 10v10h5v-6h4v6h5V10"/>',
  building: '<path d="M4 21h16M6 21V4h12v17M9 8h1m4 0h1m-6 4h1m4 0h1m-5 9v-5h4v5"/>',
  town: '<path d="m1 11 6.5-6 6 5.5M10 8l4-4 8 7M3.5 10v10h8v-9m3.5 9h5v-9M6.5 20v-5h2.5M16 14h1"/>',
  heart:
    '<path d="M20.8 5.4a5.5 5.5 0 0 0-7.9 0l-.9.9-.9-.9a5.5 5.5 0 0 0-7.9 7.7l8.8 8 8.8-8a5.5 5.5 0 0 0 0-7.7Z"/>',
  book: '<path d="M12 6.2C8.9 4.1 5.4 4 2.5 5.2v14c3.1-1.4 6.6-1.1 9.5 1 2.9-2.1 6.4-2.4 9.5-1v-14C18.6 4 15.1 4.1 12 6.2Zm0 0v14"/>',
  wallet:
    '<path d="M20 8V5H5a2 2 0 0 0 0 4h16v11H5a2 2 0 0 1-2-2V7m18 5h-5v5h5"/><circle cx="17.8" cy="14.5" r=".5"/>',
  bed: '<path d="M2.5 5v15m19-2v2M2.5 16h19v-5a2 2 0 0 0-2-2H11v7M3 13h8M6 9.3h1.5a2 2 0 0 1 2 2v1.2H5V10a.7.7 0 0 1 1-.7Z"/>',
  bath: '<path d="M2.5 12.5h19l-1.2 4.6a3.3 3.3 0 0 1-3.2 2.4H7a3.3 3.3 0 0 1-3.2-2.4Zm2 0v-8a2 2 0 0 1 3.4-1.4l1.2 1.2m-.8 1 2-2M6 20v1.5M18 20v1.5"/>',
  size: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5m4 1 8-8m-5 0h5v5"/>',
  car: '<path d="m4 10 1.9-5h12.2l1.9 5m-16 0h16l1 3v5H3v-5Zm2 8v2m12-2v2M6.5 14h2m7 0h2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.8 2.5"/>',
  'arrow-up-right': '<path d="M6 18 18 6M7 6h11v11"/>',
  'arrow-right': '<path d="M3.5 12h16M13 5.5l6.5 6.5-6.5 6.5"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  sort: '<path d="M8 4v16m-3-3 3 3 3-3m5 3V4m-3 3 3-3 3 3"/>',
  sliders:
    '<path d="M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11"/><circle cx="10" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  star: '<path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3-5.7-3-5.7 3 1.1-6.3-4.6-4.5 6.4-.9Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M7 3v4m10-4v4"/>',
  check: '<path d="m4.5 12 5 5 10-11"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  tag: '<path d="M3 4h9l9 9-8 8L3 11Z"/><circle cx="7.6" cy="8" r="1"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  moon: '<path d="M20.7 14.1A9 9 0 0 1 9.9 3.3 9.1 9.1 0 1 0 20.7 14.1Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/>',
  file: '<path d="M5 3h9l5 5v13H5Zm9 0v6h5M8 13h8m-8 4h6"/>',
  map: '<path d="m2.5 5.5 6-2 7 3 6-2v15l-6 2-7-3-6 2Zm6-2v15m7-12v15"/>',
  briefcase:
    '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V4h8v3M2 12c5 3 15 3 20 0m-10 0v4"/>',
  alert: '<path d="m12 3 9 17H3Zm0 6v5m0 3v.1"/>',
};
function icon(key, cls = '') {
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${iconPaths[key] || ''}</svg>`;
}
for (const el of document.querySelectorAll('i[data-icon]'))
  el.outerHTML = icon(el.dataset.icon, el.className);
const $ = (sel) => document.querySelector(sel);
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const usd = (n) =>
  '$' +
  Number(n).toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
const fmtDate = (s) => (s ? `${Number(s.slice(5, 7))} 月 ${Number(s.slice(8, 10))} 日` : '');
function link(url, label) {
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon('arrow-up-right')}</a>`;
}
function srcs(sources) {
  return sources?.length
    ? `<div class="source-links">${sources.map(([name, url]) => link(url, name)).join('')}</div>`
    : '';
}
const defaults = {
  min: 1500,
  max: 2300,
  beds: 0,
  baths: 0,
  type: 'all',
  minutes: 40,
  rated: false,
  hideIncome: false,
  offer: false,
};
function savedIds() {
  try {
    const value = JSON.parse(localStorage.getItem('nashnest-favorites-v1') || '[]');
    return Array.isArray(value) ? value.filter((v) => homes.some((h) => h.id === v)) : [];
  } catch {
    return [];
  }
}
let saved = new Set(savedIds());
let state = { nav: 'browse', scope: 'match', search: '', sort: 'recommend', ...defaults };
let activeDetail = null,
  detailTab = 'overview',
  mapSelected = null,
  previousFocus = null,
  toastTimer;
const modal = $('#modal'),
  results = $('#results');
const routeFor = (h) => routeData[h.route || h.id] || { google: [], apple: [] };
const sampleHigh = (s) => s.hi ?? s.minutes;
function routeStatus(h, limit = 40) {
  const r = routeFor(h),
    a = r.apple || [],
    g = r.google || [],
    samples = [...a, ...g];
  if (samples.some((s) => sampleHigh(s) > limit)) return 'over';
  if (new Set(a.map((s) => s.date + ' ' + s.time)).size === (r.appleExpected || 30)) return 'pass';
  return samples.length ? 'partial' : 'unknown';
}
function bounds(rows, morning) {
  const subset = rows.filter((s) => s.time < '12:00' === morning);
  return subset.length
    ? [Math.min(...subset.map((s) => s.lo ?? s.minutes)), Math.max(...subset.map(sampleHigh))]
    : null;
}
function spanValue(b) {
  return b ? (b[0] === b[1] ? `${b[0]}` : `${b[0]}–${b[1]}`) : '待核';
}
function peakMax(h) {
  const r = routeFor(h),
    all = [...(r.apple || []), ...(r.google || [])];
  return all.length ? Math.max(...all.map(sampleHigh)) : Infinity;
}
function directions(h, am = true) {
  if (!h.address) return '';
  const qs = new URLSearchParams({
    api: '1',
    origin: am ? h.address : destination.name,
    destination: am ? destination.name : h.address,
    travelmode: 'driving',
  });
  return 'https://www.google.com/maps/dir/?' + qs;
}
function googleProfile(h) {
  if (h.review?.url) return h.review.url;
  if (!h.address) return '';
  const qs = new URLSearchParams({ api: '1', query: (h.review?.place ? h.name + ' ' : '') + h.address });
  if (h.review?.place) qs.set('query_place_id', h.review.place);
  return 'https://www.google.com/maps/search/?' + qs;
}
const commonPrice = (h) => h.total ?? h.base ?? h.quote;
function rangeText(low, high) {
  return low == null || low === high ? usd(high) : usd(low) + '–' + usd(high).slice(1);
}
const priceText = (h) => rangeText(h.totalLow, commonPrice(h));
function groupUnits(list) {
  const groups = new Map();
  for (const home of list) {
    const key = home.group || home.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(home);
  }
  return [...groups.values()];
}
function currentRating(h) {
  const r = h.review;
  return r?.score && !r.historic && !r.communityOnly ? r.score : 0;
}
function canRecommend(h) {
  return (
    !!h.march &&
    h.budget !== false &&
    commonPrice(h) >= 1500 &&
    commonPrice(h) <= 2300 &&
    routeStatus(h) === 'pass'
  );
}
function eligibleScope(h, scope) {
  return scope === 'match' ? canRecommend(h) : scope === 'reference' ? !h.march : !!h.march;
}
function filtered(ignoreScope = false) {
  const q = state.search.trim().toLocaleLowerCase();
  return homes.filter(
    (h) =>
      (state.nav !== 'saved' || saved.has(h.id)) &&
      (state.nav === 'saved' || ignoreScope || eligibleScope(h, state.scope)) &&
      (h.totalLow ?? commonPrice(h)) >= state.min &&
      commonPrice(h) <= state.max &&
      (!state.beds || h.beds === state.beds) &&
      (!state.baths || h.baths === state.baths) &&
      (state.type === 'all' || h.type === state.type) &&
      (!state.rated || currentRating(h)) &&
      (!state.hideIncome || !h.income) &&
      (!state.offer || h.marchDeal === true) &&
      (state.minutes === 40 || routeStatus(h, state.minutes) === 'pass') &&
      (!q ||
        [h.name, h.area, h.address, h.unit, types[h.type], h.keywords, h.number]
          .join(' ')
          .toLocaleLowerCase()
          .includes(q))
  );
}
function sorted(list) {
  const rank = { pass: 0, partial: 1, unknown: 2, over: 3 };
  return [...list].sort((a, b) => {
    switch (state.sort) {
      case 'price-low':
        return commonPrice(a) - commonPrice(b);
      case 'commute':
        return peakMax(a) - peakMax(b);
      case 'rating':
        return currentRating(b) - currentRating(a);
      case 'date':
        return (a.date || '9999').localeCompare(b.date || '9999');
      default:
        return (
          Number(!!b.march) - Number(!!a.march) ||
          Number(canRecommend(b)) - Number(canRecommend(a)) ||
          rank[routeStatus(a)] - rank[routeStatus(b)] ||
          (a.order || 50) - (b.order || 50)
        );
    }
  });
}
function heart(h, button = true) {
  return `<button class="${button ? 'heart-btn' : 'secondary'}" data-save="${esc(h.id)}" aria-pressed="${saved.has(h.id)}" aria-label="${saved.has(h.id) ? '取消收藏' : '收藏'} ${esc(h.name)}">${icon('heart')}${button ? '' : saved.has(h.id) ? '已收藏' : '收藏房源'}</button>`;
}
function facts(h) {
  return `<div class="facts"><span>${icon('bed')}${h.beds} 室</span><span>${icon('bath')}${h.baths} 卫</span>${h.sqft ? `<span>${icon('size')}${Number(h.sqft).toLocaleString('en-US')} ft²</span>` : ''}</div>`;
}
function statusLabel(h) {
  const r = routeStatus(h);
  if (r === 'pass') return `高峰样本 ≤ 40 分`;
  if (r === 'over') return `高峰上限 ${peakMax(h)} 分`;
  return r === 'partial' ? '高峰样本未齐' : '高峰通勤待核';
}
function driveSummary(h) {
  const route = routeFor(h),
    values = [...route.apple, ...route.google];
  if (!values.length) return h.address ? '高峰通勤待核' : '地址未公开';
  const early = bounds(values, true),
    late = bounds(values, false);
  return (
    '早 ' +
    spanValue(early) +
    ' · 晚 ' +
    spanValue(late) +
    ' 分' +
    (routeStatus(h) === 'over' ? ' · 超时' : '')
  );
}
function priceKind(h) {
  if (h.quotePending) return '3 月合同价待核';
  return h.total != null ? '含已列固定费' : h.base != null ? '基础租金' : h.quoteLabel || '挂牌租金';
}
function tile(h, matchingUnits = [h]) {
  const g = h.review;
  const stat = routeStatus(h);
  const r = routeFor(h);
  const rows = [...(r.google || []), ...(r.apple || [])];
  const am = bounds(rows, true),
    pm = bounds(rows, false);
  const labels = [
    h.staleCalendar
      ? '<span class="label ref">3 月房东日历较旧</span>'
      : h.march
        ? `<span class="label march">${icon('calendar')}${fmtDate(h.date)}${h.dateEnd ? '起可选' : '可入住'}</span>`
        : `<span class="label ref">${icon('clock')}3 月档期待确认</span>`,
  ];
  if (h.income) labels.push(`<span class="label deal">${esc(h.incomeLabel || '收入限制')}</span>`);
  else if (h.quotePending) labels.push('<span class="label ref">3 月价格待核</span>');
  else if (h.marchDeal) labels.push(`<span class="label deal">${icon('tag')}${esc(h.dealShort)}</span>`);
  if (h.leaseShort && !h.quotePending) labels.push(`<span class="label">${esc(h.leaseShort)}</span>`);
  const foot =
    stat === 'pass' || stat === 'over'
      ? `早 ${spanValue(am)} · 晚 ${spanValue(pm)} 分`
      : stat === 'partial'
        ? '高峰抽查未齐'
        : '高峰通勤待核';
  return `<article class="tile" data-id="${esc(h.id)}"><div class="tile-photo"><img src="assets/${esc(cardImage(h))}" alt="${esc(cardImageAlt(h))}" style="object-position:${esc(h.pos || 'center')}"><span class="photo-type">${icon(typeIcons[h.type])}${types[h.type]}</span>${heart(h)}</div><div class="tile-body"><div class="tile-topline"><span class="locality">${icon('pin')}${esc(h.area)}</span>${g?.score && !g.communityOnly ? `<span class="rating-chip" title="Google ${g.score}/5${g.historic ? '，历史快照' : ''}${g.count ? '，' + g.count + ' 条评价' : ''}" aria-label="Google ${g.score} 分${g.historic ? '，历史数据' : ''}">${icon('star')}${g.score.toFixed(1)}<small>${g.historic ? '历史' : 'Google'}</small></span>` : `<span class="rating-unknown">${h.type === 'house' || h.type === 'townhome' ? '未见独立评分' : 'Google 评分待核'}</span>`}</div><h3><button class="title-button" data-detail="${esc(h.id)}">${esc(h.name)}</button></h3>${facts(h)}<div class="tile-price"><strong>${priceText(h)}</strong><small>${h.priceFrom ? '起 / 月' : '/ 月'}</small><span class="price-caption">${esc(priceKind(h))}${h.march ? '' : ' · 近期报价'}</span></div><div class="tile-labels">${labels.join('')}${matchingUnits.length > 1 ? `<span class="label more-units">${matchingUnits.length} 套可选</span>` : ''}</div>${h.dealPreview ? `<div class="tile-promotion">${icon('tag')}${esc(h.dealPreview)}</div>` : ''}</div><div class="tile-foot"><span${stat === 'over' ? ' class="warn-text"' : ''}>${icon(stat === 'over' ? 'alert' : 'car')}${esc(foot)}${stat === 'over' ? ' · 超时' : ''}</span>${icon('arrow-right', 'detail-arrow')}</div></article>`;
}
function empty(title, msg, reset = true) {
  return `<div class="empty">${icon(state.nav === 'saved' ? 'heart' : 'search')}<h3>${esc(title)}</h3><p>${esc(msg)}</p>${reset ? '<button class="secondary" data-reset>重置筛选</button>' : '<button class="secondary" data-nav="browse">浏览房源</button>'}</div>`;
}
function render() {
  document.body.dataset.view = state.nav;
  $('#saved-count').textContent = saved.size;
  document.querySelectorAll('[data-nav]').forEach((b) => {
    const current = b.dataset.nav === state.nav;
    b.classList.toggle('active', current);
    if (current) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  $('#results-title').textContent =
    state.nav === 'saved' ? '我的收藏' : state.nav === 'map' ? '通勤地图' : '房源清单';
  const base = filtered(true);
  const units = sorted(filtered());
  const groups = state.nav === 'saved' ? units.map((h) => [h]) : groupUnits(units);
  const list = groups.map((group) => group[0]);
  const matchCount = groupUnits(base.filter(canRecommend)).length;
  const entireMonth = units.length > 0 && units.every((home) => routeFor(home).appleExpected === 138);
  $('#result-num').textContent = list.length + (state.nav === 'saved' ? ' 套' : ' 处');
  $('#results-description').textContent =
    state.nav === 'saved'
      ? '保存在当前浏览器，可从这里重新核对报价与路线。'
      : state.nav === 'map'
        ? '2027 年 3 月 · 早上开往 1025 16th Ave S，傍晚由此返回。'
        : state.scope === 'match'
          ? `${units.length} 套房号有 3 月预算内报价，${entireMonth ? '全月 23 个工作日的' : ''}早晚驾车样本均在 40 分钟内。`
          : state.scope === 'march'
            ? `3 月有公开入住日期，其中 ${matchCount} 处已核实预算与高峰通勤。`
            : '以下为近期挂牌，物业或房东尚未确认 3 月入住。';
  $('#scope-tabs').innerHTML =
    state.nav === 'saved'
      ? ''
      : [
          ['match', '通勤达标'],
          ['march', '有 3 月档期'],
          ['reference', '3 月档期待定'],
        ]
          .map(
            ([key, l]) =>
              `<button class="scope-tab ${state.scope === key ? 'active' : ''}" aria-pressed="${state.scope === key}" data-scope="${key}">${l}<span class="scope-n">${groupUnits(base.filter((h) => eligibleScope(h, key))).length}</span></button>`
          )
          .join('');
  $('[data-summary="budget"]').textContent = usd(state.min) + ' – ' + usd(state.max);
  $('[data-summary="rooms"]').textContent = `${state.beds || '2–3'} 室 · ${state.baths || '1–2'} 卫`;
  $('[data-summary="type"]').textContent = types[state.type] || '全部类型';
  $('[data-summary="commute"]').textContent = state.minutes + ' 分钟以内';
  $('#extra-count').textContent = Number(state.rated) + Number(state.offer) + Number(state.hideIncome) || '';
  const chips = [];
  if (state.min !== 1500 || state.max !== 2300) chips.push(['budget', '自定预算']);
  if (state.beds) chips.push(['beds', state.beds + ' 室']);
  if (state.baths) chips.push(['baths', state.baths + ' 卫']);
  if (state.type !== 'all') chips.push(['type', types[state.type]]);
  if (state.minutes !== 40) chips.push(['minutes', `高峰 ≤ ${state.minutes} 分`]);
  if (state.rated) chips.push(['rated', '有 Google 现值']);
  if (state.hideIncome) chips.push(['hideIncome', '隐藏限收房源']);
  if (state.offer) chips.push(['offer', '已核 3 月优惠']);
  $('#active-filters').innerHTML =
    chips.map(([k, l]) => `<button data-remove="${k}" aria-label="取消${l}">${l} ×</button>`).join('') +
    (chips.length ? '<button class="reset-link" data-reset>清除筛选</button>' : '');
  if (state.nav !== 'map' || !list.length) {
    mapObserver?.disconnect();
    mapView = null;
  }
  if (!list.length) {
    const none = state.nav === 'saved' && !saved.size;
    results.innerHTML = none
      ? empty('还没有收藏房源', '点击房源卡片上的爱心，就能把房源保存在这里。', false)
      : empty(
          state.offer ? '暂无已核实的 3 月租金优惠' : '没有符合当前条件的房源',
          state.offer
            ? '部分物业正在宣传免租，但现有条款尚未确认适用于这些房号的 3 月租约。'
            : state.scope === 'match'
              ? '可查看有 3 月入住日期的其他房源，逐一核对通勤或预算。'
              : '可以调整预算、房型或搜索关键词。'
        );
    if (state.offer && !none)
      results
        .querySelector('.empty')
        .insertAdjacentHTML(
          'beforeend',
          '<button class="scope-jump" data-detail="wildwood">查看宣传免 3 个月的联排及适用条件 →</button>'
        );
    if (
      !none &&
      !state.offer &&
      state.scope === 'match' &&
      state.nav !== 'saved' &&
      base.some((h) => h.march)
    ) {
      results
        .querySelector('.empty')
        .insertAdjacentHTML(
          'beforeend',
          '<button class="scope-jump" data-scope="march">查看有 3 月档期的房源 →</button>'
        );
    }
    return;
  }
  if (state.nav === 'map') {
    drawMap(list);
    return;
  }
  const overviewMap =
    state.nav === 'browse' &&
    state.scope === 'match' &&
    list.length === 2 &&
    list.every((h) => ['berry', 'hillside'].includes(h.group || h.id));
  const comparison =
    state.nav === 'browse' && state.scope === 'match' && units.length >= 2 && !overviewMap
      ? comparisonTable(units, groups.length)
      : '';
  results.innerHTML = `<div class="grid">${groups.map((group) => tile(group[0], group)).join('')}${overviewMap ? miniMap(list) : comparison}</div>`;
}
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1700);
}
function toggleSave(id) {
  const removing = saved.has(id);
  if (removing) saved.delete(id);
  else saved.add(id);
  let persisted = true;
  try {
    localStorage.setItem('nashnest-favorites-v1', JSON.stringify([...saved]));
  } catch {
    persisted = false;
  }
  render();
  if (activeDetail && modal.open) {
    renderDetail();
    modal.querySelector('.dialog-footer [data-save]')?.focus({ preventScroll: true });
  } else document.querySelector(`[data-save="${id}"]`)?.focus({ preventScroll: true });
  toast((removing ? '已移出收藏' : '已加入收藏') + (persisted ? '' : '（仅此页面）'));
}
function reset() {
  Object.assign(state, defaults, { search: '' });
  $('#search').value = '';
  closeFilter();
  render();
}
function navigate(nav, scroll = false) {
  closeFilter();
  if (!['browse', 'map', 'saved'].includes(nav)) nav = 'browse';
  state.nav = nav;
  mapSelected = null;
  if (scroll) document.querySelector('.filterbar').scrollIntoView({ block: 'start', behavior: 'instant' });
  render();
}
function closeFilter(restore = false) {
  const p = $('.popover');
  if (!p) return;
  const opener = document.querySelector('[data-filter][aria-expanded="true"]');
  opener?.setAttribute('aria-expanded', 'false');
  p.remove();
  if (restore) opener?.focus();
}
function optionRows(key, values) {
  return values
    .map(
      ([value, label]) =>
        `<button class="pop-option ${state[key] === value ? 'chosen' : ''}" data-option="${key}" data-value="${esc(value)}" aria-pressed="${state[key] === value}">${esc(label)}${state[key] === value ? icon('check') : ''}</button>`
    )
    .join('');
}
function filterMenu(button) {
  const name = button.dataset.filter;
  const was = button.getAttribute('aria-expanded') === 'true';
  closeFilter();
  if (was) return;
  let html = '';
  if (name === 'budget')
    html = `<h3>每月预算</h3><p class="pop-hint">按卡片所列租期与固定月费筛选。</p><form id="budget-form"><div class="pop-fields"><label>最低（美元）<input name="min" type="number" min="1500" max="2300" step="0.01" value="${state.min}" required></label><label>最高（美元）<input name="max" type="number" min="1500" max="2300" step="0.01" value="${state.max}" required></label></div><p class="form-error" role="alert"></p><button class="primary">应用预算</button></form>`;
  if (name === 'rooms')
    html = `<h3>卧室与卫浴</h3><fieldset><legend>卧室</legend>${optionRows('beds', [
      [0, '2–3 室'],
      [2, '2 室'],
      [3, '3 室'],
    ])}</fieldset><fieldset><legend>卫浴</legend>${optionRows('baths', [
      [0, '1–2 卫'],
      [1, '1 卫'],
      [1.5, '1.5 卫'],
      [2, '2 卫'],
    ])}</fieldset>`;
  if (name === 'type')
    html = `<h3>住宅类型</h3>${optionRows('type', [['all', '全部类型'], ...Object.entries(types).filter(([key]) => homes.some((h) => h.type === key))])}`;
  if (name === 'commute')
    html = `<h3>早晚单程通勤</h3><p class="pop-hint">只看达标可切换「通勤达标」。</p>${optionRows('minutes', [
      [40, '40 分钟目标，显示核查状态'],
      [30, '只看已核 ≤ 30 分钟'],
      [20, '只看已核 ≤ 20 分钟'],
    ])}<p class="pop-hint" style="margin:8px 0 0">按工作日早 8–9、晚 5–6 点出发。</p>`;
  if (name === 'extra')
    html = `<h3>更多筛选</h3><label class="pop-check"><input type="checkbox" data-check="rated" ${state.rated ? 'checked' : ''}>有 Google 评分现值</label><label class="pop-check"><input type="checkbox" data-check="offer" ${state.offer ? 'checked' : ''}>3 月租约优惠已确认</label><label class="pop-check"><input type="checkbox" data-check="hideIncome" ${state.hideIncome ? 'checked' : ''}>隐藏已注明收入限制的房源</label>`;
  const node = document.createElement('div');
  node.className = 'popover';
  node.setAttribute('role', 'group');
  node.setAttribute('aria-label', '筛选选项');
  node.innerHTML = html;
  button.setAttribute('aria-expanded', 'true');
  button.parentElement.append(node);
  node.querySelector('input,button')?.focus({ preventScroll: true });
}
function dialogShell() {
  closeFilter();
  if (!modal.open) {
    previousFocus = document.activeElement;
    modal.showModal();
    document.body.classList.add('dialog-open');
  }
  modal.scrollTop = 0;
}
function showHome(h, tab = 'overview') {
  activeDetail = h;
  detailTab = tab;
  dialogShell();
  renderDetail();
  modal.querySelector('[data-close]')?.focus({ preventScroll: true });
}
function money(h) {
  return `<div class="money-grid"><div class="money-box"><small>基础月租</small><b>${h.base != null ? usd(h.base) : '未拆分'}</b></div><div class="money-box"><small>固定月费</small><b>${h.fixed != null ? rangeText(h.fixedLow, h.fixed) : '未完整列出'}</b></div><div class="money-box total"><small>${h.total != null ? '月租＋固定费' : '公开报价'}</small><b>${priceText(h)}${h.priceFrom ? ' 起' : ''}</b></div></div>`;
}
function leaseTable(h) {
  const matrix = window.NASH_LEASES?.[h.id];
  if (!matrix) return '';
  const options = matrix.terms;
  const lowFee = h.fixedLow ?? h.fixed;
  const allEqual = options.every((term) => term.baseRent === options[0].baseRent);
  const min = options.reduce((best, term) => (term.baseRent < best.baseRent ? term : best), options[0]);
  const minimum = rangeText(min.baseRent + lowFee, min.baseRent + h.fixed);
  const bestPrice = allEqual
    ? `系统在这 ${options.length} 档租期均显示 ${minimum}/月。`
    : `已公布的最低月费为 ${minimum}，对应 ${min.months} 个月租约。`;
  const body = options
    .map((term) => {
      const low = term.baseRent + lowFee,
        high = term.baseRent + h.fixed;
      const flag = high > 2300 ? '超出预算' : low < 1500 ? '低于预算下限' : '';
      return `<tr ${term.months === 12 ? 'class="base-term"' : ''}><th>${term.months} 个月</th><td>${usd(term.baseRent)}</td><td>${rangeText(low, high)}${flag ? `<small>${flag}</small>` : ''}</td></tr>`;
    })
    .join('');
  return `<details class="term-quotes"><summary>比较 ${options.length} 档租期的月费 <span>${options[0].months}–${options.at(-1).months} 个月</span></summary><p>${fmtDate(matrix.date)}起租。${bestPrice} 金额含已列固定费，水电用量另计。</p><div class="terms-scroll" tabindex="0" role="region" aria-label="各租期报价表"><table><thead><tr><th>租期</th><th>基础月租</th><th>含固定月费</th></tr></thead><tbody>${body}</tbody></table></div>${srcs([['房号租期报价', matrix.url]])}</details>`;
}
function datedPrices(h) {
  const daily = window.NASH_LEASES?.[h.id]?.daily;
  if (!daily?.length) return '';
  const rows = daily
    .map((row) => {
      const budget = rangeText(row.baseRent + (h.fixedLow ?? h.fixed), row.baseRent + h.fixed);
      return `<tr><th>${fmtDate(row.date)}</th><td>${usd(row.baseRent)}</td><td>${budget}</td><td>${link(row.url, '查原价')}</td></tr>`;
    })
    .join('');
  return `<details class="term-quotes daily-quotes"><summary>按入住日查月费 <span>12 个月租约</span></summary><p>已取得 ${daily.length} 个起租日的物业报价。每行均含本页列出的固定费，按用量费用另计。</p><div class="terms-scroll" tabindex="0" role="region" aria-label="各入住日期报价表"><table><thead><tr><th>起租日</th><th>基础月租</th><th>含固定月费</th><th>来源</th></tr></thead><tbody>${rows}</tbody></table></div></details>`;
}
function overview(h) {
  const other = h.group ? homes.filter((unit) => unit.group === h.group && unit.id !== h.id) : [];
  const related = other.length
    ? `<div class="related-units"><strong>同社区其他房号</strong>${other.map((unit) => `<button data-detail="${esc(unit.id)}">#${esc(unit.number)} · ${unit.beds} 室 ${unit.baths} 卫 · ${priceText(unit)}/月 ${icon('arrow-right')}</button>`).join('')}</div>`
    : '';
  return `<div class="detail-tops"><div class="detail-image" style="--pos:${esc(h.pos || 'center')}"><img src="assets/${esc(cardImage(h))}" alt="${esc(cardImageAlt(h))}"></div><div><span class="label ${h.march ? 'march' : 'ref'}">${icon('calendar')}${h.march ? '2027 年 ' + fmtDate(h.date) + (h.dateEnd ? '起可选' : '可入住') : '3 月档期待确认'}</span><h3>${esc(h.unit)}</h3>${facts(h)}<p class="detail-note">${esc(h.address || h.publicLocation || '房东未公开门牌号')}</p></div></div>${related}
 <section class="info-block"><h3>${icon('wallet')}租金与费用</h3>${money(h)}<p>${esc(h.fees)}</p>${srcs(h.priceLinks || [[h.listingLabel || '公开挂牌', h.listing]])}</section>
 <section class="info-block"><h3>${icon('calendar')}入住与租期</h3><p>${esc(h.lease)}</p>${h.availability ? `<p>${esc(h.availability)}</p>` : ''}${h.income || h.qualification ? `<p><strong>申请资格　</strong>${esc(h.income || h.qualification)}</p>` : ''}${srcs(h.termLinks)}${leaseTable(h)}${datedPrices(h)}</section>
 <section class="info-block"><h3>${icon('tag')}租金优惠</h3><p>${esc(h.deal)}</p>${srcs(h.dealLinks || [[h.listingLabel || '查看原始挂牌', h.listing]])}</section>
 `;
}
function sampleTable(rows, provider) {
  const dates = [...new Set(rows.map((s) => s.date))].sort();
  const slots = ['08:00', '08:30', '09:00', '17:00', '17:30', '18:00'];
  return `<details><summary class="sample-summary">查看 ${provider} 的 ${rows.length} 个出发时刻</summary><div class="table-scroll"><table class="sample-table"><thead><tr><th>2027 年</th>${slots.map((t) => `<th>${t}</th>`).join('')}</tr></thead><tbody>${dates
    .map(
      (d) =>
        `<tr><th>${fmtDate(d)}</th>${slots
          .map((t) => {
            const s = rows.find((x) => x.date === d && x.time === t);
            if (!s) return '<td>未采到</td>';
            const txt = s.minutes != null ? String(s.minutes) : spanValue([s.lo, s.hi]);
            return `<td>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.road || provider)}">${txt}</a>` : txt}</td>`;
          })
          .join('')}</tr>`
    )
    .join('')}</tbody></table></div></details>`;
}
function commute(h) {
  const r = routeFor(h),
    stat = routeStatus(h);
  let out = `<h3 class="panel-head">${icon('car')}工作日驾车通勤</h3><span class="label mark-${stat === 'pass' ? 'pass' : stat === 'over' ? 'over' : 'pending'}">${statusLabel(h)}</span><p class="body-text" style="margin-top:9px">早上从房源开往 ${esc(destination.name)}，傍晚从该地址开回房源。出发时间使用 Nashville 当地时间。卡片取各来源所查时刻的最短与最长预测。</p>${h.routeNote ? `<p class="body-text">${esc(h.routeNote)}</p>` : ''}`;
  for (const [provider, rows, note] of [
    ['Apple Maps', r.apple || [], '各时刻预计车程的最短与最长值，秒数向上取整。'],
    ['Google Maps', r.google || [], '各时刻首选驾车路线的典型用时区间，保留已取得的最低值和最高值。'],
  ]) {
    if (!rows.length) continue;
    const target = provider === 'Apple Maps' ? r.appleExpected || 30 : 30;
    const span = target === 138 ? '3 月 1–31 日，23 个工作日' : '3 月 1–5 日，5 个工作日';
    const pattern =
      provider === 'Apple Maps' && r.sameWeekdayPattern ? '同一星期几、同一出发时刻在不同周的预测相同。' : '';
    out += `<section class="info-block"><h3>${esc(provider)}</h3><p>${span}，已取得 ${rows.length} / ${target} 个出发时刻。${note}${pattern}</p><div class="time-pairs">${[
      [true, 'sun', '早 8:00–9:00 · 去程'],
      [false, 'moon', '晚 5:00–6:00 · 返程'],
    ]
      .map(
        ([am, ic, text]) =>
          `<div class="time-box"><span>${icon(ic)}${text}</span><b>${spanValue(bounds(rows, am))} 分钟</b></div>`
      )
      .join('')}</div>${sampleTable(rows, provider)}</section>`;
  }
  if (r.apple?.length && !r.google?.length)
    out += '<p class="body-text">这一地址尚未取得 Google 的高峰用时区间，以上数值均来自 Apple 地图。</p>';
  if (!(r.apple?.length || r.google?.length))
    out += `<section class="info-block"><p>${h.address ? '这个地址尚无完整的早晚高峰样本。' : '房东只公开了街区。需要房屋的准确地址才能核查两段高峰通勤。'}</p></section>`;
  if (h.address) {
    const am = r.recheckGoogle?.am || directions(h, true);
    const pm = r.recheckGoogle?.pm || directions(h, false);
    const appleLinks = [
      ['去程 · Apple 地图', r.recheckApple?.am],
      ['返程 · Apple 地图', r.recheckApple?.pm],
    ].filter(([, url]) => url);
    out += `<section class="info-block"><h3>${icon('map')}复查路线</h3>${srcs([['早上去程 · Google 地图', am], ['傍晚返程 · Google 地图', pm], ...appleLinks])}${appleLinks.length ? '<p>Apple 地图打开后可重选日期和出发时刻。</p>' : ''}</section>`;
  }
  return out;
}
function starBreakdown(review) {
  if (!review.stars) return '';
  const bars = review.stars.map((count, i) => ({ stars: i + 1, count })).reverse();
  return `<section class="info-block"><h3>Google 星级分布</h3><ul class="star-bars">${bars.map(({ stars, count }) => `<li><span>${stars} 星</span><span class="bar-track" aria-hidden="true"><i style="width:${(count / review.count) * 100}%"></i></span><b>${count} 条</b></li>`).join('')}</ul></section>`;
}
function reviews(h) {
  const g = h.review || {};
  return `<h3 class="panel-head">${icon('star')}Google 评价</h3>${g.score ? `<div class="review-score">${icon('star')}<strong>${g.score.toFixed(1)} / 5</strong><span>${g.communityOnly ? '开发项目地点 · 住宅暂未见独立评分' : g.count ? g.count + ' 条 Google 评价' : '评价数量未公开'}${g.historic ? ' · 历史快照' : ''}</span></div>` : ''}<p class="body-text">${esc(g.note || '未查到这套住宅独立的 Google 评分。')}</p>${starBreakdown(g)}${g.summary ? `<section class="info-block"><h3>评论里提到什么</h3><p>${esc(g.summary)}</p></section>` : ''}${srcs([...(g.source ? [[g.sourceLabel || '评价数据来源', g.source]] : []), ...(googleProfile(h) ? [['在 Google 地图查看', googleProfile(h)]] : [])])}`;
}
function sourceList(h) {
  const r = routeFor(h);
  const list = [
    [h.listingLabel || '原始挂牌与可租户型', h.listing],
    ...(h.priceLinks || []),
    ...(h.termLinks || []),
    ...(h.dealLinks || []),
    ...(window.NASH_LEASES?.[h.id]?.daily?.length
      ? [['本月最后取得的房号报价', window.NASH_LEASES[h.id].daily.at(-1).url]]
      : []),
    ...(h.review?.source ? [[h.review.sourceLabel || '评价来源', h.review.source]] : []),
    ...(googleProfile(h) ? [['Google 地图地点', googleProfile(h)]] : []),
    ['Apple 地图去程', r.recheckApple?.am],
    ['Google 地图返程', r.recheckGoogle?.pm],
    ...(h.photoSource ? [['物业实景与挂牌照片', h.photoSource]] : []),
  ];
  const urls = new Set();
  return `<h3 class="panel-head">${icon('file')}这套房的公开来源</h3><p class="body-text">资料核查于 2026 年 12 月 4 日。可用房号、租金和评价会随时间更新。</p><div class="source-list">${list
    .filter(([, url]) => url && !urls.has(url) && urls.add(url))
    .map(
      ([name, url]) =>
        `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><span>${esc(name)}</span><small>${esc(new URL(url).hostname)}</small>${icon('arrow-up-right')}</a>`
    )
    .join('')}</div>`;
}
function renderDetail() {
  const h = activeDetail;
  if (!h) return;
  const panels = { overview, commute, reviews, sources: sourceList };
  $('#dialog-content').innerHTML =
    `<div class="dialog-head"><div><h2 id="dialog-title">${esc(h.name)}</h2><p class="dialog-kicker">${esc(types[h.type])} · ${esc(h.area)}</p></div><button class="close-btn" data-close aria-label="关闭详情">${icon('close')}</button></div><div class="dialog-tabs" aria-label="房源详情栏目">${[
      ['overview', '房源详情'],
      ['commute', '早晚通勤'],
      ['reviews', 'Google 评价'],
      ['sources', '资料来源'],
    ]
      .map(
        ([key, name]) =>
          `<button class="dialog-tab ${detailTab === key ? 'active' : ''}" aria-pressed="${detailTab === key}" data-detail-tab="${key}">${name}</button>`
      )
      .join(
        ''
      )}</div><div class="dialog-body">${panels[detailTab](h)}</div><div class="dialog-footer">${heart(h, false)}<a class="primary" href="${esc(h.listing)}" target="_blank" rel="noopener noreferrer">查看原始挂牌${icon('arrow-up-right')}</a></div>`;
}
function showGuide() {
  activeDetail = null;
  dialogShell();
  const monthly = Object.values(routeData).some((route) => route.appleExpected === 138);
  $('#dialog-content').innerHTML =
    `<div class="dialog-head"><div><h2 id="dialog-title">核查说明</h2><p class="dialog-kicker">2026 年 12 月 4 日 · Nashville 当地时间</p></div><button class="close-btn" data-close aria-label="关闭核查说明">${icon('close')}</button></div><div class="guide-body"><section><h3>${icon('calendar')}3 月挂牌的依据</h3><p>房东或物业公布了 2027 年 3 月入住日，或具体房号的报价日历接受 3 月起租。候选按公开基础租金及已列固定月费核算，独栋、联排和公寓均按整套比较。同一地址的不同房号分别参与筛选，区间月费以整段落在预算内为准。「有 3 月档期」包含已达标房源及尚须核对价格或通勤的房源。只有近期报价的候选在「3 月档期待定」中。</p></section><section><h3>${icon('car')}40 分钟怎样核查</h3><p>目的地为 1025 16th Ave S。${monthly ? '首选社区逐一查询 3 月 1–31 日的 23 个工作日，每个地址 138 个出发时刻。备选地址抽查 3 月 1–5 日，每址 30 个时刻。' : '核查 2027 年 3 月 1–5 日的 5 个工作日，每址 30 个时刻。'}早上 08:00、08:30、09:00 去程，傍晚 17:00、17:30、18:00 返程，均按 Nashville 当地时间。Google 地图提供首选路线的典型区间，Apple 地图提供含预期交通的预计用时。</p><p>「通勤达标」要求 Apple 地图覆盖该地址所有计划时刻，且每个预计车程及已取得的 Google 典型区间上限都在 40 分钟内。已知超过上限、缺地址或缺样本的房源都有单独标记。公寓行车路线以物业公开街道地址为端点。预测未计停车和步行，事故或天气也会改变实际用时。</p>${srcs(
      [
        ['Google 地图出发时间说明', 'https://support.google.com/maps/answer/144339?hl=en'],
        [
          'Apple MapKit 预计行驶时间',
          'https://developer.apple.com/documentation/mapkit/mkdirections/etaresponse/expectedtraveltime',
        ],
      ]
    )}</section><section><h3>${icon('wallet')}租金、优惠和评分</h3><p>每套使用具体起租日及所列租期的公开价格。同一房号优先展示 12 个月报价，已公布的其他租期及对应月费可在详情内展开。费用未拆分时保留挂牌口径。用量水电、停车、宠物、押金及一次性费用见各房详情。免租只有在房源和 3 月租约均符合公开条款时才标为 3 月优惠。</p><p>Google 星级与条数来自该地址的公开地点页，或明确标为 Google 来源的同步记录。旧快照单独注明，评论摘意为个别住户的反馈。独立住宅没有公开评分时会注明。房东、管理公司和租赁平台的评价各自对应不同对象。</p></section><section><h3>${icon('map')}照片与底图</h3><p>封面为 King of Hearts 于 2026 年拍摄的 Nashville 天际线，页面展示时做了裁切和遮罩。详情内可打开原始挂牌查看实景照片。街道、水域和校园边界采用美国人口普查局 2025 年 TIGER/Line 数据。地图标点对应公开地址，驾车预测来自各房源的路线页。</p>${srcs(
      [
        [
          '城市摄影原图',
          'https://commons.wikimedia.org/wiki/File:Nashville_from_Cumberland_River_September_2026_005.jpg',
        ],
        ['摄影许可 CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
        [
          'TIGER/Line 地理数据',
          'https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.2025.html',
        ],
      ]
    )}</section></div>`;
  modal.querySelector('[data-close]').focus();
}
const mapSource = { left: 270540, top: 410400, width: 1970, height: 1500, scale: 1048576 };
let mapView = null,
  mapObserver = null;
function project([lat, lon], source = mapSource) {
  return [
    ((lon + 180) / 360) * mapSource.scale - source.left,
    ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * mapSource.scale - source.top,
  ];
}
function pinFor(h) {
  return routeFor(h).coords || h.coords || null;
}
function comparisonTable(units, propertyCount) {
  const entries = groupUnits(units).flat();
  return `<section class="unit-comparison ${propertyCount % 3 === 1 ? 'span-two' : 'span-full'}" aria-label="达标房号对照"><div class="comparison-top"><div><h3>房号对照</h3><p>3 月入住报价，含已列固定月费</p></div><button data-nav="map">${icon('map')}通勤地图${icon('arrow-up-right')}</button></div><div class="table-scroll"><table><thead><tr><th>房源 / 房号</th><th>每月费用</th><th>3 月起租窗口</th><th>租期</th><th>早 / 晚（分）</th></tr></thead><tbody>${entries
    .map((h) => {
      const route = routeFor(h),
        samples = [...route.apple, ...route.google];
      return `<tr><th><button data-detail="${esc(h.id)}"><strong>${esc(h.name)}</strong><small>#${esc(h.number)} · ${h.beds} 室 ${h.baths} 卫</small></button></th><td class="cell-price">${priceText(h)}</td><td class="window-cell">${h.marchWindow ? h.marchWindow.join('–') + ' 日' : fmtDate(h.date)}<small>${h.quoteWindow ? '窗口挂牌价' : h.id === 'tenth' ? '12、31 日同价' : Number(h.date.slice(8, 10)) + ' 日示例价'}</small></td><td>${esc(h.leaseShort || '租期待核')}</td><td>${spanValue(bounds(samples, true))} / ${spanValue(bounds(samples, false))}</td></tr>`;
    })
    .join('')}</tbody></table></div></section>`;
}
function miniMap(list) {
  const detailBounds = { left: 271406, top: 411215, width: 240, height: 126 };
  const dots = [
    { xy: destination.coords, name: '目的地', work: true },
    ...list.map((h, i) => ({ xy: pinFor(h), name: h.name, num: i + 1 })),
  ];
  const markers = dots.map((p) => {
    const [x, y] = project(p.xy, detailBounds);
    return `<span aria-hidden="true" class="mini-dot ${p.work ? 'work' : ''}" style="left:${(x / detailBounds.width) * 100}%;top:${(y / detailBounds.height) * 100}%">${p.work ? icon('briefcase') : p.num}</span>`;
  });
  return `<aside class="commute-card" aria-label="两处房源的早晚通勤对照"><div class="mini-map"><img src="assets/music-row-map.webp" alt="Music Row、Edgehill 与 Berry Hill 周边街道图">${markers.join('')}<span class="mini-location">${icon('briefcase')}通勤目的地</span></div><div class="compare-body"><h3>早晚通勤对照</h3><p>1025 16th Ave S · Music Row</p><table><thead><tr><th>房源</th><th>早上去程</th><th>傍晚返程</th></tr></thead><tbody>${list
    .map((h, i) => {
      const r = routeFor(h),
        rows = [...r.apple, ...r.google];
      return `<tr><th><span class="key-num">${i + 1}</span>${esc(h.name)}</th><td>${spanValue(bounds(rows, true))} 分</td><td>${spanValue(bounds(rows, false))} 分</td></tr>`;
    })
    .join(
      ''
    )}</tbody></table></div><button class="compare-map-link" data-nav="map">${icon('map')}打开通勤地图${icon('arrow-right')}</button></aside>`;
}
function placeLabels(view) {
  const frame = view.frame,
    width = frame.clientWidth,
    height = frame.clientHeight;
  const occupied = [];
  const overlap = (a, b) =>
    Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) *
    Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  for (const anchor of view.world.querySelectorAll('.map-anchor')) {
    const button = anchor.querySelector('button'),
      bw = button.offsetWidth,
      bh = button.offsetHeight;
    const x = view.tx + anchor.offsetLeft,
      y = view.ty + anchor.offsetTop;
    const positions = [
      [-bw / 2, -bh - 7],
      [-bw / 2, 7],
      [9, -bh / 2],
      [-bw - 9, -bh / 2],
      [8, -bh - 14],
      [-bw - 8, bh / 2],
      [-bw / 2, -bh - 34],
      [-bw / 2, 34],
      [15, 25],
      [-bw - 14, -bh - 22],
    ];
    let best,
      lowest = Infinity;
    for (const [dx, dy] of positions) {
      const box = { l: x + dx - 3, t: y + dy - 3, r: x + dx + bw + 3, b: y + dy + bh + 3 };
      const hidden = (bw + 6) * (bh + 6) - overlap(box, { l: 2, t: 2, r: width - 2, b: height - 2 });
      const penalty = hidden * 3 + occupied.reduce((n, other) => n + overlap(box, other), 0);
      if (penalty < lowest) {
        best = { dx, dy, box };
        lowest = penalty;
      }
      if (penalty < 0.1) break;
    }
    occupied.push(best.box);
    button.style.left = best.dx + 'px';
    button.style.top = best.dy + 'px';
    const mx = Math.max(best.dx, Math.min(0, best.dx + bw)),
      my = Math.max(best.dy, Math.min(0, best.dy + bh));
    const leader = anchor.querySelector('.map-leader');
    leader.style.width = Math.hypot(mx, my) + 'px';
    leader.style.transform = 'rotate(' + Math.atan2(my, mx) + 'rad)';
  }
  // Geographic labels give way to interactive markers and to higher-priority place names.
  for (const label of view.world.querySelectorAll('.geo-label')) {
    label.hidden = false;
    const x = view.tx + label.offsetLeft,
      y = view.ty + label.offsetTop;
    const w = label.offsetWidth,
      h = label.offsetHeight;
    const candidates = [
      [0, 0],
      [0, -12],
      [0, 14],
      [-11, 0],
      [11, 0],
    ];
    let chosen = null;
    for (const [dx, dy] of candidates) {
      const box = {
        l: x + dx - w / 2 - 3,
        r: x + dx + w / 2 + 3,
        t: y + dy - h / 2 - 3,
        b: y + dy + h / 2 + 3,
      };
      if (
        box.l < 3 ||
        box.r > width - 4 ||
        box.t < 3 ||
        box.b > height - 4 ||
        occupied.some((other) => overlap(box, other) > 0)
      )
        continue;
      chosen = { box, dx, dy };
      break;
    }
    if (!chosen) {
      label.hidden = true;
      continue;
    }
    occupied.push(chosen.box);
    label.style.transform = 'translate(calc(-50% + ' + chosen.dx + 'px), calc(-50% + ' + chosen.dy + 'px))';
  }
}
function drawMap(list) {
  mapObserver?.disconnect();
  const known = list.filter((h) => pinFor(h));
  const withheld = list.length - known.length;
  if (mapSelected !== 'work' && !list.some((h) => h.id === mapSelected)) mapSelected = null;
  results.innerHTML = `<div class="map-layout"><div class="map-frame" id="map-frame" tabindex="0" role="region" aria-label="房源地图，可使用方向键平移，加减键缩放"><div class="map-world" id="map-world"><img src="assets/nashville-map.webp" alt="Nashville 街道底图" draggable="false"><img class="district-layer" src="assets/district-map.webp" alt="" draggable="false" style="left:${((271265 - mapSource.left) / mapSource.width) * 100}%;top:${((411065 - mapSource.top) / mapSource.height) * 100}%;width:${(480 / mapSource.width) * 100}%;height:${(360 / mapSource.height) * 100}%"></div><div class="map-controls"><button data-zoom="in" aria-label="放大地图">+</button><button data-zoom="out" aria-label="缩小地图">−</button><button data-zoom="fit" aria-label="显示所有房源">${icon('target')}</button></div><div class="map-credit">底图 <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.2025.html" target="_blank" rel="noopener noreferrer">U.S. Census Bureau · TIGER/Line</a></div><div id="map-popup"></div></div><div class="map-list">${list.map((h) => `<div class="map-list-row" data-map-row="${h.id}"><button ${pinFor(h) ? `data-locate="${h.id}"` : `data-detail="${h.id}"`} aria-label="${esc(h.name)} ${pinFor(h) ? '在地图定位' : '查看详情'}"><img src="assets/${esc(cardImage(h))}" alt=""><span><strong>${esc(h.name)}</strong><small>${priceText(h)} · ${driveSummary(h)}</small></span></button><button class="map-detail-link" data-detail="${h.id}">查看详情 ↗</button></div>`).join('')}</div></div>${withheld ? `<p class="map-missing">${withheld} 处仅公开街区的房源列在旁边，未放置地图标记。</p>` : ''}`;
  const frame = $('#map-frame'),
    world = $('#map-world'),
    points = [project(destination.coords), ...known.map((h) => project(pinFor(h)))];
  const labels = [
    { id: 'work', label: '目的地', xy: points[0] },
    ...known.map((h) => ({ id: h.id, label: priceText(h), xy: project(pinFor(h)), name: h.name })),
  ];
  world.insertAdjacentHTML(
    'beforeend',
    labels
      .map(
        (p) =>
          `<div class="map-anchor ${p.id === 'work' ? 'work' : ''}" style="left:${(p.xy[0] / mapSource.width) * 100}%;top:${(p.xy[1] / mapSource.height) * 100}%"><i class="map-leader"></i><i class="geo-dot"></i><button class="map-mark ${p.id === 'work' ? 'work' : ''}" data-marker="${p.id}" title="${esc(p.name || destination.name)}" aria-label="${esc(p.name || destination.name)}">${p.id === 'work' ? icon('briefcase') : ''}${p.label}</button></div>`
      )
      .join('')
  );
  for (const [name, lon, lat] of window.NASH_MAP_LABELS || []) {
    const [x, y] = project([lat, lon]);
    const label = document.createElement('span');
    label.className = 'geo-label';
    label.textContent = name;
    label.setAttribute('aria-hidden', 'true');
    label.style.left = (x / mapSource.width) * 100 + '%';
    label.style.top = (y / mapSource.height) * 100 + '%';
    world.append(label);
  }
  const view = { frame, world, list, points, z: 1, tx: 0, ty: 0 };
  mapView = view;
  function fit() {
    const w = frame.clientWidth,
      h = frame.clientHeight;
    if (!w || !h) return;
    const x = points.map((v) => v[0]),
      y = points.map((v) => v[1]),
      mx = (Math.min(...x) + Math.max(...x)) / 2,
      my = (Math.min(...y) + Math.max(...y)) / 2;
    view.z = Math.max(
      w / mapSource.width,
      h / mapSource.height,
      Math.min(
        4.2,
        (w - 105) / Math.max(100, Math.max(...x) - Math.min(...x)),
        (h - 100) / Math.max(75, Math.max(...y) - Math.min(...y))
      )
    );
    view.tx = w / 2 - mx * view.z;
    view.ty = h / 2 - my * view.z;
    paintMap();
  }
  view.fit = fit;
  mapObserver = new ResizeObserver(fit);
  mapObserver.observe(frame);
  fit();
  if (mapSelected) selectMap(mapSelected, false);
  let drag = null;
  frame.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button,a') || e.button !== 0) return;
    drag = [e.clientX, e.clientY, view.tx, view.ty];
    frame.setPointerCapture(e.pointerId);
  });
  frame.addEventListener('pointermove', (e) => {
    if (!drag) return;
    view.tx = drag[2] + e.clientX - drag[0];
    view.ty = drag[3] + e.clientY - drag[1];
    paintMap();
  });
  frame.addEventListener('pointerup', () => (drag = null));
  frame.addEventListener('pointercancel', () => (drag = null));
  frame.addEventListener('keydown', (e) => {
    const deltas = { ArrowLeft: [35, 0], ArrowRight: [-35, 0], ArrowUp: [0, 35], ArrowDown: [0, -35] };
    if (deltas[e.key]) {
      e.preventDefault();
      view.tx += deltas[e.key][0];
      view.ty += deltas[e.key][1];
      paintMap();
    } else if (['+', '=', '-'].includes(e.key)) {
      e.preventDefault();
      zoom(e.key === '-' ? 'out' : 'in');
    }
  });
}
function paintMap() {
  const v = mapView;
  if (!v) return;
  const w = v.frame.clientWidth,
    h = v.frame.clientHeight,
    W = mapSource.width * v.z,
    H = mapSource.height * v.z;
  v.tx = W > w ? Math.min(0, Math.max(w - W, v.tx)) : (w - W) / 2;
  v.ty = H > h ? Math.min(0, Math.max(h - H, v.ty)) : (h - H) / 2;
  Object.assign(v.world.style, { width: W + 'px', height: H + 'px', left: v.tx + 'px', top: v.ty + 'px' });
  v.world.querySelector('.district-layer').style.opacity = v.z > 1.7 ? '1' : '0';
  placeLabels(v);
}
function zoom(op) {
  const v = mapView;
  if (!v) return;
  if (op === 'fit') {
    v.fit();
    return;
  }
  const cx = v.frame.clientWidth / 2,
    cy = v.frame.clientHeight / 2,
    old = v.z;
  v.z = Math.max(
    v.frame.clientWidth / mapSource.width,
    v.frame.clientHeight / mapSource.height,
    Math.min(7, v.z * (op === 'in' ? 1.4 : 1 / 1.4))
  );
  v.tx = cx - ((cx - v.tx) / old) * v.z;
  v.ty = cy - ((cy - v.ty) / old) * v.z;
  paintMap();
}
function selectMap(id, center) {
  const v = mapView;
  if (!v) return;
  mapSelected = id;
  v.frame
    .querySelectorAll('[data-marker]')
    .forEach((b) => b.classList.toggle('selected', b.dataset.marker === id));
  document
    .querySelectorAll('[data-map-row]')
    .forEach((row) => row.classList.toggle('selected', row.dataset.mapRow === id));
  const h = homes.find((x) => x.id === id);
  const pt = project(h ? pinFor(h) : destination.coords);
  if (center) {
    v.tx = v.frame.clientWidth / 2 - pt[0] * v.z;
    v.ty = v.frame.clientHeight / 2 - pt[1] * v.z;
    paintMap();
  }
  $('#map-popup').innerHTML =
    `<div class="map-popup"><strong>${esc(h ? h.name : '通勤目的地')}</strong>${esc(h ? driveSummary(h) : destination.name)}${h ? `<button data-detail="${h.id}" data-open-tab="commute">查看通勤记录 ↗</button>` : ''}</div>`;
}
function handleHash() {
  const nav = location.hash.slice(1);
  if (nav.startsWith('unit-')) {
    const home = homes.find((h) => h.id === nav.slice(5));
    if (home) showHome(home);
    return;
  }
  if (nav === 'browse' || nav === 'saved' || nav === 'map') navigate(nav);
}
function changeNav(nav) {
  navigate(nav);
  try {
    history.replaceState(null, '', '#' + nav);
  } catch {}
  window.scrollTo({ top: 0, behavior: 'instant' });
}
document.addEventListener('click', (e) => {
  const target = e.target.closest('button,a');
  if (!e.target.closest('.popover,[data-filter]')) closeFilter();
  if (!target) return;
  const d = target.dataset;
  if (d.filter) {
    filterMenu(target);
    return;
  }
  if (d.option) {
    state[d.option] = ['beds', 'baths', 'minutes'].includes(d.option) ? Number(d.value) : d.value;
    closeFilter(true);
    render();
    return;
  }
  if (d.scope) {
    state.scope = d.scope;
    mapSelected = null;
    render();
    document.querySelector(`[data-scope="${d.scope}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (d.nav) {
    e.preventDefault();
    changeNav(d.nav);
    return;
  }
  if (target.classList.contains('brand') && target.getAttribute('href') === '#browse') {
    e.preventDefault();
    changeNav('browse');
    return;
  }
  if (d.detail) {
    const h = homes.find((h) => h.id === d.detail);
    if (h) showHome(h, d.openTab || 'overview');
    return;
  }
  if (d.save) {
    toggleSave(d.save);
    return;
  }
  if (d.detailTab) {
    detailTab = d.detailTab;
    renderDetail();
    modal.scrollTop = 0;
    modal.querySelector(`[data-detail-tab="${detailTab}"]`).focus({ preventScroll: true });
    return;
  }
  if (d.close !== undefined) {
    modal.close();
    return;
  }
  if (d.guide !== undefined) {
    showGuide();
    return;
  }
  if (d.reset !== undefined) {
    reset();
    return;
  }
  if (d.remove) {
    if (d.remove === 'budget') {
      state.min = defaults.min;
      state.max = defaults.max;
    } else state[d.remove] = defaults[d.remove];
    render();
    return;
  }
  if (d.marker || d.locate) {
    selectMap(d.marker || d.locate, !!d.locate);
    return;
  }
  if (d.zoom) zoom(d.zoom);
});
document.addEventListener('change', (e) => {
  if (e.target.dataset.check) {
    state[e.target.dataset.check] = e.target.checked;
    render();
  }
});
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'budget-form') return;
  e.preventDefault();
  const min = Number(e.target.elements.min.value),
    max = Number(e.target.elements.max.value);
  if (min > max) {
    e.target.querySelector('.form-error').textContent = '最高金额应大于或等于最低金额。';
    return;
  }
  state.min = min;
  state.max = max;
  closeFilter(true);
  render();
});
$('#search').addEventListener('input', (e) => {
  state.search = e.target.value;
  render();
});
$('#sort').addEventListener('change', (e) => {
  state.sort = e.target.value;
  render();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.open) closeFilter(true);
});
modal.addEventListener('click', (e) => {
  if (e.target === modal && e.detail > 0) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  }
});
modal.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  const last = activeDetail;
  activeDetail = null;
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  else if (last) document.querySelector(`[data-detail="${last.id}"]`)?.focus({ preventScroll: true });
});
window.addEventListener('hashchange', handleHash);
window.addEventListener('storage', (e) => {
  if (e.key === 'nashnest-favorites-v1') {
    saved = new Set(savedIds());
    render();
    if (modal.open && activeDetail) renderDetail();
  }
});
handleHash();
render();
