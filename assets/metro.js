'use strict';
(() => {
  const data = window.NASH_METRO;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const DOWNTOWN = '501 Broadway, Nashville, TN 37203';
  const fmt = new Intl.NumberFormat('en-US');
  const usd = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const e = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const url = (value) => (/^https?:\/\//i.test(value || '') ? e(value) : '');
  const link = (value, label, cls = 'link') =>
    url(value)
      ? `<a class="${cls}" href="${url(value)}" target="_blank" rel="noopener noreferrer">${e(label)} ↗</a>`
      : '';
  const glyph = {
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 3v4m9-4v4M3 10h18m-13 4h3"/>',
    target:
      '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
    external: '<path d="M7 17 18 6M9 6h9v9"/>',
    heart:
      '<path d="M20.7 5.7a5.3 5.3 0 0 0-7.5 0L12 6.9l-1.2-1.2a5.3 5.3 0 0 0-7.5 7.5L12 22l8.7-8.8a5.3 5.3 0 0 0 0-7.5Z"/>',
    sliders:
      '<path d="M3 6h6m4 0h8M3 12h10m4 0h4M3 18h3m4 0h11"/><circle cx="11" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
    close: '<path d="m5.5 5.5 13 13m0-13-13 13"/>',
    book: '<path d="M12 6C8 3 5 3.5 2 5v14c3-1.6 6-1.8 10 1 4-2.8 7-2.6 10-1V5c-3-1.5-6-2-10 1Zm0 0v14"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
    sort: '<path d="M7 3v17m-4-4 4 4 4-4M14 5h7m-7 5h5m-5 5h3"/>',
    car: '<path d="m3 13 2.3-6A2 2 0 0 1 7 5.6h10a2 2 0 0 1 1.7 1.4l2.3 6v5H3zM3 12h18M6 18v2m12-2v2"/><circle cx="7" cy="15" r=".8"/><circle cx="17" cy="15" r=".8"/>',
    home: '<path d="m2 11 10-8.5L22 11M5 10v11h5v-6h4v6h5V10"/>',
    building: '<path d="M3 21h18M6 21V3h12v18M9 7h1m4 0h1m-6 4h1m4 0h1m-6 4h1m4 0h1m-4 6v-3h3v3"/>',
    town: '<path d="m1.3 11 7-6 6.5 6M4 9v11h8v-8m0-5 4-4 7 7m-2-1v11h-6"/>',
    map: '<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2Zm6-2v15m8-12v15"/>',
    entries:
      '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 5V3m8 2V3M7 10h10M7 14h6m-6 3h8"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  };
  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${glyph[name] || glyph.home}</svg>`;
  }
  $$('[data-ico]').forEach((n) => (n.outerHTML = icon(n.dataset.ico)));
  const items = data.rows.map((a) =>
    Object.fromEntries(
      data.fields.map((k, i) => [k, a[i] == null ? null : i < data.stringCount ? data.strings[a[i]] : a[i]]),
    ),
  );
  data.rows = null;
  const byId = new Map(items.map((r) => [r.id, r]));
  const typeNames = {
    house: '独栋住宅',
    townhome: '联排住宅',
    duplex: '双拼住宅',
    condo: '公寓单元',
    apartment: '公寓',
    building: '多户社区',
    other: '房型待核',
  };
  const typeIcon = (t) => (t === 'house' ? 'home' : t === 'duplex' || t === 'townhome' ? 'town' : 'building');
  const defaults = {
    view: 'browse',
    q: '',
    city: '',
    type: '',
    lo: '',
    hi: '',
    beds: '',
    baths: '',
    limit: '50',
    strict: false,
    march: false,
    rated: false,
    special: false,
    term: '',
    threefree: false,
    sort: 'near',
    near: '',
    page: 1,
  };
  const state = { ...defaults };
  const params = new URLSearchParams(location.search);
  for (const k in defaults)
    if (params.has(k)) {
      const v = params.get(k);
      state[k] =
        typeof defaults[k] === 'boolean'
          ? v === '1'
          : k === 'page'
            ? Math.max(1, Number.parseInt(v) || 1)
            : v;
    }
  if (!['browse', 'areas', 'saved'].includes(state.view)) state.view = 'browse';
  if (location.hash === '#regions') state.view = 'areas';
  if (location.hash === '#saved') state.view = 'saved';
  const isKnownTotal = (r) => /已含|含已知|含必收|合计|加上物业公布|含当时已知/.test(r.priceBasis || '');
  const money = (n) => (n == null ? '价格待核' : usd.format(n));
  const num = (n) => fmt.format(n);
  const stats = {
    places: new Set(items.map((r) => r.placeKey)).size,
    cities: new Set(items.map((r) => r.city)).size,
    dated: new Set(items.filter((r) => r.march).map((r) => r.placeKey)).size,
  };
  const price = (r) =>
    r.priceMin == null
      ? '价格待核'
      : money(r.priceMin) + (r.priceMax != null ? '–' + money(r.priceMax) : r.priceFrom ? ' 起' : '');
  const room = (r) =>
    [
      r.bedsMin == null
        ? '卧室待核'
        : r.bedsMin === 0
          ? '开间'
          : String(r.bedsMin) + (r.bedsMax == null ? '' : '–' + r.bedsMax) + ' 卧',
      r.bathsMin == null
        ? '卫数待核'
        : String(r.bathsMin) + (r.bathsMax == null ? '' : '–' + r.bathsMax) + ' 卫',
    ].join(' · ');
  const distance = (r) =>
    r.miles == null ? '门牌定位待核' : num(Math.round(r.miles * 10) / 10) + ' mi 直线';
  const exact = (r) => (r.route == null ? null : data.routes[r.route]);
  const nearArea = (r) => (r.near == null ? null : data.areas[r.near]);
  const peakMax = (r) => (r ? Math.max(r.amMax ?? -1, r.pmMax ?? -1) : -1);
  const full = (r) => r && r.fullDays > 0 && r.amCount >= 3 && r.pmCount >= 3;
  const bounds = (lo, hi) => (lo == null ? '待核' : String(lo) + (hi == null || hi === lo ? '' : '–' + hi));
  function isBudgetPreset() {
    return +state.lo === 1500 && +state.hi === 2300 && state.beds === '2-3' && state.baths === '1-2';
  }
  let groupMap = new Map(),
    pages = 1,
    selectedArea = 0,
    previousFocus = null,
    dialogItem = null,
    dialogGroup = null,
    areaSearch = '',
    areaLimit = '',
    mapZoom = 1,
    mapCenter = null,
    toastTimer = null;
  const storeKey = 'nashnest-metro-favorites-v1',
    legacyStore = 'nashnest-favorites-v1';
  function stored(key) {
    try {
      const a = JSON.parse(localStorage.getItem(key) || '[]');
      return new Set(Array.isArray(a) ? a : []);
    } catch {
      return new Set();
    }
  }
  let saved = stored(storeKey),
    oldSaved = stored(legacyStore);
  function isSaved(r) {
    return saved.has(r.id) || Boolean(r.legacy && oldSaved.has(r.legacy));
  }
  function saveStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify([...val]));
      return true;
    } catch {
      return false;
    }
  }
  function say(t) {
    $('#toast').textContent = t;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ($('#toast').textContent = ''), 2200);
  }
  function toggleSave(r) {
    const was = isSaved(r);
    if (was) saved.delete(r.id);
    else saved.add(r.id);
    if (r.legacy) {
      if (was) oldSaved.delete(r.legacy);
      else oldSaved.add(r.legacy);
      saveStorage(legacyStore, oldSaved);
    }
    const kept = saveStorage(storeKey, saved);
    say(!kept ? '已在本页更新，浏览器未允许持久保存' : was ? '已移出收藏' : '已收藏这条记录');
    render();
    if (dialogItem) showDetail(dialogItem, dialogGroup, false);
  }
  function writeUrl(detailId = dialogItem?.id) {
    const u = new URL(location.href);
    const search = new URLSearchParams();
    for (const [k, v] of Object.entries(state))
      if (v !== defaults[k] && v !== '' && v != null) search.set(k, typeof v === 'boolean' ? Number(v) : v);
    if (detailId) search.set('listing', detailId);
    u.search = search.toString();
    u.hash = '';
    try {
      history.replaceState(null, '', u);
    } catch {}
  }
  function metrics() {
    const m = [
      ['home', stats.places, '收录地址或房源地点'],
      ['map', stats.cities, '覆盖城市与城镇'],
      [
        'car',
        data.routes.filter((r) => r.amCount && r.pmCount && r.pointKind !== 'communityEntrance').length,
        '有双向预测的门牌',
      ],
      ['calendar', stats.dated, '有 3 月档期的地点'],
    ];
    $('#metrics').innerHTML = m
      .map(
        ([i, n, s]) =>
          `<div class="metric"><span class="metric-icon">${icon(i)}</span><div><strong>${num(n)}</strong><small>${s}</small></div></div>`,
      )
      .join('');
  }
  const cities = [...new Set(items.map((r) => r.city))].sort((a, b) =>
    a === 'Nashville' ? -1 : b === 'Nashville' ? 1 : a.localeCompare(b),
  );
  $('#city').insertAdjacentHTML(
    'beforeend',
    cities.map((c) => `<option value="${e(c)}">${e(c)}</option>`).join(''),
  );
  function syncControls() {
    for (const field of $('#filters').elements) {
      if (!(field.name in defaults)) continue;
      if (field.type === 'checkbox') field.checked = state[field.name];
      else field.value = state[field.name];
    }
    $('#search').value = state.q;
    $('#sort').value = state.sort;
    $('[data-act="preset"]').setAttribute('aria-pressed', String(isBudgetPreset()));
    $('[data-act="strict"]').setAttribute('aria-pressed', String(state.strict));
    $('[data-act="march"]').setAttribute('aria-pressed', String(state.march));
    $('#strict-label').textContent = state.limit === '0' ? '门牌已核时' : `门牌 ≤${state.limit} 分钟`;
    $('#bookmark-count').textContent = items.reduce((n, r) => n + Number(isSaved(r)), 0);
    $$('[data-nav]').forEach((el) => {
      el.classList.toggle('current', el.dataset.nav === state.view);
      if (el.dataset.nav === state.view) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
  }
  function filterRange(v, lo, hi) {
    if (!v) return true;
    if (lo == null) return false;
    const [low, high] = v.endsWith('+')
      ? [parseFloat(v), Infinity]
      : v.includes('-')
        ? v.split('-').map(Number)
        : [Number(v), Number(v)];
    return lo <= high && (hi ?? lo) >= low;
  }
  function leaseIncludes(r, term) {
    if (!term) return true;
    const text = r.lease || '';
    const wanted = Number(term);
    for (const match of text.matchAll(/(?:(\d{1,2})\s*([-–—~至到]|or|或)\s*)?(\d{1,2})\s*个\s*月/gi)) {
      const first = match[1] ? Number(match[1]) : Number(match[3]);
      const last = Number(match[3]);
      if (match[2] === '或' || match[2]?.toLowerCase() === 'or') {
        if (wanted === first || wanted === last) return true;
      } else if (wanted >= first && wanted <= last) return true;
    }
    return false;
  }
  function advertisesThreeMonths(r) {
    return /(?:最高|最多|长达|可享)\s*[3三]\s*个?月\s*(?:免租|免费)|(?:免租|免房租)\s*(?:最高\s*)?[3三]\s*个?月/.test(
      r.offer || '',
    );
  }
  function searchable(r) {
    return (r.search ??= (
      r.name +
      ' ' +
      r.address +
      ' ' +
      r.city +
      ' ' +
      (r.area || '') +
      ' ' +
      (r.unit || '') +
      ' ' +
      (r.plan || '') +
      ' ' +
      (r.sourceName || '')
    )
      .normalize('NFKC')
      .toLowerCase());
  }
  function applies(r, tokens) {
    if (state.view === 'saved' && !isSaved(r)) return false;
    if ((state.city && r.city !== state.city) || (state.near !== '' && String(r.near) !== state.near))
      return false;
    if (
      state.type &&
      (state.type === 'apt' ? !['building', 'apartment'].includes(r.type) : r.type !== state.type)
    )
      return false;
    if ((state.march && !r.march) || (state.rated && !r.googleRating) || (state.special && !r.special))
      return false;
    if (!leaseIncludes(r, state.term) || (state.threefree && !advertisesThreeMonths(r))) return false;
    if (!filterRange(state.beds, r.bedsMin, r.bedsMax) || !filterRange(state.baths, r.bathsMin, r.bathsMax))
      return false;
    if ((state.lo !== '' || state.hi !== '') && r.priceMin == null) return false;
    if (
      (state.lo !== '' && (r.priceMax ?? r.priceMin) < Number(state.lo)) ||
      (state.hi !== '' && r.priceMin > Number(state.hi))
    )
      return false;
    const route = exact(r);
    if (state.strict && (!full(route) || route.pointKind === 'communityEntrance')) return false;
    if (+state.limit > 0 && route && route.pointKind !== 'communityEntrance' && peakMax(route) > +state.limit)
      return false;
    return tokens.every((t) => searchable(r).includes(t));
  }
  function valueSort(a, b, field, rev = false) {
    const x = a[field],
      y = b[field];
    if (x == null) return y == null ? 0 : 1;
    if (y == null) return -1;
    return rev ? y - x : x - y;
  }
  function ranked(a, b) {
    if (state.sort === 'cheap' || state.sort === 'expensive')
      return valueSort(a, b, 'priceMin', state.sort === 'expensive');
    if (state.sort === 'drive' || state.sort === 'drive-long') {
      const x = exact(a),
        y = exact(b);
      if (!full(x)) return full(y) ? 1 : 0;
      if (!full(y)) return -1;
      return state.sort === 'drive-long' ? peakMax(y) - peakMax(x) : peakMax(x) - peakMax(y);
    }
    if (state.sort === 'march' && Boolean(a.march) !== Boolean(b.march))
      return Number(Boolean(b.march)) - Number(Boolean(a.march));
    return valueSort(a, b, 'miles', state.sort === 'far');
  }
  function prioritise(a, b) {
    if (state.sort === 'cheap' || state.sort === 'expensive') {
      const delta = ranked(a, b);
      if (delta) return delta;
    }
    return (
      Number(Boolean(b.march)) - Number(Boolean(a.march)) ||
      Number(Boolean(b.legacy)) - Number(Boolean(a.legacy)) ||
      Number(a.level === 'plan') - Number(b.level === 'plan') ||
      valueSort(a, b, 'priceMin') ||
      a.name.localeCompare(b.name)
    );
  }
  function filtered() {
    const tokens = state.q.trim().normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
    const groups = new Map();
    for (const r of items) {
      if (!applies(r, tokens)) continue;
      if (!groups.has(r.placeKey)) groups.set(r.placeKey, []);
      groups.get(r.placeKey).push(r);
    }
    const arr = Array.from(groups, ([key, members]) => {
      members.sort(prioritise);
      return { key, members, lead: members[0] };
    });
    arr.sort(
      (a, b) =>
        ranked(a.lead, b.lead) || a.lead.name.localeCompare(b.lead.name) || a.key.localeCompare(b.key),
    );
    groupMap = new Map(arr.map((g) => [g.lead.id, g]));
    return arr;
  }
  function rentCard(g) {
    const r = g.lead,
      rt = exact(r),
      hasBoth = rt?.amCount && rt?.pmCount,
      focus = nearArea(r);
    const drive = hasBoth
      ? `早 ${bounds(rt.amMin, rt.amMax)} · 晚 ${bounds(rt.pmMin, rt.pmMax)} 分`
      : rt
        ? '门牌样本不全'
        : '此地址车程待核';
    const support = rt
      ? `${rt.pointKind === 'communityEntrance' ? '社区入口' : '此地址'} · ${rt.sampleCount} 个出发时刻`
      : focus
        ? '可查附近参考点'
        : '可在地图查路线';
    const budgetNote =
      r.priceMin == null
        ? '请查看来源'
        : isKnownTotal(r)
          ? '含已知固定月费'
          : r.priceBasis?.includes('基础') || r.priceBasis?.includes('基本')
            ? '基础月租，费用另核'
            : '挂牌月租，费用见详情';
    return `<article class="rental"><div class="name-cell"><div class="type-mini">${icon(typeIcon(r.type))}${e(typeNames[r.type] || '住宅')}${r.unit ? `<span class="unit" title="${e(r.unit)}">${e(r.unit)}</span>` : ''}${r.march ? '<span class="march-chip">3 月有档期</span>' : ''}</div>
 <h3><button data-listing="${r.id}">${e(r.name)} <span class="open-arrow" aria-hidden="true">↗</span></button></h3><div class="listing-sub"><span>${e(r.city)}</span><span>${e(room(r))}</span></div><div class="row-location">${e(distance(r))}${g.members.length > 1 ? ` · <button class="quote-link" data-listing="${r.id}">${num(g.members.length)} 条记录</button>` : ''}</div></div>
 <div class="price-cell"><div class="money">${e(price(r))}</div><span class="price-caption">${budgetNote}</span></div><div class="drive-cell"><div class="drive-main ${hasBoth ? '' : 'pending'}">${e(drive)}</div><span class="drive-caption">${e(support)}</span></div>
 <button class="fav" data-fave="${r.id}" aria-label="${isSaved(r) ? '取消收藏' : '收藏'} ${e(r.name)} ${e(r.unit || '')}" aria-pressed="${isSaved(r)}">${icon('heart')}</button></article>`;
  }
  function drawListings() {
    const groups = filtered(),
      quotes = groups.reduce((sum, g) => sum + g.members.length, 0),
      size = 24;
    pages = Math.max(1, Math.ceil(groups.length / size));
    state.page = Math.min(pages, Math.max(1, state.page));
    $('#view-title').textContent = state.view === 'saved' ? '我的收藏' : '浏览房源';
    $('#count-line').textContent =
      `${num(groups.length)} 处地点 · ${num(quotes)} 条记录${state.strict ? ' · 门牌六时刻已核' : ' · 含车程待核候选'}`;
    const selected = state.near === '' ? null : data.areas[Number(state.near)];
    const chip = selected
      ? `<div class="note-box">附近区域参考点 · ${e(selected.area)} <button class="textbtn" data-act="clear-area">清除区域</button></div>`
      : '';
    if (!groups.length) {
      $('#results').innerHTML =
        chip +
        `<div class="empty"><h3>${state.view === 'saved' ? '没有符合当前条件的收藏' : '没有符合这些条件的收录'}</h3><p>${state.view === 'saved' ? '可调整筛选，或在房源旁点击爱心保存具体报价。' : '可放宽预算、卧卫或通勤核查条件。'}</p><button class="secondary" data-act="reset">清除筛选</button></div>`;
      $('#pager').innerHTML = '';
      return;
    }
    const start = (state.page - 1) * size;
    $('#results').innerHTML =
      chip +
      `<div class="table"><div class="table-head" aria-hidden="true"><span>房源及户型</span><span>每月报价</span><span>Downtown 高峰车程</span><span></span></div>${groups
        .slice(start, start + size)
        .map(rentCard)
        .join('')}</div>`;
    $('#pager').innerHTML =
      `<div class="pagebar"><span>第 ${num(start + 1)}–${num(Math.min(start + size, groups.length))} 处，共 ${num(groups.length)} 处</span><span><button data-page="-1" ${state.page <= 1 ? 'disabled' : ''}>上一页</button><button data-page="1" ${state.page >= pages ? 'disabled' : ''}>下一页</button></span></div>`;
  }
  function maps(r, back = false) {
    const ad = /^\d+\s/.test(r.address || '') || /\bTN\s+\d{5}/.test(r.address || '') ? r.address : null;
    if (!ad) return '';
    const q = new URLSearchParams({
      api: '1',
      origin: back ? DOWNTOWN : ad,
      destination: back ? ad : DOWNTOWN,
      travelmode: 'driving',
    });
    return 'https://www.google.com/maps/dir/?' + q;
  }
  function google(r) {
    if (r.googleUrl) return r.googleUrl;
    if (!r.address || !/\bTN\b/.test(r.address)) return '';
    return (
      'https://www.google.com/maps/search/?' +
      new URLSearchParams({ api: '1', query: r.name + ' ' + r.address })
    );
  }
  function sampleTable(rt) {
    if (!rt?.samples?.length) return '';
    const slots = ['08:00', '08:30', '09:00', '17:00', '17:30', '18:00'];
    const days = [...new Set(rt.samples.map((s) => s[0]))].sort();
    return `<details><summary>查看 ${rt.sampleCount} 个预测时刻</summary><div style="overflow:auto"><table class="samples"><thead><tr><th>当地日期</th>${slots.map((t) => `<th>${t}</th>`).join('')}</tr></thead><tbody>${days
      .map(
        (day) =>
          `<tr><th>${e(day)}</th>${slots
            .map((t) => {
              const s = rt.samples.find((v) => v[0] === day && v[1] === t);
              return `<td>${s ? s[2] + ' 分' : '待核'}</td>`;
            })
            .join('')}</tr>`,
      )
      .join('')}</tbody></table></div></details>`;
  }
  function summarizeRoute(rt) {
    return `<div class="route-badges"><span>早上去程 <b>${bounds(rt.amMin, rt.amMax)} 分</b></span><span>傍晚回程 <b>${bounds(rt.pmMin, rt.pmMax)} 分</b></span></div>`;
  }
  function displayDate(a) {
    if (!a) return '';
    if (/^now$/i.test(a)) return '来源标示可立即入住';
    return String(a);
  }
  const modal = $('#detail');
  function launch(html, moveFocus) {
    const already = modal.open;
    if (!already) previousFocus = document.activeElement;
    $('#dialog-body').innerHTML = html;
    if (!already) {
      modal.showModal();
      document.body.classList.add('dialog-open');
    }
    if (!already || moveFocus) {
      modal.scrollTop = 0;
      $('[data-act="close"]', modal)?.focus({ preventScroll: true });
    }
  }
  function closeBtn() {
    return `<button type="button" class="icon-btn" data-act="close" aria-label="关闭详情">${icon('close')}</button>`;
  }
  function showDetail(r, group, focus = true) {
    dialogItem = r;
    dialogGroup = group || { members: [r] };
    writeUrl(r.id);
    const rt = exact(r),
      ar = nearArea(r);
    const choices = dialogGroup.members;
    const select =
      choices.length <= 1
        ? ''
        : `<label class="pick">此地点符合当前筛选的 ${num(choices.length)} 条记录<select id="pick-quote" aria-label="选择该地点的房号或户型">${choices.map((x) => `<option value="${x.id}" ${x.id === r.id ? 'selected' : ''}>${e([x.unit || x.plan || '挂牌', room(x), price(x), x.sourceName, x.march ? '3 月有档期' : ''].filter(Boolean).join(' · '))}</option>`).join('')}</select></label>`;
    const timeline = r.march
      ? `<b>来源明确列出 2027 年 3 月档期。</b> ${e(displayDate(r.availability) || r.date || '')}`
      : `3 月房号和价格待确认。${r.availability ? '来源所列入住信息为 ' + e(displayDate(r.availability)) + '。' : ''}`;
    const current = rt
      ? `<p>${rt.pointKind === 'communityEntrance' ? '社区公开入口' : '房源街道地址'} → Downtown 501 Broadway。当地时间上午 8–9 点出发，下午 5–6 点从 Downtown 返回。${full(rt) ? '已有完整的工作日六时刻预测。' : '目前仅有部分时刻的预测。'}</p>${summarizeRoute(rt)}${sampleTable(rt)}${link(rt.sourceUrl, 'Apple 地图去程')}${link(rt.returnUrl, 'Apple 地图返程')}`
      : '<p>这个门牌的早晚高峰尚待核实。</p>';
    const ref = ar
      ? `<details><summary>附近参考点 · ${e(ar.area)}（距房源标点 ${num(r.nearMi)} mi）</summary><p>${e(ar.name)}，${e(ar.address)}。以下预测适用于这个公共地点。</p>${summarizeRoute(ar)}${sampleTable(ar)}${link(ar.sourceUrl, '参考点路线')}</details>`
      : '';
    const rating = r.googleRating
      ? `<b>${Number(r.googleRating).toFixed(1)} / 5${r.googleCount != null ? ' · ' + num(r.googleCount) + ' 条' : ''}${r.historic ? ' · 历史快照' : ''}</b>。${e(r.reviewNote || '')}`
      : e(r.reviewNote || '尚无此地址可核对的 Google 星级与评论数。');
    const basis = r.priceBasis || '费用口径待核';
    const dateSection = r.legacy
      ? `<a class="secondary" href="music-row.html#unit-${e(r.legacy)}">房号原始核查与 Music Row 通勤 ↗</a>`
      : '';
    launch(
      `<div class="dialog-head"><div><div class="type-mini">${icon(typeIcon(r.type))}${e(typeNames[r.type])} · ${e(r.city)}</div><h2 id="dialog-title">${e(r.name)}</h2><p>${e(r.address || '门牌待公开')}</p></div>${closeBtn()}</div><div class="dialog-content">${r.addressNote ? `<p class="note-box">${e(r.addressNote)} ${link(r.addressSource, '核对地址')}</p>` : ''}${select}<div class="detail-facts"><div><small>${isKnownTotal(r) ? '含已知固定费 / 月' : r.priceMin == null ? '月价待核' : '挂牌租金 / 月'}</small><strong>${e(price(r))}</strong></div><div><small>户型</small><strong>${e(room(r))}</strong></div><div><small>距 Downtown</small><strong>${e(distance(r))}</strong></div></div>
 <div class="actions">${link(r.source, '查看原始挂牌', 'primary')}<button class="secondary" data-fave="${r.id}" aria-pressed="${isSaved(r)}">${icon('heart')}${isSaved(r) ? '已收藏这条记录' : '收藏这条记录'}</button></div>
 <section class="detail-section"><h3>租金、房号与租约</h3><p>${e([r.plan, r.unit, r.sqft ? num(r.sqft) + ' 平方英尺' : ''].filter(Boolean).join(' · '))}</p><p>${e(basis)}。${e(r.fees || '')}</p><p><b>租期</b>　${e(r.lease || '来源尚未披露具体月数。')}</p>${r.income ? `<p><b>资格条件</b>　${e(r.income)}</p>` : ''}</section>
 <section class="detail-section"><h3>2027 年 3 月入住与优惠</h3><p>${timeline}</p><p><b>搬入优惠</b>　${e(r.offer || '尚无可核对的优惠条款。')}${r.special ? ' 3 月该房号能否享受，以书面报价为准。' : ''}</p></section>
 <section class="detail-section"><h3>Downtown 早晚驾车</h3>${current}${ref}<div>${link(maps(r), 'Google 地图去程')}${link(maps(r, true), 'Google 地图返程')}</div></section>
 <section class="detail-section"><h3>Google 评价</h3><p>${rating}</p>${link(google(r), 'Google 地点与最新评论')}${r.reviewSource && r.reviewSource !== google(r) ? link(r.reviewSource, '评分出处') : ''}</section>
 <section class="detail-section"><h3>挂牌来源</h3><p>${e(r.sourceName)} · 2026 年 12 月 4 日核查。档期、价格和优惠会随房号和签约时间变化。</p>${dateSection}</section></div>`,
      focus,
    );
  }

  function chooseRegion(i) {
    selectedArea = i;
    areaSearch = '';
    if (mapZoom > 1) mapCenter = data.areas[i];
    render();
    $('#region-choice')?.focus({ preventScroll: true });
  }
  function basePosition(a) {
    const [w, s, east, n] = data.bounds;
    return [(100 * (a.lon - w)) / (east - w), (100 * (n - a.lat)) / (n - s)];
  }
  function mapCanvas() {
    const labels = new Set([
      'Franklin',
      'Spring Hill',
      'Murfreesboro',
      'Gallatin',
      'Springfield',
      'Clarksville',
      'Columbia',
      'Dickson',
      'White House',
      'Portland',
      'Fairview',
      'Ashland City',
      'Mount Juliet',
      'Hendersonville',
      'Kingston Springs',
      'Smyrna',
    ]);
    const target = data.forecast.destination,
      [cx, cy] = mapZoom === 1 ? [50, 50] : basePosition(mapCenter || target);
    const translate = (a) => {
      const [x, y] = basePosition(a);
      return [(x - cx) * mapZoom + 50, (y - cy) * mapZoom + 50];
    };
    const [dx, dy] = translate(target),
      left = 50 - cx * mapZoom,
      top = 50 - cy * mapZoom;
    let grouped = 0;
    const pinMarkup = data.areas
      .map((a, i) => {
        const [x, y] = translate(a);
        if (x < 1 || x > 99 || y < 1 || y > 99) return '';
        const selected = i === selectedArea;
        const dist = Math.hypot(x - dx, y - dy);
        if (mapZoom === 1 && dist < 10) {
          grouped++;
          return '';
        }
        const align = x > 73 || a.area === 'Kingston Springs' ? 'west' : '';
        const label = (selected || labels.has(a.area) || mapZoom >= 3) && a.area !== 'Downtown' && dist > 2;
        return `<button class="map-pin ${align} ${selected ? 'active' : ''}" style="left:${x}%;top:${y}%" data-region="${i}" aria-label="${e(a.area)} 参考点" aria-pressed="${selected}" title="${e(a.area)}">${label ? `<span>${e(a.area)}</span>` : ''}</button>`;
      })
      .join('');
    const destVisible = dx >= 0 && dx <= 100 && dy >= 0 && dy <= 100;
    return `<div class="region-map" aria-label="Nashville 周边公共参考点地理位置"><img class="geo-base" src="assets/metro-map.webp" alt="" width="1132" height="1044" style="left:${left}%;top:${top}%;width:${100 * mapZoom}%;height:${100 * mapZoom}%">${pinMarkup}${destVisible ? `<span class="map-destination" style="left:${dx}%;top:${dy}%">${icon('pin')}<span>Downtown</span></span>` : ''}${grouped ? `<button class="map-group" style="left:${dx}%;top:${dy}%" data-map-scale="core" aria-label="放大查看市区 ${grouped} 个参考点">市区 · ${grouped} 处 ＋</button>` : ''}<div class="map-controls"><button data-map-scale="in" ${mapZoom >= 5 ? 'disabled' : ''} aria-label="放大区域地图">＋</button><button data-map-scale="out" ${mapZoom <= 1 ? 'disabled' : ''} aria-label="缩小区域地图">−</button><button data-map-scale="fit" aria-label="显示全区域">${icon('target')}</button></div><span class="map-key">道路与水域 · U.S. Census Bureau</span></div>`;
  }
  const markets = data.markets.filter((m) => m.url && m.pages > 0);
  function drawAreas() {
    $('#view-title').textContent = '区域与高峰车程';
    $('#count-line').textContent = `${data.areas.length} 个公共参考点 · 目的地为 Downtown 的 501 Broadway`;
    const q = areaSearch.trim().toLowerCase();
    const areaRows = data.areas
      .map((a, i) => [a, i])
      .filter(
        ([a]) =>
          (!q || [a.city, a.area, a.name, a.address].some((v) => String(v).toLowerCase().includes(q))) &&
          (!areaLimit || (full(a) && peakMax(a) <= Number(areaLimit))),
      )
      .sort(([a], [b]) => peakMax(a) - peakMax(b));
    const a = data.areas[selectedArea] || data.areas[0];
    if (!a) {
      $('#results').innerHTML = '<div class="note-box">区域样本尚待发布。</div>';
      return;
    }
    const nearCount = new Set(items.filter((r) => r.near === selectedArea).map((r) => r.placeKey)).size;
    const market =
      markets.find((m) => m.name === a.city) ||
      markets.find((m) => m.name === 'Nashville' && a.city === 'Nashville');
    $('#results').innerHTML =
      `<div class="region-layout">${mapCanvas()}<div class="area-info"><p>公共参考点</p><h3 id="region-choice" tabindex="-1">${e(a.area)}</h3><p><strong>${e(a.name)}</strong><br>${e(a.address)}</p>${summarizeRoute(a)}<p>${a.sampleCount} 个出发时刻 · 预测仅适用于此地址。</p><div>${link(a.sourceUrl, '去程')}${link(a.returnUrl, '返程')}</div>${link(a.pinSourceUrl, '参考点出处')}<div class="area-samples">${sampleTable(a)}</div><div><button class="secondary" data-area-homes="${selectedArea}">浏览附近 ${num(nearCount)} 处收录</button></div>${market ? link(market.url, '实时查看 ' + market.name + ' 挂牌') : ''}</div></div>
 <h3 class="section-title">对照各区域</h3><p class="subtle region-sub">工作日上午 8–9 点进 Downtown，下午 5–6 点从 Downtown 返回。点击区域可查看具体地点。</p>
 <div class="area-top"><label class="search">${icon('search')}<input id="area-search" type="search" value="${e(areaSearch)}" placeholder="搜索区域或图书馆" aria-label="搜索区域或图书馆"></label><label class="sort"><select id="area-limit" aria-label="区域参考点时间上限">${[
   ['', '全部车程'],
   ['30', '30 分钟内'],
   ['40', '40 分钟内'],
   ['50', '50 分钟内'],
   ['110', '1 小时 50 分钟内'],
 ]
   .map(([v, label]) => `<option value="${v}" ${v === areaLimit ? 'selected' : ''}>${label}</option>`)
   .join('')}</select></label></div>
 <div class="table"><table class="region-table"><thead><tr><th>区域与参考点</th><th>早上去程</th><th>傍晚回程</th><th>预测时刻</th></tr></thead><tbody>${areaRows.map(([v, i]) => `<tr class="${selectedArea === i ? 'active' : ''}"><td><button data-region="${i}">${e(v.area)}</button><small>${e(v.name)}</small></td><td>${bounds(v.amMin, v.amMax)} 分</td><td>${bounds(v.pmMin, v.pmMax)} 分</td><td>${v.sampleCount}</td></tr>`).join('') || '<tr><td colspan="4">没有符合搜索的参考点。</td></tr>'}</tbody></table></div>
 <details class="cover-block"><summary>按城市和邮编查看实时挂牌</summary><p class="note">以下区域入口直接打开挂牌平台。网站上的收录对应本次核查，平台可继续分页或更新筛选。</p><div class="live-links">${markets.map((m) => link(m.url, m.name, '')).join('')}</div></details>`;
    $('#pager').innerHTML = '';
  }
  function showGuide() {
    dialogItem = null;
    dialogGroup = null;
    const verifiedRoutes = data.routes.filter(
      (r) => r.amCount && r.pmCount && r.pointKind !== 'communityEntrance',
    );
    const fullCount = verifiedRoutes.filter((r) => full(r) && r.pointKind !== 'communityEntrance').length;
    const citiesCount = markets.filter((m) => !/^\d+$/.test(m.name)).length;
    const zipCount = markets.filter((m) => /^\d+$/.test(m.name)).length;
    const dated = items.filter((r) => r.march).length;
    const suppliers = [...new Map(data.sources.filter((s) => s.url).map((s) => [s.url, s])).values()];
    launch(
      `<div class="dialog-head"><div><h2 id="dialog-title">来源与核查方法</h2><p>2026 年 12 月 4 日 · Nashville 当地时间</p></div>${closeBtn()}</div><div class="dialog-content">
 <h3>目录覆盖多少房源</h3><p>本次共整理 ${num(items.length)} 条房号、整套住宅或户型记录，按公开街道地址和城市归并为 ${num(stats.places)} 处地点。仅公开街区的挂牌各自保留。一个社区可以有多个房号和来源，同一房号也可能有不同报价。本地快照覆盖公开可读的检索页和物业网站。房东私下挂牌、平台展示上限与随时发生的下架会影响覆盖率。</p>
 <h3>3 月档期与价格</h3><p>${num(dated)} 条记录有来源明确公布的 2027 年 3 月房号、起租日期或房东档期。当前报价对应挂牌当时的条件。只有获得特定起租日的房号价格，才可用作该日期的报价。已知必收月费并入金额，其他报价保留基础租金或平台起价口径。设置价格后，区间与预算有交集的记录会显示；可在详情查看实际区间与费用。租期筛选匹配来源明确列出的月数或范围，同一房号的租金可随租期变动。优惠的截止日、租期和房号应逐一确认。</p>
 <h3>两个通勤目的地</h3><p>本目录使用 Bridgestone Arena，501 Broadway，Nashville, TN 37203。按 America/Chicago 的本地出发时间向 Apple Maps 查询驾车预测，秒数向上进位。早上由住宅出发，下午由 Downtown 返回。原采样日期与时刻可在详情查看。外部地图会按打开时的设置重新规划路线。道路施工、赛事、天气与停车会改变实际车程。</p><p>已取得 ${num(verifiedRoutes.length)} 个住宅地址的双向样本，其中 ${num(fullCount)} 个至少覆盖同一工作日的 08:00、08:30、09:00、17:00、17:30、18:00。严格筛选要求这六个时刻都有数据，且所有已收录预测均在所选上限内。其他记录会注明车程待核。</p><p>地图中的 ${data.areas.length} 个公共参考点各有独立地址。直线距离按挂牌标点或纠正后的街道坐标计算。「附近」表示八英里内最近的一个参考点。房源门牌严格筛选只使用房源的街道地址，单独标明的社区入口供参考。</p>
 <div class="source-links">${link(data.forecast.destination.locationSource, 'Downtown 终点', '')}${link(data.forecast.sourceUrl, 'Apple MapKit 预测说明', '')}<a href="music-row.html">1025 16th Ave S 的完整专页 ↗</a></div>
 <h3>房源来源与实时挂牌</h3><p>数据包括公开租赁平台、社区运营方和物业管理公司的挂牌。Google 星级与条数仅来自该地点的 Google 页面或明确注明来自 Google 的转录，历史快照会标出日期或同步状态。</p>
 <div class="source-links">${link('https://www.zillow.com/nashville-tn/rentals/', 'Zillow · Nashville', '')}${suppliers.map((s) => link(s.url, s.name, '')).join('')}</div>
 <details class="cover-block"><summary>打开已查的 ${citiesCount} 个地区和 ${zipCount} 个邮编入口</summary><div class="live-links">${markets.map((m) => link(m.url, m.name, '')).join('')}</div></details>
 <h3>地图与摄影</h3><p>道路、水域与县界来源为 U.S. Census Bureau。封面由 King of Hearts 摄于 2026 年，依 CC BY-SA 4.0 展示，已裁切并加遮罩。</p><div class="source-links">${link('https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.2025.html', 'TIGER/Line 2025', '')}${link('https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html', '县界', '')}${link('https://commons.wikimedia.org/wiki/File:Nashville_from_Cumberland_River_September_2026_005.jpg', '摄影原图', '')}${link('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0', '')}</div></div>`,
      true,
    );
  }
  function render() {
    syncControls();
    const areaMode = state.view === 'areas';
    $('#workspace').classList.toggle('area-mode', areaMode);
    $('#browse-controls').hidden = areaMode;
    $('#facets').hidden = areaMode;
    if (areaMode) drawAreas();
    else drawListings();
    writeUrl();
  }
  function changed() {
    state.page = 1;
    render();
  }
  function reset() {
    const v = state.view;
    Object.assign(state, defaults, { view: v });
    if (v === 'saved') state.limit = '0';
    changed();
  }
  function nav(to) {
    if (to === 'saved') {
      Object.assign(state, defaults, { view: 'saved', limit: '0' });
    } else {
      state.view = to;
      state.page = 1;
    }
    closeDrawer();
    render();
    $('#workspace').scrollIntoView({ block: 'start' });
  }
  function openDrawer() {
    document.body.classList.add('filter-open');
    $('#filter-shade').hidden = false;
    const el = $('#facets');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    $('[data-act="filter-close"]', el)?.focus();
  }
  function closeDrawer() {
    if (!document.body.classList.contains('filter-open')) return;
    document.body.classList.remove('filter-open');
    $('#filter-shade').hidden = true;
    $('#facets').removeAttribute('role');
    $('#facets').removeAttribute('aria-modal');
    $('[data-act="filter-open"]')?.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', (ev) => {
    if (!document.body.classList.contains('filter-open')) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      closeDrawer();
    }
    if (ev.key === 'Tab') {
      const nodes = $$('button,input,select', $('#facets')).filter((n) => n.offsetParent !== null);
      if (ev.shiftKey && document.activeElement === nodes[0]) {
        ev.preventDefault();
        nodes.at(-1).focus();
      }
      if (!ev.shiftKey && document.activeElement === nodes.at(-1)) {
        ev.preventDefault();
        nodes[0].focus();
      }
    }
  });
  matchMedia('(min-width:841px)').addEventListener('change', (ev) => {
    if (ev.matches) closeDrawer();
  });
  $('#filters').addEventListener('submit', (ev) => ev.preventDefault());
  $('#filters').addEventListener('input', (ev) => {
    const t = ev.target;
    if (!(t.name in defaults)) return;
    state[t.name] = t.type === 'checkbox' ? t.checked : t.value;
    changed();
  });
  $('#search').addEventListener('input', (ev) => {
    state.q = ev.target.value;
    changed();
  });
  $('#sort').addEventListener('change', (ev) => {
    state.sort = ev.target.value;
    changed();
  });
  document.addEventListener('input', (ev) => {
    if (ev.target.id !== 'area-search') return;
    areaSearch = ev.target.value;
    const caret = ev.target.selectionStart;
    drawAreas();
    const s = $('#area-search');
    s.focus({ preventScroll: true });
    if (caret != null) s.setSelectionRange(caret, caret);
  });
  document.addEventListener('change', (ev) => {
    if (ev.target.id === 'area-limit') {
      areaLimit = ev.target.value;
      drawAreas();
      $('#area-limit').focus({ preventScroll: true });
      return;
    }
    if (ev.target.id === 'pick-quote') {
      const r = byId.get(ev.target.value);
      if (r) {
        showDetail(r, dialogGroup, false);
        $('#pick-quote').focus({ preventScroll: true });
      }
    }
  });
  document.addEventListener('click', (ev) => {
    if (ev.target === $('#filter-shade')) {
      closeDrawer();
      return;
    }
    if (ev.target === modal) {
      const b = modal.getBoundingClientRect();
      if (ev.clientX < b.left || ev.clientX > b.right || ev.clientY < b.top || ev.clientY > b.bottom)
        modal.close();
      return;
    }
    const el = ev.target.closest('a,button');
    if (!el) return;
    const d = el.dataset;
    if (d.nav) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
      ev.preventDefault();
      nav(d.nav);
      return;
    }
    if (d.fave) {
      const r = byId.get(d.fave);
      if (r) toggleSave(r);
      return;
    }
    if (d.listing) {
      const r = byId.get(d.listing);
      if (r) showDetail(r, groupMap.get(r.id));
      return;
    }
    if (d.page) {
      state.page = Math.min(pages, Math.max(1, state.page + Number(d.page)));
      render();
      $('#workspace').scrollIntoView();
      return;
    }
    if (d.mapScale) {
      if (d.mapScale === 'fit') {
        mapZoom = 1;
        mapCenter = null;
      }
      if (d.mapScale === 'in') {
        mapZoom = Math.min(5, mapZoom + 1);
        mapCenter = data.areas[selectedArea];
      }
      if (d.mapScale === 'out') {
        mapZoom = Math.max(1, mapZoom - 1);
      }
      if (d.mapScale === 'core') {
        mapZoom = 4;
        mapCenter = data.forecast.destination;
      }
      drawAreas();
      return;
    }
    if (d.region !== undefined) {
      chooseRegion(Number(d.region));
      return;
    }
    if (d.areaHomes !== undefined) {
      Object.assign(state, defaults, { near: d.areaHomes, limit: '0', view: 'browse' });
      render();
      $('#workspace').scrollIntoView();
      return;
    }
    switch (d.act) {
      case 'preset':
        if (isBudgetPreset()) {
          Object.assign(state, { lo: '', hi: '', beds: '', baths: '' });
        } else Object.assign(state, { lo: '1500', hi: '2300', beds: '2-3', baths: '1-2' });
        changed();
        break;
      case 'strict':
        state.strict = !state.strict;
        changed();
        break;
      case 'march':
        state.march = !state.march;
        changed();
        break;
      case 'clear-area':
        state.near = '';
        changed();
        break;
      case 'guide':
        showGuide();
        break;
      case 'close':
        modal.close();
        break;
      case 'reset':
        reset();
        break;
      case 'filter-open':
        openDrawer();
        break;
      case 'filter-close':
        closeDrawer();
        break;
    }
  });
  modal.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    dialogItem = null;
    dialogGroup = null;
    writeUrl(null);
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  });
  window.addEventListener('storage', (ev) => {
    if (ev.key === storeKey || ev.key === legacyStore) {
      saved = stored(storeKey);
      oldSaved = stored(legacyStore);
      render();
    }
  });
  metrics();
  render();
  const requested = byId.get(params.get('listing'));
  if (requested) {
    const members = items.filter((r) => r.placeKey === requested.placeKey).sort(prioritise);
    showDetail(requested, { members }, true);
  }
})();
