(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ヘッダー / トップへ戻る ---------- */
  const header = $('#header'), totop = $('#totop');
  if (totop) {
    totop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  }

  /* ---------- ハンバーガーメニュー ---------- */
  const burger = $('#burger'), drawer = $('#drawer'), overlay = $('#overlay');
  if (burger && drawer && overlay) {
    const setMenu = (open) => {
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      drawer.setAttribute('aria-hidden', !open);
      drawer.classList.toggle('is-open', open);
      document.body.classList.toggle('is-locked', open);
      if (open) {
        overlay.hidden = false;
        requestAnimationFrame(() => overlay.classList.add('is-show'));
        const drawerClose = $('#drawerClose');
        if (drawerClose) drawerClose.focus();
      } else {
        overlay.classList.remove('is-show');
        setTimeout(() => { if (!drawer.classList.contains('is-open')) overlay.hidden = true; }, 300);
        burger.focus({ preventScroll: true });
      }
    };
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    const drawerClose = $('#drawerClose');
    if (drawerClose) drawerClose.addEventListener('click', () => setMenu(false));
    overlay.addEventListener('click', () => setMenu(false));
    $$('a', drawer).forEach(a => a.addEventListener('click', () => setMenu(false)));
    drawer.setAttribute('aria-hidden', 'true');
  }

  /* ---------- スライドショー ---------- */
  const slides = $$('.slide');
  const hero = $('.hero');
  if (slides.length > 0 && hero) {
    const INTERVAL = 6000;
    const now = $('#slideNow'), bar = $('#slideBar');
    let cur = 0, timer = null, started = 0, paused = false;
    const slideTotal = $('#slideTotal');
    if (slideTotal) slideTotal.textContent = String(slides.length).padStart(2, '0');

    const go = (n) => {
      slides[cur].classList.remove('is-active');
      cur = (n + slides.length) % slides.length;
      slides[cur].classList.add('is-active');
      if (now) now.textContent = String(cur + 1).padStart(2, '0');
      started = performance.now();
    };
    const tick = (t) => {
      if (!paused && !reduce && bar) {
        const p = Math.min((t - started) / INTERVAL, 1);
        bar.style.width = p * 100 + '%';
        if (p >= 1) go(cur + 1);
      }
      timer = requestAnimationFrame(tick);
    };
    started = performance.now();
    timer = requestAnimationFrame(tick);

    $$('[data-slide]').forEach(b => b.addEventListener('click', () => go(cur + (b.dataset.slide === 'next' ? 1 : -1))));
    const pause = (v) => { 
      paused = v; 
      if (!v && bar) started = performance.now() - (parseFloat(bar.style.width) || 0) / 100 * INTERVAL; 
    };
    hero.addEventListener('mouseenter', () => pause(true));
    hero.addEventListener('mouseleave', () => pause(false));
    hero.addEventListener('focusin', () => pause(true));
    hero.addEventListener('focusout', () => pause(false));
    let sx = null;
    hero.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', e => {
      if (sx === null) return;
      const d = e.changedTouches[0].clientX - sx;
      if (Math.abs(d) > 50) go(cur + (d < 0 ? 1 : -1));
      sx = null;
    });
    document.addEventListener('visibilitychange', () => pause(document.hidden));
  }

  /* ---------- 商品スライダー ---------- */
  const list = $('#productList');
  if (list) {
    $$('[data-scroll]').forEach(b => b.addEventListener('click', () => {
      const card = $('.card', list);
      if (card) {
        const w = card.offsetWidth;
        list.scrollBy({ left: w * Number(b.dataset.scroll), behavior: reduce ? 'auto' : 'smooth' });
      }
    }));
  }

  /* ---------- パララックス ---------- */
  const pItems = $$('[data-parallax]').map(el => ({ el, speed: parseFloat(el.dataset.parallax) }));
  let ticking = false;
  const parallax = () => {
    const vh = innerHeight;
    pItems.forEach(({ el, speed }) => {
      const parent = el.parentElement;
      if (!parent) return;
      const host = parent.getBoundingClientRect();
      if (host.bottom < -100 || host.top > vh + 100) return;
      const offset = (host.top + host.height / 2 - vh / 2) * speed;
      el.style.transform = `translate3d(0,${(-offset).toFixed(1)}px,0)`;
    });
    ticking = false;
  };
  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', scrollY > 40);
    if (totop) totop.classList.toggle('is-show', scrollY > 600);
    if (!reduce && !ticking) { ticking = true; requestAnimationFrame(parallax); }
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 商品データ定義 ---------- */
  const products = {
    nankou: {
      name: '紀州南高梅酒', price: 1650,
      lead: '梅本来の豊かな香りと、まろやかな甘みを。',
      desc: '和歌山の南高梅だけを使い、梅の香りをそのまま閉じ込めました。すっきりとした甘みと穏やかな酸味のバランスがよく、初めての一本にも、毎日の晩酌にも向く定番の味わいです。',
      images: ['img/h.png'], accent: '#b9852b', stage: '#f6ead0',
      taste: [['甘み', 3], ['酸味', 3], ['コク', 2]],
      specs: [['容量', '720ml'], ['アルコール度数', '12度'], ['原材料', '梅(和歌山県産)、砂糖、醸造アルコール'], ['おすすめの飲み方', 'ロック / ソーダ割り']]
    },
    jukusei: {
      name: '熟成梅酒', price: 2200,
      lead: '時間を重ねた、深みのある味わい。',
      desc: 'じっくりと時間をかけて熟成させ、まろやかでコクのある味わいに仕上げました。琥珀色の深い色合いと、とろりとした口当たりを、ゆっくり過ごす夜のお供にどうぞ。',
      images: ['img/i.png'], accent: '#7a3a22', stage: '#ecd9c6',
      taste: [['甘み', 4], ['酸味', 2], ['コク', 5]],
      specs: [['容量', '720ml'], ['アルコール度数', '14度'], ['原材料', '梅(和歌山県産)、砂糖、醸造アルコール'], ['おすすめの飲み方', 'ストレート / ロック / お湯割り']]
    },
    hachimitsu: {
      name: 'はちみつ梅酒', price: 1870,
      lead: 'はちみつのやさしい甘さが広がる一杯。',
      desc: 'はちみつのやわらかな甘さと梅の爽やかな香りが調和した、飲みやすい梅酒です。梅酒が初めての方や、食後のデザート代わりにもおすすめです。',
      images: ['img/j.png'], accent: '#c27a2c', stage: '#fbe9c9',
      taste: [['甘み', 5], ['酸味', 2], ['コク', 3]],
      specs: [['容量', '720ml'], ['アルコール度数', '10度'], ['原材料', '梅(和歌山県産)、はちみつ、砂糖、醸造アルコール'], ['おすすめの飲み方', 'ソーダ割り / 牛乳割り / ロック']]
    },
    gift: {
      name: '梅酒ギフトセット', price: 3850,
      lead: '大切な人へ、特別な贈り物を。',
      desc: '紀州南高梅酒と熟成梅酒を詰め合わせた、贈り物向けのセットです。飲み比べも楽しめます。誕生日や記念日、お祝いの席にどうぞ。',
      images: ['img/k.jpg'], accent: '#8a3a2e', stage: '#f2ddd5',
      set: [['紀州南高梅酒', 'img/h.png'], ['熟成梅酒', 'img/i.png']],
      specs: [['セット内容', '紀州南高梅酒 720ml ×1、熟成梅酒 720ml ×1'], ['包装', '専用化粧箱入り'], ['のし・メッセージ', '対応可(ご注文時にお知らせください)'], ['おすすめの用途', '誕生日 / 記念日 / お祝い']]
    }
  };

  /* ---------- 商品モーダル ---------- */
  const modal = $('#modal');
  let current = null, qty = 1;
  if (modal) {
    const box = $('.modal__box', modal), qNum = $('#qNum'), msg = $('#mMsg');
    let lastFocus = null;

    const setQty = (n) => { 
      qty = Math.max(1, Math.min(99, n)); 
      if (qNum) qNum.textContent = qty; 
    };

    const setImage = (i) => {
      const img = $('#mImg');
      if (img && current && current.images[i]) {
        img.src = current.images[i];
        img.alt = current.name;
        $$('#mThumbs button').forEach((b, k) => b.setAttribute('aria-current', k === i));
      }
    };

    const extraHTML = (p) => {
      if (p.taste) {
        return `<h4>味わいの目安</h4><ul class="taste">${p.taste.map(([label, v]) =>
          `<li><span>${label}</span><i role="img" aria-label="${label} ${v} / 5">${
            Array.from({ length: 5 }, (_, k) => `<b${k < v ? ' class="on"' : ''}></b>`).join('')}</i></li>`).join('')}</ul>`;
      }
      if (p.set) {
        return `<h4>セット内容</h4><ul class="setlist">${p.set.map(([name, src]) =>
          `<li><img src="${src}" alt=""><span>${name}</span></li>`).join('')}</ul>`;
      }
      return '';
    };

    const openModal = (id) => {
      const p = products[id]; 
      if (!p) return;
      current = p; 
      lastFocus = document.activeElement; 
      if (msg) msg.textContent = '';
      modal.dataset.product = id;
      box.style.setProperty('--accent', p.accent);
      box.style.setProperty('--stage', p.stage);
      
      const mTitle = $('#mTitle'); if (mTitle) mTitle.textContent = p.name;
      const mLead = $('#mLead'); if (mLead) mLead.textContent = p.lead;
      const mPrice = $('#mPrice'); if (mPrice) mPrice.textContent = '¥' + p.price.toLocaleString();
      const mDesc = $('#mDesc'); if (mDesc) mDesc.textContent = p.desc;
      const mExtra = $('#mExtra'); if (mExtra) mExtra.innerHTML = extraHTML(p);
      const mSpec = $('#mSpec'); if (mSpec) mSpec.innerHTML = p.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
      
      const thumbs = $('#mThumbs');
      if (thumbs) {
        thumbs.hidden = p.images.length < 2;
        thumbs.innerHTML = p.images.map((src, i) =>
          `<li><button type="button" aria-label="画像${i + 1}"><img src="${src}" alt=""></button></li>`).join('');
        $$('#mThumbs button').forEach((b, i) => b.addEventListener('click', () => setImage(i)));
      }
      setImage(0); 
      setQty(1);
      box.scrollTop = 0;
      modal.hidden = false;
      document.body.classList.add('is-locked');
      const closeBtn = $('.modal__close', modal);
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove('is-locked');
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };

    $$('.card').forEach(card => {
      const open = () => openModal(card.dataset.id);
      card.addEventListener('click', open);
      const cardBtn = $('.card__btn', card);
      if (cardBtn) cardBtn.addEventListener('click', e => { e.stopPropagation(); open(); });
    });

    $$('[data-close]', modal).forEach(el => el.addEventListener('click', closeModal));
    
    const qMinus = $('#qMinus');
    if (qMinus) qMinus.addEventListener('click', () => setQty(qty - 1));
    
    const qPlus = $('#qPlus');
    if (qPlus) qPlus.addEventListener('click', () => setQty(qty + 1));

    // カート機能との連携のためにグローバル関数・イベントを公開
    window._currentProduct = () => ({ current, qty, msg });
  }

  /* ---------- 梅酒の楽しみ方モーダル ---------- */
  const enjoyModal = $('#enjoyModal');
  const openEnjoyBtn = $('#openEnjoyModal');
  if (enjoyModal && openEnjoyBtn) {
    let enjoyLastFocus = null;

    const openEnjoyModal = (e) => {
      if (e) e.preventDefault();
      enjoyLastFocus = document.activeElement;
      enjoyModal.hidden = false;
      document.body.classList.add('is-locked');
      const closeEnjoyBtn = $('.modal__close', enjoyModal);
      if (closeEnjoyBtn) closeEnjoyBtn.focus();
    };

    const closeEnjoyModal = () => {
      enjoyModal.hidden = true;
      document.body.classList.remove('is-locked');
      if (enjoyLastFocus) enjoyLastFocus.focus({ preventScroll: true });
    };

    openEnjoyBtn.addEventListener('click', openEnjoyModal);
    $$('[data-close-enjoy]', enjoyModal).forEach(el => el.addEventListener('click', closeEnjoyModal));
  }

  /* ---------- ショッピングカート機能 ---------- */
  const cartModal = $('#cartModal');
  if (cartModal) {
    // ページを移動してもカートが残るよう localStorage に保存
    const CART_KEY = 'kishuCart';
    let cartItems = {}; // { id: count }
    try { cartItems = JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (_) { cartItems = {}; }
    const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cartItems)); } catch (_) {} };
    const cartList = $('#cartList');
    const cartTotal = $('#cartTotal');
    const cartEmpty = $('#cartEmpty');
    const cartSummary = $('#cartSummary');

    const updateCartBadge = () => {
      saveCart();
      const totalCount = Object.values(cartItems).reduce((sum, q) => sum + q, 0);
      $$('[data-cart-count]').forEach(e => e.textContent = totalCount);
    };

    const renderCartModal = () => {
      const keys = Object.keys(cartItems);
      if (!cartList) return;
      cartList.innerHTML = '';

      if (keys.length === 0) {
        if (cartEmpty) cartEmpty.hidden = false;
        if (cartSummary) cartSummary.hidden = true;
        return;
      }

      if (cartEmpty) cartEmpty.hidden = true;
      if (cartSummary) cartSummary.hidden = false;

      let total = 0;

      keys.forEach(id => {
        const p = products[id];
        if (!p) return;

        const count = cartItems[id];
        total += p.price * count;

        const li = document.createElement('li');
        li.className = 'cart-item';
        li.innerHTML = `
          <div class="cart-item__img"><img src="${p.images[0]}" alt="${p.name}"></div>
          <div class="cart-item__info">
            <h4>${p.name}</h4>
            <p class="cart-item__price">¥${p.price.toLocaleString()} (税込)</p>
          </div>
          <div class="cart-item__controls">
            <div class="qty">
              <button type="button" class="btn-qty-minus" data-id="${id}" aria-label="減らす">−</button>
              <output>${count}</output>
              <button type="button" class="btn-qty-plus" data-id="${id}" aria-label="増やす">+</button>
            </div>
            <button type="button" class="cart-item__remove" data-id="${id}" aria-label="削除">削除</button>
          </div>
        `;
        cartList.appendChild(li);
      });

      if (cartTotal) cartTotal.textContent = '¥' + total.toLocaleString();

      $$('.btn-qty-minus', cartList).forEach(b => b.addEventListener('click', () => changeCartQty(b.dataset.id, -1)));
      $$('.btn-qty-plus', cartList).forEach(b => b.addEventListener('click', () => changeCartQty(b.dataset.id, 1)));
      $$('.cart-item__remove', cartList).forEach(b => b.addEventListener('click', () => removeCartItem(b.dataset.id)));
    };

    const changeCartQty = (id, delta) => {
      if (cartItems[id]) {
        cartItems[id] += delta;
        if (cartItems[id] <= 0) delete cartItems[id];
        updateCartBadge();
        renderCartModal();
      }
    };

    const removeCartItem = (id) => {
      delete cartItems[id];
      updateCartBadge();
      renderCartModal();
    };

    let cartLastFocus = null;
    const openCartModal = (e) => {
      if (e) e.preventDefault();
      cartLastFocus = document.activeElement;
      renderCartModal();
      cartModal.hidden = false;
      document.body.classList.add('is-locked');
      const closeCartBtn = $('.modal__close', cartModal);
      if (closeCartBtn) closeCartBtn.focus();
    };

    const closeCartModal = () => {
      cartModal.hidden = true;
      document.body.classList.remove('is-locked');
      if (cartLastFocus) cartLastFocus.focus({ preventScroll: true });
    };

    $$('.cart-btn, .floatcart, .drawer__cart').forEach(btn => {
      btn.addEventListener('click', openCartModal);
    });

    updateCartBadge(); // 読み込み時に保存済みの件数を表示

    $$('[data-close-cart]', cartModal).forEach(el => el.addEventListener('click', closeCartModal));

    const addCartBtn = $('#addCart');
    if (addCartBtn) {
      addCartBtn.addEventListener('click', () => {
        if (window._currentProduct) {
          const { current, qty, msg } = window._currentProduct();
          if (current && modal) {
            const id = modal.dataset.product;
            cartItems[id] = (cartItems[id] || 0) + qty;
            updateCartBadge();
            if (msg) msg.textContent = `${current.name}を${qty}点カートに入れました`;
          }
        }
      });
    }
  }

  /* ---------- キーボードアクセシビリティ (共通Esc / Tabトラップ) ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && !modal.hidden) {
        modal.hidden = true;
        document.body.classList.remove('is-locked');
      } else if (enjoyModal && !enjoyModal.hidden) {
        enjoyModal.hidden = true;
        document.body.classList.remove('is-locked');
      } else if (cartModal && !cartModal.hidden) {
        cartModal.hidden = true;
        document.body.classList.remove('is-locked');
      } else if (drawer && drawer.classList.contains('is-open')) {
        const burgerEl = $('#burger');
        if (burgerEl) burgerEl.setAttribute('aria-expanded', 'false');
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-locked');
        if (overlay) {
          overlay.classList.remove('is-show');
          setTimeout(() => overlay.hidden = true, 300);
        }
      }
    }
  });

})();