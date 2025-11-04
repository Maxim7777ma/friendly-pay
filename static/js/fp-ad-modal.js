// static/js/fp-ad-modal.js
// Полноэкранная модалка с центром под рекламу Google.
// Открывается на каждый заход/обновление. Закрывается крестиком, кликом по фону и Esc.
// Доступность: корректно использует aria-modal, inert и управление фокусом.

(function(){
  'use strict';

  // ===== Конфиг =====
  // Можно задать из шаблона ДО подключения файла:
  // <script>window.FP_ADSENSE={client:'ca-pub-XXXX', slot:'YYYY'};</script>
  const ADSENSE = Object.assign(
    { client: 'ca-pub-XXXX', slot: 'YYYY' }, // замени на свои
    (window.FP_ADSENSE || {})
  );

  // Не создаём второй раз
  if (document.getElementById('fp-ad-modal')) return;

  // ===== Стили =====
  const style = document.createElement('style');
  style.id = 'fp-ad-modal-style';
  style.textContent = `
  #fp-ad-modal{position:fixed; inset:0; z-index:999999; display:none;}
  #fp-ad-modal[aria-hidden="false"]{display:block;}
  #fp-ad-modal .fp-backdrop{position:absolute; inset:0; background:rgba(0,0,0,.5);}
  #fp-ad-modal .fp-dialog{
    position:absolute; inset:0; margin:auto;
    width:min(900px,92vw); height:min(600px,86vh);
    background:#fff; border-radius:16px;
    box-shadow:0 20px 60px rgba(0,0,0,.25);
    display:flex; flex-direction:column; overflow:hidden;
  }
  #fp-ad-modal .fp-close{
    position:absolute; top:12px; right:12px;
    width:40px; height:40px; border-radius:9999px;
    border:none; background:none; cursor:pointer;
    box-shadow:0 2px 10px rgba(0,0,0,.15);
    font-size:22px; line-height:40px; font-weight:700;
  }
  #fp-ad-modal .fp-close:after{ content:'×'; display:block; color:#000; }

  /* Чёрное фокус-кольцо */
  #fp-ad-modal .fp-close{ outline: none; }
  #fp-ad-modal .fp-close:focus,
  #fp-ad-modal .fp-close:focus-visible{
    outline: 0;
    box-shadow: 0 0 8px 1px #000, 0 2px 10px rgba(0, 0, 0, .15);
  }
  #fp-ad-modal .fp-close:focus:not(:focus-visible){
    box-shadow: 0 2px 10px rgba(0,0,0,.15);
  }
  #fp-ad-modal .fp-close::-moz-focus-inner{ border:0; }

  #fp-ad-modal .fp-header{ padding:16px 52px 8px 20px; font-weight:700; font-size:16px; }
  #fp-ad-modal .fp-body{ flex:1; display:grid; place-items:center; padding:16px; }
  #fp-ad-modal .fp-slot{
    width:100%; max-width:728px; min-height:90px;
    display:flex; align-items:center; justify-content:center;
    border:1px dashed #e5e7eb; border-radius:12px;
  }
  @media (max-width:560px){
    #fp-ad-modal .fp-dialog{ height:min(520px,92vh); }
  }
  `;
  document.head.appendChild(style);

  // ===== Разметка =====
  const modal = document.createElement('div');
  modal.id = 'fp-ad-modal';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-hidden','true'); // скрыто по умолчанию
  modal.setAttribute('inert','');           // и не фокусируется до открытия
  modal.innerHTML = `
    <div class="fp-backdrop" data-close="1"></div>
    <div class="fp-dialog" role="document" aria-label="Advertisement">
      <button class="fp-close" aria-label="Close"></button>
      <div class="fp-header"></div>
      <div class="fp-body">
        <div class="fp-slot">
          <div id="fp-ad-slot"></div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  // Фокус-парковка (куда увести фокус при закрытии, если некуда возвращать)
  const focusParking = document.createElement('div');
  focusParking.id = 'fp-focus-parking';
  focusParking.tabIndex = -1;
  focusParking.style.position = 'fixed';
  focusParking.style.left = '-9999px';
  focusParking.style.top  = '0';
  document.body.appendChild(focusParking);

  // Куда вернуть фокус после закрытия
  let previouslyFocused = null;

  // ===== Помощники =====
  const disablePageScroll = ()=>{
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  };
  const enablePageScroll = ()=>{
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  };

  const setHidden = (hidden)=>{
    if (hidden){
      modal.setAttribute('aria-hidden','true');
      modal.setAttribute('inert','');
    }else{
      modal.removeAttribute('inert');
      modal.setAttribute('aria-hidden','false');
    }
  };

  const focusablesSelector = [
    'a[href]','area[href]',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])','textarea:not([disabled])',
    'button:not([disabled])',
    'iframe','audio[controls]','video[controls]',
    '[contenteditable]',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  const getFocusable = ()=>{
    const list = Array.from(modal.querySelectorAll(focusablesSelector));
    return list.filter(el => el.offsetParent !== null || el === document.activeElement);
  };

  const onKeydown = (e)=>{
    if (modal.getAttribute('aria-hidden') === 'true') return;

    if (e.key === 'Escape'){
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'Tab'){
      const nodes = getFocusable();
      if (!nodes.length){ e.preventDefault(); return; }
      const first = nodes[0];
      const last  = nodes[nodes.length - 1];
      // Трап фокуса
      if (e.shiftKey){
        if (document.activeElement === first || !modal.contains(document.activeElement)){
          e.preventDefault(); last.focus();
        }
      } else {
        if (document.activeElement === last){
          e.preventDefault(); first.focus();
        }
      }
    }
  };

  // ===== Открыть/закрыть =====
  const open = ()=>{
    // запоминаем текущий фокус до открытия
    previouslyFocused = (document.activeElement instanceof HTMLElement) ? document.activeElement : null;

    setHidden(false);
    disablePageScroll();

    // Фокус на крестик
    const btn = modal.querySelector('.fp-close');
    if (btn){ try{ btn.focus({preventScroll:true}); }catch(_){} }

    document.addEventListener('keydown', onKeydown, true);

    renderAd();
  };

  const close = ()=>{
    // 1) уводим фокус ВНЕ скрываемого дерева
    const restore = (previouslyFocused
                     && previouslyFocused.isConnected
                     && !modal.contains(previouslyFocused))
                    ? previouslyFocused
                    : focusParking;
    try{ restore.focus({preventScroll:true}); }catch(_){}

    // 2) делаем модалку невидимой и нефокусируемой
    setHidden(true);
    enablePageScroll();

    document.removeEventListener('keydown', onKeydown, true);

    // 3) убираем фокус с парковки, чтобы не «залипало»
    setTimeout(()=>{ try{ focusParking.blur(); }catch(_){ } }, 0);
  };

  // Клики по фону — закрыть
  modal.addEventListener('click', (e)=>{
    if (e.target && e.target.dataset && e.target.dataset.close) close();
  });
  // Клик по кресту — закрыть
  modal.querySelector('.fp-close')?.addEventListener('click', (e)=>{
    e.preventDefault();
    close();
  });

  // ===== Рендер рекламы (AdSense) =====
  function renderAd(){
    const slot = document.getElementById('fp-ad-slot');
    if(!slot) return;
    slot.innerHTML = '';

    // вставляем контейнер AdSense
    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', ADSENSE.client);
    ins.setAttribute('data-ad-slot', ADSENSE.slot);
    ins.setAttribute('data-ad-format', 'auto');
    ins.setAttribute('data-full-width-responsive', 'true');
    slot.appendChild(ins);

    // инициируем показ (если скрипт подключен на странице)
    try{ (window.adsbygoogle = window.adsbygoogle || []).push({}); }catch(_){}
  }

  // ===== Открывать на каждом визите =====
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', open);
  } else {
    open();
  }

  // Экспорт для отладки
  window.FPAdModal = { open, close, el: modal };
})();
