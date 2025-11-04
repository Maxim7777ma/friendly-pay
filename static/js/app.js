/* ===== FrendlyPay — app.js (single currency control, persist & display) ===== */

/* ---------- i18n ---------- */
const I18N = {
  en:{ title:'FrendlyPay — split costs with friends',
    subtitle:'Share rides, dinners, projects — fair & easy. 6 languages.',
    start:'Start', choose_cat:'Choose a category', session_title:'Session',
    compute:'Compute & create links', add_part:'Add participant', remove:'Remove',
    cat_title:'Category:', category_label:'Category', participants_label:'Participants',
    back:'Back', close:'Close', copied:'Copied!',
    name_label:'Name', share_label:'Share %', share_placeholder:'Share % (optional)',
    method_label:'Payment method', card_mask_label:'Card mask (e.g. **** 1234)',
    field_origin:'Origin', field_destination:'Destination', field_distance_km:'Distance (km)',
    field_consumption_per_100km:'Consumption per 100km', field_fuel_price:'Fuel price',
    tip_ride:'Tip: either set origin+destination, or enter distance_km manually.',
    need_distance:'Please specify origin+destination OR distance_km.',
    need_participant:'Please add at least one participant.',
    req_error:'Request error',
    payment_card:'Card', payment_cash:'Cash', payment_other:'Other',
    total_cost_label:'Total cost', distance_label:'Distance', km_unit:'km',
    share:'Share', link:'Link', user_word:'User',
    items_label:'Items', add_expense:'Add expense',
    expense_name:'Expense name', expense_amount:'Amount',
    currency_label:'Currency',
    need_items:'Please add at least one expense with a positive amount',
    subtotal_label:'Subtotal', tax_label:'Tax', service_fee_label:'Service fee',
    tip_label:'Tip', discount_label:'Discount',
    items_sum_label:'Items total', items_count_label:'Items count',
    public_title:'Payment details', your_share:'Your amount',
    pay_to:'Pay to', copy_link:'Copy link',copy_card:'Copy card',
    status_label:'Status',status_pending:'Pending',status_paid:'Paid',status_declined:'Declined',
    utilities_label: 'Utilities',details_label: 'Details',
    electricity_label: 'Electricity',
    water_label: 'Water',
    gas_label: 'Gas',
    internet_label: 'Internet',
    other_label: 'Other',
    units_kwh: 'kWh',
    units_m3: 'm³',
    total_liters_label: 'Total liters',

  },
  uk:{ title:'FrendlyPay — ділимо витрати з друзями',
    subtitle:'Поїздки, вечері, проєкти — чесно і легко. 6 мов.',
    start:'Почати', choose_cat:'Оберіть категорію', session_title:'Сесія',
    compute:'Порахувати й створити посилання', add_part:'Додати учасника', remove:'Прибрати',
    cat_title:'Категорія:', category_label:'Категорія', participants_label:'Учасники',
    back:'Назад', close:'Закрити', copied:'Скопійовано!',
    name_label:'Ім’я', share_label:'Частка %', share_placeholder:'Частка % (необов’язково)',
    method_label:'Метод оплати', card_mask_label:'Маска картки (напр. **** 1234)',
    field_origin:'Звідки', field_destination:'Куди', field_distance_km:'Відстань (км)',
    field_consumption_per_100km:'Витрата на 100 км', field_fuel_price:'Ціна пального',
    tip_ride:'Порада: або вкажіть адреси звідки/куди, або введіть вручну distance_km.',
    need_distance:'Вкажіть пари адрес або distance_km.',
    need_participant:'Додайте хоча б одного учасника.',
    req_error:'Помилка запиту',
    payment_card:'Картка', payment_cash:'Готівка', payment_other:'Інше',
    total_cost_label:'Загальна вартість', distance_label:'Відстань', km_unit:'км',
    share:'Поділитися', link:'Посилання', user_word:'Користувач',
    items_label:'Позиції', add_expense:'Додати витрату',
    expense_name:'Назва витрати', expense_amount:'Сума',
    currency_label:'Валюта',
    need_items:'Додайте щонайменше одну витрату з додатною сумою',
    subtotal_label:'Сума без нарахувань', tax_label:'Податок', service_fee_label:'Сервісний збір',
    tip_label:'Чайові', discount_label:'Знижка',
    items_sum_label:'Сумма позицій', items_count_label:'Кількість позицій',
    public_title:'Дані для оплати', your_share:'Ваша сума',
    pay_to:'Сплатити', copy_link:'Скопіювати посилання', copy_card:'Скопіювати картку',
    status_label:'Статус',status_pending:'Очікування',status_paid:'Оплачено',status_declined:'Відмова',
    utilities_label: 'Комуналка',details_label: 'Деталі',
    electricity_label: 'Світло',
    water_label: 'Вода',
    gas_label: 'Газ',
    internet_label: 'Інтернет',
    other_label: 'Інше',
    units_kwh: 'кВт⋅год',
    units_m3: 'м³',
    total_liters_label: 'Всього літрів',

  },
  ru:{ title:'FrendlyPay — дели расходы с друзьями',
    subtitle:'Поездки, ужины, проекты — честно и легко. 6 языков.',
    start:'Старт', choose_cat:'Выберите категорию', session_title:'Сессия',
    compute:'Посчитать и создать ссылки', add_part:'Добавить участника', remove:'Удалить',
    cat_title:'Категория:', category_label:'Категория', participants_label:'Участники',
    back:'Назад', close:'Закрыть', copied:'Скопировано!',
    name_label:'Имя', share_label:'Доля %', share_placeholder:'Доля % (необязательно)',
    method_label:'Способ оплаты', card_mask_label:'Маска карты (напр. **** 1234)',
    field_origin:'Откуда', field_destination:'Куда', field_distance_km:'Расстояние (км)',
    field_consumption_per_100km:'Расход на 100 км', field_fuel_price:'Цена топлива',
    tip_ride:'Подсказка: укажите адреса откуда/куда или введите вручную distance_km.',
    need_distance:'Укажите адреса или distance_km.',
    need_participant:'Добавьте хотя бы одного участника.',
    req_error:'Ошибка запроса',
    payment_card:'Карта', payment_cash:'Наличные', payment_other:'Другое',
    total_cost_label:'Итоговая стоимость', distance_label:'Расстояние', km_unit:'км',
    share:'Поделиться', link:'Ссылка', user_word:'Пользователь',
    items_label:'Позиции', add_expense:'Добавить расход',
    expense_name:'Название расхода', expense_amount:'Сумма',
    currency_label:'Валюта',
    need_items:'Добавь хотя бы один расход с положительной суммой',
    subtotal_label:'Сумма без начислений', tax_label:'Налог', service_fee_label:'Сервисный сбор',
    tip_label:'Чаевые', discount_label:'Скидка',
    items_sum_label:'Сумма позиций', items_count_label:'Кол-во позиций',
    public_title:'Данные для оплаты', your_share:'Ваша сумма',
    pay_to:'Оплатить', copy_link:'Скопировать ссылку', copy_card:'Скопировать карту',
    status_label:'Статус',status_pending:'Ожидание',status_paid:'Оплачено',status_declined:'Отказ',
    utilities_label: 'Коммуналка',details_label: 'Детали',
    electricity_label: 'Свет',
    water_label: 'Вода',
    gas_label: 'Газ',
    internet_label: 'Интернет',
    other_label: 'Другое',
    units_kwh: 'кВт⋅ч',
    units_m3: 'м³',
    total_liters_label: 'Всего литров',

  },
  de:{ title:'FrendlyPay — Kosten teilen mit Freunden',
    subtitle:'Fahrten, Abendessen, Projekte — fair & einfach. 6 Sprachen.',
    start:'Start', choose_cat:'Kategorie wählen', session_title:'Sitzung',
    compute:'Berechnen & Links erstellen', add_part:'Teilnehmer hinzufügen', remove:'Entfernen',
    cat_title:'Kategorie:', category_label:'Kategorie', participants_label:'Teilnehmer',
    back:'Zurück', close:'Schließen', copied:'Kopiert!',
    name_label:'Name', share_label:'Anteil %', share_placeholder:'Anteil % (optional)',
    method_label:'Zahlungsmethode', card_mask_label:'Kartennummer (z. B. **** 1234)',
    field_origin:'Start', field_destination:'Ziel', field_distance_km:'Entfernung (km)',
    field_consumption_per_100km:'Verbrauch pro 100 km', field_fuel_price:'Kraftstoffpreis',
    tip_ride:'Tipp: Start+Ziel angeben oder distance_km manuell eintragen.',
    need_distance:'Bitte Start+Ziel ODER distance_km angeben.',
    need_participant:'Bitte mindestens einen Teilnehmer hinzufügen.',
    req_error:'Anfragefehler',
    payment_card:'Karte', payment_cash:'Bar', payment_other:'Sonstiges',
    total_cost_label:'Gesamtkosten', distance_label:'Entfernung', km_unit:'km',
    share:'Teilen', link:'Link', user_word:'Nutzer',
    items_label:'Posten', add_expense:'Posten hinzufügen',
    expense_name:'Bezeichnung', expense_amount:'Betrag',
    currency_label:'Währung',
    need_items:'Mindestens einen Posten mit positivem Betrag hinzufügen',
    subtotal_label:'Zwischensumme', tax_label:'Steuer',
    service_fee_label:'Servicegebühr', tip_label:'Trinkgeld',
    discount_label:'Rabatt', items_sum_label:'Posten gesamt',
    items_count_label:'Anzahl Posten',
    public_title:'Zahlungsdetails', your_share:'Ihr Anteil',
    pay_to:'Zahlen an', copy_link:'Link kopieren', copy_card:'Karte kopieren',
    status_label:'Status',status_pending:'Ausstehend',status_paid:'Bezahlt',status_declined:'Abgelehnt',
    utilities_label: 'Nebenkosten',details_label: 'Details',
    electricity_label: 'Strom',
    water_label: 'Wasser',
    gas_label: 'Gas',
    internet_label: 'Internet',
    other_label: 'Sonstiges',
    units_kwh: 'kWh',
    units_m3: 'm³',
    total_liters_label: 'Gesamtliter',
  },
  es:{ title:'FrendlyPay — divide gastos con amigos',
    subtitle:'Viajes, cenas, proyectos — justo y fácil. 6 idiomas.',
    start:'Empezar', choose_cat:'Elige una categoría', session_title:'Sesión',
    compute:'Calcular y crear enlaces', add_part:'Añadir participante', remove:'Eliminar',
    cat_title:'Categoría:', category_label:'Categoría', participants_label:'Participantes',
    back:'Atrás', close:'Cerrar', copied:'¡Copiado!',
    name_label:'Nombre', share_label:'Porción %', share_placeholder:'Porción % (opcional)',
    method_label:'Método de pago', card_mask_label:'Tarjeta (p. ej. **** 1234)',
    field_origin:'Origen', field_destination:'Destino', field_distance_km:'Distancia (km)',
    field_consumption_per_100km:'Consumo por 100 km', field_fuel_price:'Precio del combustible',
    tip_ride:'Consejo: especifica origen+destino o introduce distance_km manualmente.',
    need_distance:'Indica origen+destino O distance_km.',
    need_participant:'Añade al menos un participante.',
    req_error:'Error de solicitud',
    payment_card:'Tarjeta', payment_cash:'Efectivo', payment_other:'Otro',
    total_cost_label:'Costo total', distance_label:'Distancia', km_unit:'km',
    share:'Compartir', link:'Enlace', user_word:'Usuario',
    items_label:'Partidas', add_expense:'Añadir gasto',
    expense_name:'Nombre del gasto', expense_amount:'Importe',
    currency_label:'Moneda',
    need_items:'Añade al menos una partida con importe positivo',
    subtotal_label:'Subtotal', tax_label:'Impuesto',
    service_fee_label:'Servicio', tip_label:'Propina',
    discount_label:'Descuento', items_sum_label:'Suma de partidas',
    items_count_label:'Número de partidas',
    public_title:'Detalles de pago', your_share:'Tu importe',
    pay_to:'Pagar a', copy_link:'Copiar enlace', copy_card:'Copiar tarjeta',
    status_label:'Estado',status_pending:'Pendiente',status_paid:'Pagado',status_declined:'Rechazado',
    utilities_label: 'Servicios',details_label: 'Detalles',
    electricity_label: 'Electricidad',
    water_label: 'Agua',
    gas_label: 'Gas',
    internet_label: 'Internet',
    other_label: 'Otro',
    units_kwh: 'kWh',
    units_m3: 'm³',
    total_liters_label: 'Litros totales',
  },
  fr:{ title:'FrendlyPay — partage des coûts entre amis',
    subtitle:'Trajets, dîners, projets — juste et simple. 6 langues.',
    start:'Démarrer', choose_cat:'Choisir une catégorie', session_title:'Session',
    compute:'Calculer et créer des liens', add_part:'Ajouter participant', remove:'Supprimer',
    cat_title:'Catégorie :', category_label:'Catégorie', participants_label:'Participants',
    back:'Retour', close:'Fermer', copied:'Copié !',
    name_label:'Nom', share_label:'Part %', share_placeholder:'Part % (optionnel)',
    method_label:'Méthode de paiement', card_mask_label:'Masque carte (ex. **** 1234)',
    field_origin:'Départ', field_destination:'Arrivée', field_distance_km:'Distance (km)',
    field_consumption_per_100km:'Conso. pour 100 km', field_fuel_price:'Prix du carburant',
    tip_ride:'Astuce : indiquez départ+arrivée ou saisissez distance_km.',
    need_distance:'Indiquez départ+arrivée OU distance_km.',
    need_participant:'Ajoutez au moins un participant.',
    req_error:'Erreur de requête',
    payment_card:'Carte', payment_cash:'Espèces', payment_other:'Autre',
    total_cost_label:'Coût total', distance_label:'Distance', km_unit:'km',
    share:'Partager', link:'Lien', user_word:'Utilisateur',
    items_label:'Postes', add_expense:'Ajouter une dépense',
    expense_name:'Libellé', expense_amount:'Montant',
    currency_label:'Devise',
    need_items:'Ajoutez au moins une dépense avec un montant positif',
    subtotal_label:'Sous-total', tax_label:'Taxe',
    service_fee_label:'Frais de service', tip_label:'Pourboire',
    discount_label:'Remise', items_sum_label:'Total des postes',
    items_count_label:'Nombre de postes',
    public_title:'Détails de paiement', your_share:'Votre montant',
    pay_to:'Payer à', copy_link:'Copier le lien', copy_card:'Copier la carte',
    status_label:'Statut',status_pending:'En attente',status_paid:'Payé',status_declined:'Refusé',
    utilities_label: 'Charges',details_label: 'Détails',
    electricity_label: 'Électricité',
    water_label: 'Eau',
    gas_label: 'Gaz',
    internet_label: 'Internet',
    other_label: 'Autre',
    units_kwh: 'kWh',
    units_m3: 'm³',
    total_liters_label: 'Litres totaux',
  },
};

let CUR_LANG = localStorage.getItem('FP_LANG') || 'en';
const t = (k)=> (I18N[CUR_LANG] && I18N[CUR_LANG][k]) || I18N.en[k] || k;
// Локализованные ярлыки коммуналки и единицы измерения
const prettyUtil = (k)=>
  (I18N[CUR_LANG]?.[`${k}_label`]) || (I18N.en?.[`${k}_label`]) ||
  String(k).replace(/_/g,' ').replace(/\b\w/g, c=>c.toUpperCase());

const unitI18n = (u)=>{
  if(!u) return '';
  const v = String(u).toLowerCase().replace('³','3'); // m³ -> m3
  return (v==='kwh') ? t('units_kwh') : t('units_m3');
};


/* ---------- Currency (global, no RUB) ---------- */
const CURRENCIES = ['USD','EUR','GBP','UAH','PLN','CHF','SEK','NOK','DKK','CZK','HUF','RON','TRY']; // no RUB
const CURR_SYMBOL = { USD:'$', EUR:'€', GBP:'£', UAH:'₴', PLN:'zł', CHF:'Fr', SEK:'kr', NOK:'kr', DKK:'kr', CZK:'Kč', HUF:'Ft', RON:'lei', TRY:'₺' };
function defaultCurrencyForLang(lang){
  switch((lang||'en').slice(0,2)){ case 'uk': return 'UAH'; case 'de': return 'EUR'; case 'fr': return 'EUR'; case 'es': return 'EUR'; case 'ru': return 'USD'; default: return 'USD'; }
}
let CURR = localStorage.getItem('FP_CURRENCY') || defaultCurrencyForLang(CUR_LANG);
function fmtMoney(n, ccy = CURR){
  const num = Number(n||0);
  const sym = CURR_SYMBOL[ccy] ? `${CURR_SYMBOL[ccy]} ` : '';
  return `${sym}${num.toFixed(2)} ${ccy}`;
}

/* ---------- Header: Language ---------- */
function updateLangButton(){ const b=document.getElementById('lang-current'); if(b) b.textContent=(CUR_LANG||'en').toUpperCase(); }
function toggleLangPopover(open){
  const pop=document.getElementById('lang-popover');
  const btn=document.getElementById('lang-current');
  if(!pop||!btn) return;

  const want = open!==undefined ? open : !pop.classList.contains('open');

  if(want){
    pop.classList.add('open');
    pop.removeAttribute('hidden');
    safeSetHidden(pop, false);
    pop.setAttribute('aria-hidden','false');
    btn.setAttribute('aria-expanded','true');

    positionPopover(btn, pop);

    // репозиционировать при скролле/resize
    const _repos = ()=> positionPopover(btn, pop);
    pop._repos = _repos;
    window.addEventListener('scroll', _repos, {passive:true});
    window.addEventListener('resize', _repos);

    pop.querySelector('.lang-option')?.focus({preventScroll:true});
  }else{
    // сначала вернём фокус на кнопку (чтобы внутри поповера не осталось focus)
    try{ btn.focus({preventScroll:true}); }catch(e){ /* ignore */ }
    pop.classList.remove('open');
    // безопасно поставить aria-hidden/inert (focus уже на btn)
    safeSetHidden(pop, true, btn);
    btn.setAttribute('aria-expanded','false');

    if(pop._repos){
      window.removeEventListener('scroll', pop._repos);
      window.removeEventListener('resize', pop._repos);
      delete pop._repos;
    }
  }
}

function initLangUI(){
  const btn=document.getElementById('lang-current'); const pop=document.getElementById('lang-popover'); updateLangButton(); if(!btn||!pop) return;
  btn.addEventListener('click',(e)=>{e.stopPropagation();toggleLangPopover();});
  document.querySelectorAll('.lang-option').forEach(o=>o.addEventListener('click',()=>{ onLanguageChanged(o.dataset.lang); toggleLangPopover(false); }));
  document.addEventListener('click',(e)=>{ if(!pop.classList.contains('open')) return; if(!pop.contains(e.target) && e.target!==btn) toggleLangPopover(false); });
  document.addEventListener('keydown',(e)=>{ if(e.key==='Escape' && pop.classList.contains('open')) toggleLangPopover(false); });
}

/* ---------- Header: Currency (use existing #ccy-current / #ccy-popover, no duplicates) ---------- */
function mountCurrencyUI(){
  // Use your HTML button if present; otherwise create it once.
  let btn = document.getElementById('ccy-current');
  let pop = document.getElementById('ccy-popover');

  if(!btn || !pop){
    const bar = document.querySelector('.fp-langbar'); if(!bar) return;
    const wrap = document.createElement('div');
    wrap.className = 'lang-switch';
    wrap.innerHTML = `
      <button id="ccy-current" class="lang-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="ccy-popover">${CURR}</button>
      <div id="ccy-popover" class="lang-popover" role="menu" aria-hidden="true" hidden inert></div>
    `;
    bar.appendChild(wrap);
    btn = wrap.querySelector('#ccy-current');
    pop = wrap.querySelector('#ccy-popover');
  }

  // Fill options (overwrite any hardcoded ones to keep the list in sync and without RUB)
  pop.innerHTML = CURRENCIES
    .map(c=>`<button class="lang-option" data-cur="${c}" role="menuitem">${CURR_SYMBOL[c]?CURR_SYMBOL[c]+' — ':''}${c}</button>`)
    .join('');

  updateCurrencyButton();

  btn.addEventListener('click', (e)=>{ e.stopPropagation(); toggleCurrencyPopover(); });
  pop.querySelectorAll('.lang-option').forEach(o=>{
    o.addEventListener('click', ()=>{ onCurrencyChanged(o.dataset.cur); toggleCurrencyPopover(false); });
  });
  document.addEventListener('click',(e)=>{ if(!pop.classList.contains('open')) return; if(!pop.contains(e.target) && e.target!==btn) toggleCurrencyPopover(false); });
  document.addEventListener('keydown',(e)=>{ if(e.key==='Escape' && pop.classList.contains('open')) toggleCurrencyPopover(false); });
}
function updateCurrencyButton(){ const b=document.getElementById('ccy-current'); if(b) b.textContent = CURR; }


// === Popover positioning (fixed to viewport, good for mobile) ===
function positionPopover(btn, pop){
  if(!btn || !pop) return;

  // показать, чтобы мерить
  pop.style.visibility = 'hidden';
  pop.classList.add('open');

  const rect = btn.getBoundingClientRect();

  // === НОВОЕ: ширина поповера строго = ширине кнопки ===
  const btnW = Math.round(rect.width);
  pop.style.width = btnW + 'px';

  // пересчитать размеры поповера с учётом заданной ширины
  const pw = pop.offsetWidth;
  const ph = pop.offsetHeight;

  const margin = 8;

  // === НОВОЕ: выравниваем левый край поповера к левому краю кнопки ===
  let left = rect.left;
  let top  = rect.bottom + 8;

  // не выезжать за экран
  left = Math.max(margin, Math.min(left, window.innerWidth - pw - margin));

  // если низ не влезает — показать над кнопкой
  if (top + ph + margin > window.innerHeight) {
    top = rect.top - ph - 8;
  }

  // ромбик к центру кнопки
  const anchorCenter = rect.left + rect.width/2;
  const arrowX = Math.max(14, Math.min(pw - 14, anchorCenter - left - 6)); // 6 — половина ромбика

  pop.style.left = Math.round(left) + 'px';
  pop.style.top  = Math.round(top)  + 'px';
  pop.style.setProperty('--arrow-x', Math.round(arrowX) + 'px');

  // вернуть видимость
  pop.style.visibility = '';

  // === НОВОЕ: безопасно инициализируем ads внутри поповера (избежать push при width===0) ===
  initAdsIn(pop);
}

// helper: безопасный init для ads внутри контейнера
function initAdsIn(container){
  if(!container) return;
  const ads = container.querySelectorAll('.adsbygoogle');
  ads.forEach(ad=>{
    const tryPush = ()=>{
      const w = ad.offsetWidth || ad.clientWidth || 0;
      if(w > 0){
        try{ (window.adsbygoogle = window.adsbygoogle || []).push({}); }catch(e){ /* ignore */ }
      }else{
        // повторим позже — иногда позиционирование асинхронно
        requestAnimationFrame(tryPush);
      }
    };
    tryPush();
  });
}

// helper: безопасно скрыть/показать элемент — переместить/снять фокус прежде чем ставить aria-hidden
function safeSetHidden(el, hidden=true, focusTarget=null){
  if(!el) return;
  if(hidden){
    const active = document.activeElement;
    if(active && el.contains(active)){
      try{
        // переместим фокус на безопасный элемент (или на переданный target)
        (focusTarget || document.body).focus();
      }catch(e){
        try{ active.blur(); }catch(_){}
      }
    }
    el.setAttribute('aria-hidden','true');
    el.setAttribute('inert','');
  }else{
    el.removeAttribute('aria-hidden');
    el.removeAttribute('inert');
  }
}

function toggleCurrencyPopover(open){
  const pop=document.getElementById('ccy-popover');
  const btn=document.getElementById('ccy-current');
  if(!pop||!btn) return;

  const want = open!==undefined ? open : !pop.classList.contains('open');

  if(want){
    pop.classList.add('open');
    pop.removeAttribute('hidden');
    safeSetHidden(pop, false);
    pop.setAttribute('aria-hidden','false');
    btn.setAttribute('aria-expanded','true');

    positionPopover(btn, pop);

    const _repos = ()=> positionPopover(btn, pop);
    pop._repos = _repos;
    window.addEventListener('scroll', _repos, {passive:true});
    window.addEventListener('resize', _repos);
    pop.querySelector('.lang-option')?.focus({preventScroll:true});
  }else{
    try{ btn.focus({preventScroll:true}); }catch(e){}
    pop.classList.remove('open');
    safeSetHidden(pop, true, btn);
    btn.setAttribute('aria-expanded','false');

    if(pop._repos){
      window.removeEventListener('scroll', pop._repos);
      window.removeEventListener('resize', pop._repos);
      delete pop._repos;
    }
  }
}
function injectStatusStyles(){
  if(document.getElementById('fp-status-styles')) return;
  const css = `
  .fp-status{display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap;margin-left:8px}
  .fp-status-btn{
    color: #b7b7b7; padding:6px 10px;border:2px solid #e5e7eb;border-radius:9px;background:#fff;
    font-weight:700;cursor:pointer;user-select:none;transition:border-color .15s, color .15s, background .15s
  }
  .fp-status-btn:hover {
    background: linear-gradient(180deg, #e7e7e7, #ffffff);
    box-shadow: var(--shadow-md);
  }
  .fp-status-btn.is-active{ box-shadow:0 0 0 3px rgba(0,0,0,.04) inset; }
  .fp-status-btn[data-val="pending"].is-active  { border-color:#9ca3af; color:#374151; }   /* серый */
  .fp-status-btn[data-val="paid"].is-active     { border-color:#10b981; color:#065f46; }   /* зелёный */
  .fp-status-btn[data-val="declined"].is-active { border-color:#ef4444; color:#7f1d1d; }   /* красный */
  `;
  const st=document.createElement('style');
  st.id='fp-status-styles';
  st.textContent=css;
  document.head.appendChild(st);
}

function statusLabel(val){
  switch(val){
    case 'paid': return t('status_paid');
    case 'declined': return t('status_declined');
    default: return t('status_pending');
  }
}

function buildStatusSelector(token, current='pending', onChange){
  const wrap = document.createElement('div');
  wrap.className = 'fp-status';

  const mk = (val)=>{
    const b=document.createElement('button');
    b.type='button';
    b.className='fp-status-btn';
    b.dataset.val=val;
    b.textContent=statusLabel(val);
    if(val===current) b.classList.add('is-active');
    b.addEventListener('click', async ()=>{
      if(val===current) return;
      // оптимистичная подсветка
      Array.from(wrap.querySelectorAll('.fp-status-btn')).forEach(x=>x.classList.remove('is-active'));
      b.classList.add('is-active');
      try{
        await onChange(val);
        current = val;
      }catch(e){
        // откат при ошибке
        Array.from(wrap.querySelectorAll('.fp-status-btn')).forEach(x=>x.classList.remove('is-active'));
        wrap.querySelector(`.fp-status-btn[data-val="${current}"]`)?.classList.add('is-active');
        toast(t('req_error'));
      }
    });
    return b;
  };

  // порядок: ожидание / оплачено / отказ
  wrap.append(mk('pending'), mk('paid'), mk('declined'));
  return wrap;
}

function relabelStatusSelector(root){
  if(!root) return;
  root.querySelectorAll('.fp-status-btn').forEach(btn=>{
    const v = btn.dataset.val;
    btn.textContent = statusLabel(v);
  });
}




/* ---------- i18n apply ---------- */
function applyI18n(){ document.querySelectorAll('[data-i18n-key]').forEach(el=>{ const k=el.getAttribute('data-i18n-key'); el.textContent=t(k); }); }
const userName = i => `${t('user_word')} ${i}`;

/* ---------- fetch helper ---------- */
function getCookie(name){ const value=`; ${document.cookie}`; const parts=value.split(`; ${name}=`); if(parts.length===2) return parts.pop().split(';').shift(); }
const CSRF=()=>getCookie('csrftoken');
async function api(url,opts={}){ const headers={...(opts.headers||{})}; if(opts.method && opts.method.toUpperCase()!=='GET'){ headers['Content-Type']='application/json'; headers['X-CSRFToken']=CSRF(); } headers['Accept']='application/json'; const r=await fetch(url,{credentials:'same-origin',...opts,headers}); const data=await r.json().catch(()=>({})); if(!r.ok) throw new Error(data?.detail||t('req_error')); return data; }

/* ---------- state ---------- */
const STATE={ catsById:{}, session:null, cat:null };
const LS={
  save(){ if(STATE.session?.id) localStorage.setItem('FP_SESSION_ID',STATE.session.id);
          if(STATE.cat?.id) localStorage.setItem('FP_CATEGORY_ID',STATE.cat.id);
          localStorage.setItem('FP_LANG',CUR_LANG);
          localStorage.setItem('FP_CURRENCY',CURR); },
  load(){ return {sid:localStorage.getItem('FP_SESSION_ID')||'',
                  cid:localStorage.getItem('FP_CATEGORY_ID')||'',
                  lang:localStorage.getItem('FP_LANG')||'en',
                  curr:localStorage.getItem('FP_CURRENCY')||''}; },
  clearSession(){ localStorage.removeItem('FP_SESSION_ID'); localStorage.removeItem('FP_CATEGORY_ID'); }
};

/* ---------- dom helpers ---------- */
function el(tag,attrs={},...kids){ const n=document.createElement(tag);
  Object.entries(attrs||{}).forEach(([k,v])=>{
    if(k==='class') n.className=v;
    else if(k==='dataset') Object.entries(v).forEach(([dk,dv])=>n.dataset[dk]=dv);
    else if(k.startsWith('on')&&typeof v==='function') n.addEventListener(k.slice(2),v);
    else n.setAttribute(k,v);
  });
  kids.forEach(k=> n.append(k));
  return n;
}
function inputRow(labelText,inputEl){ const wrap=el('div',{class:'fp-row'}); wrap.append(el('label',null,labelText),inputEl); return wrap; }

/* labels fallback */
const FIELD_KEY_MAP={
  origin:'field_origin', destination:'field_destination', distance_km:'field_distance_km',
  consumption_per_100km:'field_consumption_per_100km', fuel_price:'field_fuel_price'
};
function fieldLabelFromName(name){ return FIELD_KEY_MAP[name]?t(FIELD_KEY_MAP[name]):name; }
function labelForSchemaField(f){ return (f.label_i18n && typeof f.label_i18n==='object') ? (f.label_i18n[CUR_LANG]||f.label_i18n.en||fieldLabelFromName(f.name)) : fieldLabelFromName(f.name); }

/* ---------- rows ---------- */

// --- helpers: card mask / validation ---
function _digitsOnly(s){ return (s||'').replace(/\D+/g,''); }
function _formatCardValue(raw){
  // максимум 16 цифр, группировка по 4
  const d = _digitsOnly(raw).slice(0,16);
  return d.replace(/(.{4})/g, '$1 ').trim();
}
function _enforceCardMask(input){
  if(!input) return;
  input.setAttribute('inputmode','numeric');         // мобильная цифровая клавиатура
  input.setAttribute('autocomplete','cc-number');    // подсказки браузера
  input.setAttribute('maxlength','19');              // 16 цифр + 3 пробела = 19

  // запрет не-цифр ещё до вставки
  input.addEventListener('beforeinput', (e)=>{
    // разрешаем управление/удаление/вставку без data
    if(e.data && /\D/.test(e.data)) e.preventDefault();
  });

  // нормализуем при вводе
  input.addEventListener('input', ()=>{
    const val = input.value;
    input.value = _formatCardValue(val);
  });

  // аккуратный paste
  input.addEventListener('paste', (e)=>{
    e.preventDefault();
    const txt = (e.clipboardData || window.clipboardData).getData('text') || '';
    input.value = _formatCardValue(txt);
  });
}

function itemRow({label='',amount=''}={}){ 
  const row=el('div',{class:'fp-part-row'});
  const nameInp=el('input',{type:'text',placeholder:t('expense_name'),value:label});
  const amtInp=el('input',{type:'number',step:'0.01',placeholder:t('expense_amount'),value:amount});
  const rm=el('button',{type:'button',class:'btn-secondary',onclick:()=>row.remove()},t('remove'));
  row.append(inputRow(t('expense_name'),nameInp),inputRow(t('expense_amount'),amtInp),rm);
  row._gather=()=>({label:nameInp.value.trim(),amount:amtInp.value!==''?Number(amtInp.value):0});
  return row;
}
function participantRow({name='',share_percent='',payment_method='card',card_masked=''}={}){ 
  const row=el('div',{class:'fp-part-row'});

  const nameInp=el('input',{type:'text',placeholder:t('name_label'),value:name});
  const shareInp=el('input',{type:'number',step:'0.01',placeholder:t('share_placeholder'),value:share_percent});

  const methodSel=el('select');
  [{v:'card',l:t('payment_card')},{v:'cash',l:t('payment_cash')},{v:'other',l:t('payment_other')}].forEach(o=>{
    const opt=el('option',{value:o.v},o.l);
    if(o.v===payment_method) opt.selected=true;
    methodSel.append(opt);
  });

  // поле карточки
  const cardInp=el('input',{
    type:'text',
    placeholder:t('card_mask_label'),
    value:card_masked
  });

  // навешиваем маску/валидацию
  _enforceCardMask(cardInp);

  // собираем строки формы
  const rm=el('button',{type:'button',class:'btn-secondary',onclick:()=>row.remove()},t('remove'));
  const nameRow  = inputRow(t('name_label'),  nameInp);
  const shareRow = inputRow(t('share_label'), shareInp);
  const methodRow= inputRow(t('method_label'),methodSel);
  const cardRow  = inputRow(t('card_mask_label'), cardInp);

  // автоскрытие карточного поля при "cash"
  function updateCardVisibility(){
    cardRow.style.display = (methodSel.value==='cash') ? 'none' : '';
  }
  methodSel.addEventListener('change', updateCardVisibility);
  updateCardVisibility(); // первичная инициализация

  row.append(nameRow, shareRow, methodRow, cardRow, rm);

  // сборщик данных
  row._gather=()=>{
    const digits = _digitsOnly(cardInp.value);             // только цифры
    const masked = digits ? _formatCardValue(digits) : ''; // красиво с пробелами
    return {
      name: nameInp.value.trim() || t('user_word'),
      share_percent: shareInp.value ? parseFloat(shareInp.value) : 0,
      payment_method: methodSel.value,
      // если наличка — карточку не отправляем
      card_masked: (methodSel.value==='cash') ? '' : masked
    };
  };

  return row;
}


/* ---------- render form ---------- */
function resolveEngine(cat){
  if(cat?.input_schema && cat.input_schema.engine) return String(cat.input_schema.engine);
  if(cat?.engine) return String(cat.engine);
  if(cat?.slug==='items') return 'items';
  return 'simple';
}
function isVisible(el){ return !!el && !el.classList.contains('hidden'); }

function renderSessionForm(prefillData=null, prefillParticipants=null){
  const wrap=document.getElementById('session-form'); if(!wrap) return;
  wrap.innerHTML='';
  const engine=resolveEngine(STATE.cat);
  const fields=(STATE.cat?.input_schema?.fields)||[];
  const allowManual=!!STATE.cat?.input_schema?.allow_manual_distance;

  const header=el('div',{class:'fp-session-head'},
    el('h3',null,`${t('cat_title')} `,(STATE.cat?.title_i18n?.[CUR_LANG]||STATE.cat?.title_i18n?.en||STATE.cat?.slug||'')),
    el('button',{type:'button',class:'fp-close',onclick:onCloseSession,title:t('close')},'×')
  );
  const form=el('form',{id:'dyn-form'}); form.addEventListener('submit',e=>e.preventDefault());

  const refs={};
  fields.forEach(f=>{
    const label=labelForSchemaField(f);
    const type=(f.type==='number')?'number':'text';
    const name=f.name;

    // === NEW: placeholder i18n (fallback: placeholder_i18n -> label_i18n -> computed label) ===
    let ph = '';
    if (f.placeholder_i18n && typeof f.placeholder_i18n === 'object') {
      ph = f.placeholder_i18n[CUR_LANG] || f.placeholder_i18n.en || '';
    }
    if (!ph) {
      if (f.label_i18n && typeof f.label_i18n === 'object') {
        ph = f.label_i18n[CUR_LANG] || f.label_i18n.en || '';
      }
    }
    if (!ph) ph = fieldLabelFromName(name);

    let inp = (type==='number')
      ? el('input',{type:'number',step:'0.01',id:`f_${name}`, placeholder: ph})
      : el('input',{type:'text',id:`f_${name}`, placeholder: ph});
    if(prefillData && (name in prefillData)) inp.value=prefillData[name];
    refs[name]=inp;
    form.append(inputRow(label,inp));
  });

  if(engine==='ride' && allowManual){ form.append(el('div',{class:'card'},t('tip_ride'))); }

  // ITEMS block
  let itemsList=null;
  if(engine==='items'){
    const itemsWrap=el('div',{class:'card'});
    const topBar = el('div',{style:'display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap'});
    const title=el('h4',null,t('items_label'));
    const addBtn=el('button',{type:'button',onclick:()=>itemsList.append(itemRow({}))},t('add_expense'));
    topBar.append(title, addBtn);
    itemsList=el('div',{id:'items-list'});
    const preItems=Array.isArray(prefillData?.items)?prefillData.items:[];
    if(preItems.length){ preItems.forEach(it=>itemsList.append(itemRow(it))); } else { itemsList.append(itemRow({}), itemRow({})); }
    itemsWrap.append(topBar,itemsList);
    form.append(itemsWrap);
  }

  // participants
  const partsWrap=el('div',{class:'card'});
  const partsTitle=el('h4',null,t('participants_label'));
  const addBtn=el('button',{type:'button',onclick:()=>{ list.append(participantRow({})); }},t('add_part'));
  const head = el('div',{style:'display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap'}, partsTitle, addBtn);
  const list=el('div',{id:'participants-list'});
  if(Array.isArray(prefillParticipants) && prefillParticipants.length){ prefillParticipants.forEach(p=>list.append(participantRow(p))); }
  else { list.append(participantRow({name:userName(1)}),participantRow({name:userName(2)})); }
  partsWrap.append(head,list);
  form.append(partsWrap);

  const computeBtn=el('button',{type:'button',id:'compute-btn',onclick:onCompute},t('compute'));
  const results=el('div',{id:'results',class:'card'}); results.append(el('div',{id:'results-body'}));

  wrap.append(header,form,computeBtn,results);

  // gatherers
  wrap._gatherData=()=>{
    const d={};
    Object.keys(refs).forEach(k=>{
      const v=refs[k].value;
      if(v==='') return;
      if(!isNaN(v) && v.trim()!=='') d[k]=Number(v); else d[k]=v;
    });
    d.currency = CURR; // always send selected currency

    if(engine==='items'){
      const items=Array.from((itemsList||{children:[]}).children).map(r=>r._gather());
      d.items=items.filter(it=> (it.label && it.label.length) || (typeof it.amount==='number' && !isNaN(it.amount)));
    }
    return d;
  };
  wrap._gatherParticipants=()=> Array.from(list.children).map(row=>row._gather());
}

/* ---------- categories flow ---------- */
async function loadCategories(){
  const grid = document.getElementById('cat-grid'); if(!grid) return;
  const cats = await api('/api/categories/');
  const catsById = {};
  grid.innerHTML = '';

  cats.forEach(c=>{
    catsById[c.id] = c;

    const tTitle = (c.title_i18n?.[CUR_LANG] || c.title_i18n?.en || c.slug || '');
    const tDescr = (c.description_i18n?.[CUR_LANG] || c.description_i18n?.en || '');

    const tile = el('div', {class:'tile'});
    if (c.image_url) tile.classList.add('has-image');
    // контент плитки: две «стороны»: image-face и info-face
    tile.innerHTML = `
      <button type="button" class="tile-info-btn" aria-label="Info" title="i">i</button>
      <div class="tile-face tile-face--image" ${c.image_url ? `style="background-image:url('${c.image_url}')"` : ''}></div>
      <div class="tile-face tile-face--info">
        <strong class="tile-title">${tTitle}</strong>
        <div class="tile-descr">${tDescr}</div>
      </div>
    `;

    // клик по самой плитке — старт сессии
    tile.addEventListener('click', ()=> startSession(c.id));

    // кнопка «i» — только переключает режим (не запускает сессию)
    const infoBtn = tile.querySelector('.tile-info-btn');
    infoBtn.addEventListener('click', (e)=>{
      e.stopPropagation();
      const show = !tile.classList.contains('show-info');
      tile.classList.toggle('show-info', show);
      infoBtn.setAttribute('aria-pressed', show ? 'true' : 'false');
      sessionStorage.setItem(`FP_CAT_TILE_INFO_${c.id}`, show ? '1' : '0');
    });

    // если картинки нет — сразу показываем текст и прячем кнопку
    if(!c.image_url){
      tile.classList.add('show-info');
      infoBtn.style.display = 'none';
    }else{
      // восстановить пользовательский выбор (если уже переключал)
      const persisted = sessionStorage.getItem(`FP_CAT_TILE_INFO_${c.id}`) === '1';
      tile.classList.toggle('show-info', persisted);
      infoBtn.setAttribute('aria-pressed', persisted ? 'true' : 'false');
    }

    grid.appendChild(tile);
  });

  STATE.catsById = catsById;
}


async function startSession(categoryId){
  STATE.cat=STATE.catsById[categoryId];
  const sess=await api('/api/sessions/',{method:'POST',body:JSON.stringify({category:categoryId,lang:CUR_LANG})});
  STATE.session=sess; LS.save();
  const catsEl=document.getElementById('categories'); const sessEl=document.getElementById('session');
  catsEl?.classList.add('hidden'); sessEl?.classList.remove('hidden');
  renderSessionForm();
}

async function resumeIfAny(){
  const catsEl=document.getElementById('categories'); const sessEl=document.getElementById('session'); if(!catsEl||!sessEl) return false;
  const {sid,cid,lang,curr}=LS.load(); CUR_LANG=lang||'en'; if(curr) CURR=curr; updateLangButton(); updateCurrencyButton(); applyI18n();
  if(sid && cid){
    await loadCategories();
    STATE.cat=STATE.catsById[cid];
    try{
      const sess=await api(`/api/sessions/${sid}/`);
      // если в сохранённой сессии есть валюта — восстановим
      if(sess?.data?.currency && CURRENCIES.includes(sess.data.currency)){
        CURR = sess.data.currency; localStorage.setItem('FP_CURRENCY', CURR); updateCurrencyButton();
      }
      STATE.session=sess;
      catsEl.classList.add('hidden'); sessEl.classList.remove('hidden');
      renderSessionForm(sess.data||null, sess.participants||null);
      return true;
    }catch{ LS.clearSession(); }
  }
  catsEl.classList.remove('hidden'); await loadCategories(); return false;
}

/* ---------- language / currency change ---------- */
function onLanguageChanged(newLang){
  if(!newLang) return;
  CUR_LANG=newLang; localStorage.setItem('FP_LANG',CUR_LANG);
  if(!localStorage.getItem('FP_CURRENCY')) CURR = defaultCurrencyForLang(CUR_LANG);
  updateLangButton(); updateCurrencyButton(); applyI18n();

  const catsEl=document.getElementById('categories');
  const sessEl=document.getElementById('session');
  const catsVisible=isVisible(catsEl);
  const sessVisible=isVisible(sessEl);

  if(sessVisible){
    const container=document.getElementById('session-form');
    const data=container?._gatherData ? container._gatherData() : (STATE.session?.data||null);
    const parts=container?._gatherParticipants ? container._gatherParticipants() : (STATE.session?.participants||null);
    renderSessionForm(data,parts);
  }else if(catsVisible){
    loadCategories();
  }else{
    updatePublicI18n();
    refreshPublicStatusLabels();
  }
  LS.save();
}
function onCurrencyChanged(newCur){
  if(!newCur || !CURRENCIES.includes(newCur)) return;
  CURR = newCur; localStorage.setItem('FP_CURRENCY', CURR); updateCurrencyButton();

  const catsEl=document.getElementById('categories');
  const sessEl=document.getElementById('session');
  const catsVisible=isVisible(catsEl);
  const sessVisible=isVisible(sessEl);

  if(sessVisible){
    const container=document.getElementById('session-form');
    const data=container?._gatherData ? container._gatherData() : (STATE.session?.data||null);
    const parts=container?._gatherParticipants ? container._gatherParticipants() : (STATE.session?.participants||null);
    renderSessionForm(data,parts);
  } else if(!catsVisible){
    updatePublicI18n();
  }
  LS.save();
}

/* ---------- compute ---------- */
async function onCompute(){
  const container=document.getElementById('session-form');
  const btn=document.getElementById('compute-btn');
  if(!container || !btn) return;

  btn.disabled=true;
  try{
    const engine=resolveEngine(STATE.cat);
    const data=container._gatherData();
    const participants=container._gatherParticipants().filter(p=> p.name.trim().length);

    if(participants.length===0){ toast(t('need_participant')); btn.disabled=false; return; }
    if(engine==='ride'){
      const hasAddr=(!!data.origin && !!data.destination);
      const hasManual=(typeof data.distance_km==='number' && data.distance_km>0);
      if(!hasAddr && !hasManual){ toast(t('need_distance')); btn.disabled=false; return; }
    }else if(engine==='items'){
      const items=(data.items||[]).filter(it=> typeof it.amount==='number' && it.amount>0);
      const sum=items.reduce((s,it)=> s+(Number(it.amount)||0),0);
      if(!items.length || sum<=0){ toast(t('need_items')); btn.disabled=false; return; }
    }


    // save session data + lang (currency уже в data)
    await api(`/api/sessions/${STATE.session.id}/`,{method:'PATCH',body:JSON.stringify({data,lang:CUR_LANG})});

    // sync participants
    const existing=await api(`/api/sessions/${STATE.session.id}/participants/`);
    for(const p of existing){ await api(`/api/sessions/${STATE.session.id}/participants/${p.id}/`,{method:'DELETE'}); }
    for(const p of participants){ await api(`/api/sessions/${STATE.session.id}/participants/`,{method:'POST',body:JSON.stringify(p)}); }

    // compute + links
    const computed=await api(`/api/sessions/${STATE.session.id}/compute/`,{method:'POST'});
    const links=await api(`/api/sessions/${STATE.session.id}/links/`,{method:'POST'});

    // render results
    const byId={}; (computed.participants||[]).forEach(p=>{ byId[p.id]=p; });
    const rs=document.getElementById('results-body'); rs.innerHTML='';
    const meta=computed.result||{};
    const ccy = meta.currency || CURR;

    // Total
    rs.append(el('div',null,`${t('total_cost_label')}: ${fmtMoney(meta.total_cost ?? 0, ccy)}`));

    // engine meta
    if(engine==='ride' && typeof meta.distance_km!=='undefined'){
      rs.append(el('div',null,`${t('distance_label')}: ${meta.distance_km} ${t('km_unit')}`));
    }
    if(engine==='restaurant'){
      const frag=document.createDocumentFragment();
      if(typeof meta.subtotal!=='undefined') frag.append(el('div',null,`${t('subtotal_label')}: ${fmtMoney(meta.subtotal, ccy)}`));
      if(typeof meta.tax!=='undefined') frag.append(el('div',null,`${t('tax_label')}: ${fmtMoney(meta.tax, ccy)}`));
      if(typeof meta.service!=='undefined') frag.append(el('div',null,`${t('service_fee_label')}: ${fmtMoney(meta.service, ccy)}`));
      if(typeof meta.tip!=='undefined') frag.append(el('div',null,`${t('tip_label')}: ${fmtMoney(meta.tip, ccy)}`));
      if(typeof meta.discount!=='undefined') frag.append(el('div',null,`${t('discount_label')}: ${fmtMoney(meta.discount, ccy)}`));
      rs.append(frag);
    }
    if(engine==='items'){
      if(Array.isArray(meta.items) && meta.items.length){
        const listWrap = el('div',{class:'card'});
        const title = el('div', {style:'font-weight:700;margin-bottom:6px'}, t('items_label'));
        const ul = el('ul', {style:'margin:6px 0 0 16px'});
        meta.items.forEach(it=>{
          const li = document.createElement('li');
          li.textContent = `${it.label || '-'} — ${fmtMoney(it.amount, ccy)}`;
          ul.appendChild(li);
        });
        listWrap.append(title, ul);
        rs.append(listWrap);
      }
      const frag=document.createDocumentFragment();
      if(typeof meta.items_sum!=='undefined') frag.append(el('div',null,`${t('items_sum_label')}: ${fmtMoney(meta.items_sum, ccy)}`));
      if(typeof meta.items_count!=='undefined') frag.append(el('div',null,`${t('items_count_label')}: ${meta.items_count}`));
      rs.append(frag);
    }
    if (engine === 'utilities') {
  // сводка по деньгам
  if (meta.breakdown && typeof meta.breakdown === 'object') {
    const card = el('div', {class:'card', style:'margin:10px 0 0'});
    const grid = el('div', {class:'grid', style:'grid-template-columns:1fr auto;gap:8px'});
Object.entries(meta.breakdown).forEach(([k, v])=>{
  const label = prettyUtil(k); // <— локаль!
  grid.append(el('div', null, label));
  grid.append(el('div', {style:'text-align:right'}, fmtMoney(v, ccy)));
});
    card.append(grid);
    rs.append(card);
  }

  // пояснения/формулы
  if (meta.details && typeof meta.details === 'object') {
    const card = el('div', {class:'card', style:'margin:10px 0 0'});
    const title = el('h4', {'data-i18n-key':'details_label'}, t('details_label'));
    const box = el('div', {style:'display:flex;flex-direction:column;gap:6px'});

    Object.entries(meta.details).forEach(([name, det])=>{
const label = prettyUtil(name); // <— локаль для имени статьи
if (det && !det.is_direct) {
  // Единицы — через i18n (kWh / m³)
  const unit = unitI18n(det.unit);
  const line = `${label}: ${det.prev} → ${det.curr} (Δ = ${det.consumption} ${unit}) × ${det.tariff} = ${fmtMoney(det.cost, ccy)}`;
  box.append(el('div', null, line));
} else if (det) {
  const line = `${label}: ${fmtMoney(det.cost, ccy)}`;
  box.append(el('div', null, line));
}
    });

    card.append(title, box);
    rs.append(card);
  }
}


    // links
// links (без статуса)
const list=el('div',{style:'margin-top:10px'});
links.forEach(l=>{
  const p=byId[l.participant]||{};
  const amt = p.amount_due ?? 0;
  const url=`${location.origin}/p/${l.token}/`;
  const copyBtn=el('button',{type:'button',class:'btn-secondary',onclick:()=>copyToClipboard(url)},t('share'));
  const row=el('div',{class:'fp-link-row'},
    el('strong',null,p.name||t('user_word')),
    document.createTextNode(` — ${fmtMoney(amt, ccy)}  `),
    el('a',{href:url,target:'_blank',class:'fp-link'},`${t('link')}`),
    copyBtn
  );
  list.append(row);
});
rs.append(list);


  }catch(err){
    toast(err.message||t('req_error'));
  }finally{ btn.disabled=false; }
}

/* ---------- close / public ---------- */
function onCloseSession(){
  LS.clearSession(); STATE.session=null; STATE.cat=null;
  const sessEl=document.getElementById('session'); const catsEl=document.getElementById('categories');
  if(sessEl) sessEl.classList.add('hidden');
  if(catsEl){ catsEl.classList.remove('hidden'); loadCategories(); }
}

function updatePublicI18n(){
  applyI18n(); updateLangButton(); updateCurrencyButton();

  // Локализация метода оплаты
  const methodVal=document.getElementById('method_val');
  if(methodVal){
    const raw=(methodVal.dataset.method||'').toLowerCase();
    const map={card:t('payment_card'),cash:t('payment_cash'),other:t('payment_other')};
    methodVal.textContent=map[raw]||raw;
  }

  // Заголовок категории по i18n JSON
// Заголовок категории по i18n JSON
const catEl = document.getElementById('category_title');
if (catEl) {
  const raw = catEl.getAttribute('data-i18n-json') || '{}';
  let dict = {};
  try {
    dict = JSON.parse(raw);
  } catch {
    try { dict = JSON.parse(raw.replace(/'/g, '"')); } catch { dict = {}; }
  }
  const l1 = CUR_LANG || 'en';
  const l2 = l1.slice(0,2);
  const next = dict[l1] || dict[l2] || dict.en || Object.values(dict)[0] || catEl.textContent;
  if (next) catEl.textContent = next;
}


  // ✅ Форматируем ВСЕ суммы по выбранной валюте
  // Берём ccy из data-currency на узле (предпочтительно result.currency),
  // иначе используем текущую выбранную валюту CURR.
  document.querySelectorAll('.fp-money').forEach(el=>{
    const rawVal = (el.dataset.value ?? el.textContent ?? '').toString().replace(',','.');
    const val = parseFloat(rawVal);
    if(!isNaN(val)){
      const ccy = el.dataset.currency || CURR;
      el.textContent = fmtMoney(val, ccy);
    }
  });
}


function bindPublicCopyButtons(){
  // Любая кнопка с data-copy копирует своё содержимое
  document.querySelectorAll('[data-copy]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const val = btn.getAttribute('data-copy') || '';
      if(!val) return;
      try{
        await navigator.clipboard.writeText(val);
        toast(t('copied'));
      }catch(_){
        // фолбэк
        const ta=document.createElement('textarea');
        ta.style.position='absolute'; ta.style.left='-9999px'; ta.value=val;
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
        toast(t('copied'));
      }
    });
  });
}
function getPublicTokenFromURL(){
  // /p/<uuid>[/]
  const m = (location.pathname||'').match(/\/p\/([0-9a-fA-F-]{36})\/?$/);
  return m ? m[1] : '';
}

async function mountPublicStatus(){
  injectStatusStyles();

  const host = document.getElementById('status-mount');
  if(!host) return; // нет места — выходим

  // 1) определить токен
  let token = host.dataset.token || getPublicTokenFromURL();
  if(!token) return;

  // 2) начальный статус (если сервер не отдал — default)
  let current = (host.dataset.initStatus || 'pending').toLowerCase();
  if(!['pending','paid','declined'].includes(current)) current = 'pending';

  // 3) вставить селектор
  host.innerHTML = '';
  const selector = buildStatusSelector(token, current, async (nextVal)=>{
    await api(`/api/links/${token}/`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextVal })
    });
    // можно всплывашку
    // toast(statusLabel(nextVal));
  });
  host.appendChild(selector);
}

function refreshPublicStatusLabels(){
  const host = document.getElementById('status-mount');
  if(!host) return;
  relabelStatusSelector(host);
}



/* ---------- clipboard / toast ---------- */
async function copyToClipboard(text){
  try{ await navigator.clipboard.writeText(text); toast(t('copied')); }
  catch(_){
    const ta=el('textarea',{style:'position:absolute;left:-9999px;top:-9999px;'}); ta.value=text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove(); toast(t('copied'));
  }
}
let toastTimer=null;
function toast(msg){
  let tEl=document.getElementById('fp-toast');
  if(!tEl){ tEl=el('div',{id:'fp-toast',class:'fp-toast'}); document.body.appendChild(tEl); }
  tEl.textContent=msg; tEl.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=> tEl.classList.remove('show'),1600);
}

/* ---------- bootstrap ---------- */
document.addEventListener('DOMContentLoaded', async ()=>{
  initLangUI();
  mountCurrencyUI();
  applyI18n();
  updateCurrencyButton();
  injectStatusStyles();

  const isIndex=!!document.getElementById('categories');
  if(isIndex){ await resumeIfAny(); }
  else{ updatePublicI18n(); bindPublicCopyButtons(); await mountPublicStatus(); }
});
