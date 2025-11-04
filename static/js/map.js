/* ===== FrendlyPay — map.js (Django proxy first; OSM fallback; autocomplete + waypoints + OSRM total distance) =====
 * Что умеет:
 *  - Автокомплит адресов (Nominatim) с дебаунсом, кэшем в памяти, отменой in-flight запросов
 *  - Вставляет блок «Waypoints / stops» строго МЕЖДУ #f_origin и #f_destination
 *  - Считает общую дистанцию по всем точкам (origin -> stops... -> destination) одним запросом к OSRM
 *  - Аккуратный выбор пункта (pointerdown/mousedown/touchstart), клавиатура ↑/↓/Enter, закрытие по клику вне
 *  - Работает через твой Django-прокси (/api/geocode, /api/route), при падении — безопасный публичный фолбэк
 *  - Не «выпрыгивает» за экран: список совпадений шириной как инпут, с max-height и прокруткой
 *
 * Как подключить:
 *  - Оставь id полей: #f_origin, #f_destination, #f_distance_km
 *  - Этот файл просто подключи после app.js (чтобы был window.t и window.toast)
 */

(function () {
  // ==============================
  // Конфиг
  // ==============================
  const USE_PROXY = true; // прокси DRF включён
  const PROXY = { GEOCODE: '/api/geocode/', ROUTE: '/api/route/' };

  // Публичные URL для фолбэка (если прокси временно недоступен).
  const PUBLIC = {
    NOMINATIM: 'https://nominatim.openstreetmap.org/search',
    OSRM:      'https://router.project-osrm.org/route/v1/driving',
  };

  // UI/логика
  const MIN_CHARS = 3;           // минимальная длина запроса для геокодера
  const SUGGEST_LIMIT = 7;       // максимум вариантов
  const STOPS_MAX = 20;          // максимум промежуточных точек
  const DIST_PRECISION = 2;      // округление км

  // i18n
  const tt = (k, fallback) =>
    (typeof window !== 'undefined' && typeof window.t === 'function')
      ? window.t(k)
      : (fallback || k);

  const TXT = {
    addStop:            tt('add_stop', 'Add stop'),
    remove:             tt('remove', 'Remove'),
    addressPlaceholder: tt('address_placeholder', 'Address'),
    autoDistance:       tt('auto_distance', 'auto'),
    fetching:           tt('fetching', 'Fetching…'),
    stopsLabel:         tt('stops_label', 'Waypoints / stops'),
    serviceDown:        tt('service_unavailable', 'Distance service unavailable'),
  };

  // ==============================
  // Стили (локальные для автокомплита/остановок)
  // ==============================
  const STYLE_ID = 'fp-map-autocomplete-style';
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const css = `
      .fp-suggest-wrap{ position:relative; }
      .fp-suggest{
        position:absolute; inset-inline:0; top:100%;
        background:#fff; border:1px solid var(--border,#e6e9ef);
        border-radius:10px; box-shadow:0 8px 18px rgba(0,0,0,.08);
        z-index:1000; margin-top:6px; max-height:260px; overflow:auto; display:none;
      }
      .fp-suggest.open{ display:block; }
      .fp-suggest-item{
        padding:10px 12px; cursor:pointer; border-bottom:1px solid var(--border,#eef1f6);
        line-height:1.2;
      }
      .fp-suggest-item:last-child{ border-bottom:none; }
      .fp-suggest-item:hover{ background:#f8fafc; }
      .fp-suggest-item.active{ background:#eef2f7; }
      .fp-stop-row{ display:flex; gap:8px; align-items:flex-end; margin:8px 0; }
      .fp-stop-row .btn-secondary{ white-space:nowrap; }
      .fp-add-stop{ margin-top:10px; }
    `;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = css;
    document.head.appendChild(style);
  }

  // ==============================
  // Утилиты / кэш
  // ==============================
  const inMemoryCache = {
    geocode: new Map(), // key: `${lang}|${limit}|${q}`   -> array
    route:   new Map(), // key: `lon,lat;lon,lat;...`     -> json
  };
  const inFlight = {
    geocode: new Map(), // key -> AbortController
    route:   new Map(),
  };

  function debounce(fn, delay = 300) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
  }
  const sleep = (ms)=> new Promise(r=> setTimeout(r, ms));

  const km = (meters) => (Number(meters || 0) / 1000);

  const toastSafe = (msg) =>
    (typeof window.toast === 'function' ? window.toast(msg) : console.log('[map.js]', msg));

  function createEl(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    const a = (attrs && typeof attrs === 'object') ? attrs : {};
    Object.entries(a).forEach(([k, v]) => {
      if (k === 'class') n.className = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else if (k === 'dataset' && v && typeof v === 'object') Object.entries(v).forEach(([dk, dv]) => (n.dataset[dk] = dv));
      else n.setAttribute(k, v);
    });
    kids.forEach(k => n.append(k));
    return n;
  }

  function lang2() {
    return (localStorage.getItem('FP_LANG') || 'en').slice(0, 2);
  }

  function normalizeCoords(points) {
    // Округлим до 5 знаков, чтобы кэш попадал стабильнее
    return points.map(p => `${Number(p.lon).toFixed(5)},${Number(p.lat).toFixed(5)}`).join(';');
  }

  // ==============================
  // Фетчи (прокси -> фолбэк)
  // ==============================
  async function geocodeFetch(q, lang = 'en', limit = SUGGEST_LIMIT) {
    const key = `${lang}|${limit}|${q.trim().toLowerCase()}`;
    if (inMemoryCache.geocode.has(key)) return inMemoryCache.geocode.get(key);

    // отменим предыдущий in-flight по этому ключу
    const prev = inFlight.geocode.get(key);
    if (prev) prev.abort();
    const ac = new AbortController();
    inFlight.geocode.set(key, ac);

    try {
      let url, headers = { 'Accept': 'application/json' };
      if (USE_PROXY) {
        const p = new URLSearchParams({ q, lang, limit: String(limit) });
        url = `${PROXY.GEOCODE}?${p.toString()}`;
      } else {
        // публичный Nominatim — обязательно укажем e-mail, но лучше идти через прокси!
        const p = new URLSearchParams({
          q,
          format: 'jsonv2',
          limit: String(limit),
          addressdetails: '0',
          'accept-language': lang,
          email: 'you@example.com'
        });
        url = `${PUBLIC.NOMINATIM}?${p.toString()}`;
        headers['User-Agent'] = 'FrendlyPay/1.0 (https://your-domain.example; you@example.com)';
      }

      const r = await fetch(url, { headers, signal: ac.signal });
      if (!r.ok) throw new Error(String(r.status));

      let data = await r.json();
      // Приведём к единому формату
      if (!USE_PROXY) {
        data = (data || []).map(item => ({
          label: item.display_name,
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
        }));
      }

      inMemoryCache.geocode.set(key, data);
      return data;
    } catch (e) {
      // Если упал прокси — мягкий фолбэк на публичный (один раз)
      if (USE_PROXY) {
        try {
          const p = new URLSearchParams({
            q,
            format: 'jsonv2',
            limit: String(limit),
            addressdetails: '0',
            'accept-language': lang,
            email: 'you@example.com'
          });
          const url = `${PUBLIC.NOMINATIM}?${p.toString()}`;
          const r = await fetch(url, { headers: { 'Accept': 'application/json', 'User-Agent': 'FrendlyPay/1.0 (https://your-domain.example; you@example.com)' } });
          if (r.ok) {
            const raw = await r.json();
            const data = (raw || []).map(item => ({
              label: item.display_name,
              lat: parseFloat(item.lat),
              lon: parseFloat(item.lon),
            }));
            inMemoryCache.geocode.set(key, data);
            return data;
          }
        } catch(_) {}
      }
      return [];
    } finally {
      inFlight.geocode.delete(key);
    }
  }

  async function routeFetch(points) {
    // points: [{lon,lat}, ...]
    if (!Array.isArray(points) || points.length < 2) return { routes: [{ distance: 0 }] };

    const norm = normalizeCoords(points);
    const key = norm;
    if (inMemoryCache.route.has(key)) return inMemoryCache.route.get(key);

    const prev = inFlight.route.get(key);
    if (prev) prev.abort();
    const ac = new AbortController();
    inFlight.route.set(key, ac);

    try {
      let url, headers = { 'Accept': 'application/json' };
      if (USE_PROXY) {
        const p = new URLSearchParams({ coords: norm });
        url = `${PROXY.ROUTE}?${p.toString()}`;
      } else {
        url = `${PUBLIC.OSRM}/${norm}?overview=false&steps=false&annotations=distance`;
        headers['User-Agent'] = 'FrendlyPay/1.0 (https://your-domain.example; you@example.com)';
      }

      const r = await fetch(url, { headers, signal: ac.signal });
      if (!r.ok) throw new Error(String(r.status));

      const data = await r.json();
      inMemoryCache.route.set(key, data);
      return data;
    } catch (e) {
      // Фолбэк на публичный OSRM если прокси упал
      if (USE_PROXY) {
        try {
          const url = `${PUBLIC.OSRM}/${norm}?overview=false&steps=false&annotations=distance`;
          const r = await fetch(url, { headers: { 'Accept': 'application/json', 'User-Agent': 'FrendlyPay/1.0 (https://your-domain.example; you@example.com)' } });
          if (r.ok) {
            const data = await r.json();
            inMemoryCache.route.set(key, data);
            return data;
          }
        } catch(_) {}
      }
      return { routes: [{ distance: 0 }] };
    } finally {
      inFlight.route.delete(key);
    }
  }

  // ==============================
  // Автокомплит (один на любой input)
  // ==============================
  function attachAutocomplete(input) {
    if (!input || input.dataset.fpAttached) return;
    input.dataset.fpAttached = '1';

    // Обёртка для позиционирования списка
    const wrap = input.closest('.fp-suggest-wrap') || (() => {
      const w = document.createElement('div');
      w.className = 'fp-suggest-wrap';
      input.parentNode.insertBefore(w, input);
      w.appendChild(input);
      return w;
    })();

    const suggest = createEl('div', { class: 'fp-suggest', role: 'listbox' });
    wrap.appendChild(suggest);

    let items = [];
    let active = -1;
    let lastQuery = '';
    const lang = lang2();

    function closeList() {
      suggest.classList.remove('open');
      suggest.innerHTML = '';
      items = [];
      active = -1;
    }

    function setActive(idx) {
      const children = Array.from(suggest.children);
      children.forEach(el => el.classList.remove('active'));
      active = Math.max(0, Math.min(idx, children.length - 1));
      if (children[active]) children[active].classList.add('active');
    }

    function selectItem(idx) {
      const it = items[idx];
      if (!it) return;
      input.value = it.label;
      input.dataset.lat = it.lat;
      input.dataset.lon = it.lon;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      setTimeout(closeList, 0); // дать отработать blur
    }

    function renderList() {
      suggest.innerHTML = '';
      items.forEach((it, i) => {
        const row = createEl('div', { class: 'fp-suggest-item', role: 'option' }, it.label);

        const earlyPick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          selectItem(i);
        };
        row.addEventListener('pointerdown', earlyPick, { passive: false });
        row.addEventListener('mousedown', earlyPick, { passive: false });
        row.addEventListener('touchstart', earlyPick, { passive: false });

        suggest.appendChild(row);
      });
      if (items.length) {
        suggest.classList.add('open');
        setActive(0);
      } else {
        closeList();
      }
    }

    const doSearch = debounce(async () => {
      const q = input.value.trim();
      delete input.dataset.lat;
      delete input.dataset.lon;

      if (q.length < MIN_CHARS) { closeList(); return; }
      if (q === lastQuery) return;
      lastQuery = q;

      try {
        const data = await geocodeFetch(q, lang, SUGGEST_LIMIT);
        items = data || [];
        renderList();
      } catch (e) {
        console.warn('geocode error', e);
        closeList();
      }
    }, 280);

    input.setAttribute('autocomplete', 'off');
    if (!input.getAttribute('placeholder')) input.setAttribute('placeholder', TXT.addressPlaceholder);

    input.addEventListener('input', doSearch);
    input.addEventListener('focus', doSearch);

    // Клавиатура
    input.addEventListener('keydown', (e) => {
      if (!suggest.classList.contains('open')) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); selectItem(active >= 0 ? active : 0); }
      else if (e.key === 'Escape') { closeList(); }
    });

    // Закрытие с мягкой задержкой — даём шанс pointerdown выбрать элемент
    input.addEventListener('blur', () => setTimeout(closeList, 120));

    // Если пользователь ушёл с поля, но не выбрал — осторожно подтянем координаты по первой подсказке
    const ensureCoords = debounce(async () => {
      if (input.dataset.lat && input.dataset.lon) return;
      const q = input.value.trim();
      if (q.length < MIN_CHARS) return;
      const arr = await geocodeFetch(q, lang, 1).catch(() => []);
      if (arr && arr[0]) {
        input.dataset.lat = arr[0].lat;
        input.dataset.lon = arr[0].lon;
      }
    }, 120);
    input.addEventListener('change', ensureCoords);
    input.addEventListener('blur', ensureCoords);

    // Клик вне — закрыть
    document.addEventListener('pointerdown', (e) => {
      if (!wrap.contains(e.target)) closeList();
    });
  }

  // ==============================
  // Waypoints (между origin и destination)
  // ==============================
  function ensureStopsUI() {
    const origin = document.getElementById('f_origin');
    const dest   = document.getElementById('f_destination');
    if (!origin || !dest) return;

    // Один раз на форму
    if (origin.dataset.fpStopsMounted === '1') return;
    origin.dataset.fpStopsMounted = '1';

    // Найдём .fp-row обёртки, чтобы корректно вставить «между»
    const originRow = origin.closest('.fp-row') || origin.parentElement;
    const destRow   = dest.closest('.fp-row')   || dest.parentElement;

    const stopsBlock = createEl('div', { class: 'card', style: 'margin:10px 0' });
    const titleRow = createEl('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap' });
    const title = createEl('h4', null, TXT.stopsLabel);
    const addBtn = createEl('button', { type: 'button', class: 'btn-secondary fp-add-stop' }, TXT.addStop);
    titleRow.append(title, addBtn);

    const list = createEl('div', { id: 'fp-stops-list' });
    stopsBlock.append(titleRow, list);

    // ВСТАВЛЯЕМ строго ПЕРЕД блоком назначения
    originRow.parentNode.insertBefore(stopsBlock, destRow);

    addBtn.addEventListener('click', () => {
      const cnt = list.querySelectorAll('.fp-stop-row').length;
      if (cnt >= STOPS_MAX) return;
      list.appendChild(createStopRow(cnt + 1));
      recomputeDistance();
    });
  }

  function createStopRow(idx) {
    const input = createEl('input', { type: 'text', id: `f_stop_${idx}`, placeholder: TXT.addressPlaceholder });
    const rm = createEl('button', { type: 'button', class: 'btn-secondary' }, TXT.remove);

    const row = createEl('div', { class: 'fp-stop-row' });
    row.appendChild(createEl('div', { style: 'flex:1' }, input));
    row.appendChild(rm);

    rm.addEventListener('click', () => { row.remove(); recomputeDistance(); });

    attachAutocomplete(input);
    input.addEventListener('change', recomputeDistance);
    input.addEventListener('blur', recomputeDistance);

    return row;
  }

  // ==============================
  // Сбор координат из полей (с мягким уточнением)
  // ==============================
  async function ensureFieldCoords(input) {
    if (!input) return null;
    if (input.dataset.lat && input.dataset.lon) {
      return { lat: parseFloat(input.dataset.lat), lon: parseFloat(input.dataset.lon) };
    }
    const q = (input.value || '').trim();
    if (q.length < MIN_CHARS) return null;
    try {
      const arr = await geocodeFetch(q, lang2(), 1);
      if (arr && arr[0]) {
        input.dataset.lat = arr[0].lat;
        input.dataset.lon = arr[0].lon;
        return { lat: arr[0].lat, lon: arr[0].lon };
      }
    } catch(_) {}
    return null;
  }

  async function collectPoints() {
    const inputs = [];
    const o = document.getElementById('f_origin');
    const d = document.getElementById('f_destination');
    if (o) inputs.push(o);
    document.querySelectorAll('#fp-stops-list input[id^="f_stop_"]').forEach(i => inputs.push(i));
    if (d) inputs.push(d);

    const out = [];
    for (const inp of inputs) {
      const pt = await ensureFieldCoords(inp);
      if (pt) out.push(pt);
    }
    return out;
  }

  // ==============================
  // Пересчёт дистанции
  // ==============================
  let computeLock = false;
  const recomputeDistance = debounce(async () => {
    const distInput = document.getElementById('f_distance_km');
    if (!distInput || computeLock) return;
    computeLock = true;

    try {
      // покажем аккуратный плейсхолдер
      const oldPH = distInput.placeholder;
      distInput.placeholder = TXT.fetching;

      const pts = await collectPoints();
      if (pts.length < 2) {
        distInput.placeholder = TXT.autoDistance;
        distInput.value = '';
        computeLock = false;
        return;
      }

      // один запрос на весь маршрут
      const data = await routeFetch(pts);
      const meters = Number(data?.routes?.[0]?.distance || 0);
      const totalKm = km(meters);
      distInput.value = totalKm.toFixed(DIST_PRECISION);
      distInput.dispatchEvent(new Event('input', { bubbles: true }));
      distInput.placeholder = oldPH || TXT.autoDistance;
    } catch (e) {
      console.warn('distance compute failed', e);
      toastSafe(TXT.serviceDown);
    } finally {
      computeLock = false;
      const di = document.getElementById('f_distance_km');
      if (di && !di.value) di.placeholder = TXT.autoDistance;
    }
  }, 400);

  // ==============================
  // Инициализация / наблюдение
  // ==============================
  function tryAttach() {
    injectStyles();

    const origin = document.getElementById('f_origin');
    const dest = document.getElementById('f_destination');

    if (origin) {
      attachAutocomplete(origin);
      origin.addEventListener('change', recomputeDistance);
      origin.addEventListener('blur', recomputeDistance);
    }
    if (dest) {
      attachAutocomplete(dest);
      dest.addEventListener('change', recomputeDistance);
      dest.addEventListener('blur', recomputeDistance);
    }

    if (origin && dest) ensureStopsUI();

    const dist = document.getElementById('f_distance_km');
    if (dist && !dist.value) dist.placeholder = TXT.autoDistance;

    if (origin && dest && dist) {
      // небольшой таймаут — чтобы DOM стабилизировался
      setTimeout(() => recomputeDistance(), 200);
    }
  }

  const mo = new MutationObserver(() => tryAttach());

  document.addEventListener('DOMContentLoaded', () => {
    tryAttach();
    const host = document.getElementById('session-form') || document.body;
    mo.observe(host, { childList: true, subtree: true });
  });

  // Доступ извне, если нужно вручную ре-инициализировать (например после смены языка)
  window.FP_mapInit = tryAttach;
})();
