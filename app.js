/* ============================================================
   Grab n Gulp — demo ordering app (front-end only)
   All data, payments, partners and orders are demo values.
   ============================================================ */
(function () {
  "use strict";

  var CAT = window.GNG_CATALOG;
  var CATEGORIES = CAT.categories;
  var PRODUCTS = CAT.products;
  var PROMOS = CAT.promos;

  var catById = {};
  CATEGORIES.forEach(function (c) { catById[c.id] = c; });
  var prodById = {};
  PRODUCTS.forEach(function (p) { prodById[p.id] = p; });

  var STORAGE_KEY = "gng_demo_state_v2";
  var LEGACY_KEYS = ["gng_demo_state_v1"];
  var CURRENCY = "USD";
  var DELIVERY_FEE = 1;
  var FREE_DELIVERY_OVER = 5.41;
  var ETA_MIN = 30;
  var ETA_MAX = 45;

  var ROUTES = ["home", "browse", "cart", "checkout", "confirm", "orders"];

  var SAMPLE_ADDRESSES = [
    { id: "home", emoji: "🏠", label: "Home", value: "Home · Sample address", text: "24, Green Park Avenue, Indiranagar, Bengaluru 560038" },
    { id: "work", emoji: "💼", label: "Work", value: "Work · Sample address", text: "3rd Floor, Tech Square, 100 Ft Road, Koramangala, Bengaluru 560034" },
    { id: "other", emoji: "📍", label: "Other", value: "Other · Sample address", text: "12, Lake View Street, HSR Layout, Bengaluru 560102" }
  ];

  var DEMO_PARTNERS = [
    { name: "Rohan Mehta", phone: "+91 90000 00001" },
    { name: "Priya Nair", phone: "+91 90000 00002" },
    { name: "Imran Shaikh", phone: "+91 90000 00003" },
    { name: "Neha Kulkarni", phone: "+91 90000 00004" }
  ];

  var STAGES = [
    { key: "placed", short: "Placed", title: "Order placed", desc: "We received your order and sent it to the seller." },
    { key: "confirmed", short: "Confirmed", title: "Seller confirmed", desc: "The seller checked item availability and accepted your order." },
    { key: "preparing", short: "Preparing", title: "Preparing your order", desc: "Your items are being picked and packed at the store." },
    { key: "picked_up", short: "Picked up", title: "Picked up by Grab n Gulp delivery partner", desc: "The seller handed your packed order to the Grab n Gulp delivery team." },
    { key: "out_for_delivery", short: "Out for delivery", title: "Out for delivery", desc: "Your delivery partner is on the way. Keep your phone nearby." },
    { key: "delivered", short: "Delivered", title: "Delivered", desc: "Your order reached your address. Enjoy your items!" }
  ];

  var ICON = {
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    truck: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7" cy="18" r="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="18" r="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="2.4" fill="currentColor"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13 2L4 14h6l-1 8 9-12h-6z" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="width:16px;height:16px"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------------- Small helpers ---------------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pad2(n) { return String(n).padStart(2, "0"); }
  function fmtTime(ts) {
    var d = new Date(ts), h = d.getHours(), m = pad2(d.getMinutes());
    var ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12;
    return h + ":" + m + " " + ap;
  }
  function fmtDate(ts) {
    var d = new Date(ts);
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
  }
  function dayStart(ts) { var d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function fmtDay(ts) {
    var today = dayStart(Date.now());
    if (dayStart(ts) === today) return "Today";
    if (dayStart(ts) === today - 86400000) return "Yesterday";
    return fmtDate(ts).slice(0, -5).trim();
  }
  function fmtWhen(ts) {
    var today = dayStart(Date.now());
    if (dayStart(ts) === today) return fmtTime(ts);
    return fmtDay(ts) + ", " + fmtTime(ts);
  }
  function usd(n) { return "$" + Number(n).toFixed(2); }
  function pad(n) { return String(n).padStart(2, "0"); }

  /* ---------------- State + persistence ---------------- */
  function snapshot(p, qty) {
    return { id: p.id, name: p.name, brand: p.brand, pack: p.pack, price: p.price, qty: qty, emoji: p.emoji, tint: p.tint, tint2: p.tint2 };
  }
  function totalsFor(items) {
    // Work in cents so USD totals stay exact to 2 decimals.
    var subtotalCents = items.reduce(function (s, it) { return s + Math.round(it.price * 100) * it.qty; }, 0);
    var feeCents = subtotalCents === 0 || subtotalCents >= Math.round(FREE_DELIVERY_OVER * 100) ? 0 : Math.round(DELIVERY_FEE * 100);
    return { subtotal: subtotalCents / 100, deliveryFee: feeCents / 100, total: (subtotalCents + feeCents) / 100 };
  }
  function countItems(items) { return items.reduce(function (s, it) { return s + it.qty; }, 0); }

  function makeSeedOrder(cfg) {
    var items = cfg.lines.map(function (l) { return snapshot(prodById[l[0]], l[1]); });
    var t = totalsFor(items);
    var history = cfg.offsets.map(function (min, i) { return { status: i, at: cfg.placedAt + min * 60000 }; });
    return {
      id: cfg.id, placedAt: cfg.placedAt, items: items,
      subtotal: t.subtotal, deliveryFee: t.deliveryFee, total: t.total,
      payment: cfg.payment, customer: cfg.customer,
      statusIndex: cfg.statusIndex, etaMin: ETA_MIN, etaMax: ETA_MAX,
      partner: cfg.partner || null, nextPartner: cfg.nextPartner || DEMO_PARTNERS[0],
      history: history, demo: true
    };
  }

  function addressText(id) {
    var a = SAMPLE_ADDRESSES.find(function (x) { return x.id === id; }) || SAMPLE_ADDRESSES[0];
    return a.text;
  }

  function seedState() {
    var now = Date.now(), m = 60000;
    var home = addressText("home");
    var active = makeSeedOrder({
      id: "GNG-7K2M9Q", placedAt: now - 27 * m, statusIndex: 3,
      offsets: [0, 2, 7, 22],
      lines: [["p24", 2], ["p08", 1], ["p19", 2], ["p20", 1]],
      payment: "cod",
      customer: { name: "Aarav Sharma (sample)", phone: "98765 43210", address: home, note: "Ring the bell once. Sample note." },
      partner: DEMO_PARTNERS[0], nextPartner: DEMO_PARTNERS[1]
    });
    var past1 = makeSeedOrder({
      id: "GNG-3D8X1P", placedAt: now - 2 * 86400000 - 3 * 3600000, statusIndex: 5,
      offsets: [0, 2, 8, 14, 22, 51],
      lines: [["p28", 1], ["p07", 2], ["p10", 1]],
      payment: "upi",
      customer: { name: "Aarav Sharma (sample)", phone: "98765 43210", address: home, note: "" },
      partner: DEMO_PARTNERS[1]
    });
    var past2 = makeSeedOrder({
      id: "GNG-5W9Q2E", placedAt: now - 6 * 86400000 - 5 * 3600000, statusIndex: 5,
      offsets: [0, 1, 6, 12, 21, 44],
      lines: [["p13", 1], ["p01", 2], ["p02", 1], ["p05", 1]],
      payment: "cod",
      customer: { name: "Aarav Sharma (sample)", phone: "98765 43210", address: home, note: "" },
      partner: DEMO_PARTNERS[2]
    });
    // Newest first: active sample order on top.
    return { currency: CURRENCY, cart: {}, orders: [active, past1, past2], addressId: "home", customer: null };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && typeof s === "object" && s.currency === CURRENCY && Array.isArray(s.orders) && s.cart && typeof s.cart === "object") {
          if (!SAMPLE_ADDRESSES.some(function (a) { return a.id === s.addressId; })) s.addressId = "home";
          return s;
        }
      }
    } catch (e) { /* ignore corrupt data and reseed */ }
    // Drop old INR demo state (v1) and any stale data, then save fresh USD sample data.
    try {
      LEGACY_KEYS.forEach(function (k) { localStorage.removeItem(k); });
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* storage may be blocked */ }
    var fresh = seedState();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh)); } catch (e) { /* storage may be full or blocked */ }
    return fresh;
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage may be full or blocked */ }
  }

  var state = loadState();
  var ui = { query: "", cat: "all", lastPath: null };
  var pendingFocus = null;
  var lastModalFocus = null;

  /* ---------------- DOM refs ---------------- */
  var $ = function (sel) { return document.querySelector(sel); };
  var viewRoot = $("#viewRoot");
  var searchInput = $("#searchInput");
  var searchClear = $("#searchClear");
  var modal = $("#modal");
  var modalTitle = $("#modalTitle");
  var modalBody = $("#modalBody");
  var modalPanel = $("#modalPanel");
  var toastsEl = $("#toasts");

  /* ---------------- Cart helpers ---------------- */
  function cartItems() {
    var out = [];
    Object.keys(state.cart).forEach(function (id) {
      var p = prodById[id], qty = state.cart[id];
      if (p && qty > 0) out.push({ product: p, qty: qty });
    });
    return out;
  }
  function cartCount() {
    return Object.keys(state.cart).reduce(function (s, id) { return s + (prodById[id] ? (state.cart[id] || 0) : 0); }, 0);
  }
  function activeOrder() {
    return state.orders.find(function (o) { return o.statusIndex < 5; }) || null;
  }
  function orderById(id) {
    return state.orders.find(function (o) { return o.id === id; }) || null;
  }

  /* ---------------- Header ---------------- */
  function updateHeader() {
    var n = cartCount();
    var badge = $("#cartCount"), badgeM = $("#cartCountMobile"), cartLink = $("#cartLink");
    badge.textContent = n;
    badgeM.textContent = n;
    cartLink.setAttribute("aria-label", "Open cart, " + n + (n === 1 ? " item" : " items"));
    var hasActive = !!activeOrder();
    $("#ordersDot").hidden = !hasActive;
    $("#ordersDotMobile").hidden = !hasActive;
    var addr = SAMPLE_ADDRESSES.find(function (a) { return a.id === state.addressId; }) || SAMPLE_ADDRESSES[0];
    $("#locateValue").textContent = addr.value;
    $("#locateBtn").setAttribute("aria-label", "Change delivery location. Current: " + addr.label + ", sample address");
  }
  function setSearchValue(v) {
    if (searchInput.value !== v) searchInput.value = v;
    searchClear.hidden = !v;
  }
  function updateNav(path) {
    var map = { home: "home", browse: "browse", cart: "cart", checkout: "cart", orders: "orders", confirm: "orders" };
    var activeName = map[path] || "home";
    document.querySelectorAll(".bottom-nav__item").forEach(function (a) {
      var on = a.getAttribute("data-nav") === activeName;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var ordersLink = $("#ordersLink");
    if (path === "orders" || path === "confirm") ordersLink.setAttribute("aria-current", "page");
    else ordersLink.removeAttribute("aria-current");
  }

  /* ---------------- Toasts ---------------- */
  function toast(html, ms) {
    var el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = html;
    toastsEl.appendChild(el);
    while (toastsEl.children.length > 2) toastsEl.firstChild.remove();
    setTimeout(function () {
      el.classList.add("is-leaving");
      setTimeout(function () { el.remove(); }, 230);
    }, ms || 2400);
  }

  /* ---------------- Modal ---------------- */
  function openModal(title, bodyHtml) {
    lastModalFocus = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    var first = modalPanel.querySelector("button:not(.modal__close), a[href], input");
    (first || modalPanel).focus({ preventScroll: true });
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    modalBody.innerHTML = "";
    if (lastModalFocus && document.contains(lastModalFocus)) lastModalFocus.focus({ preventScroll: true });
    lastModalFocus = null;
  }

  /* ---------------- Shared HTML pieces ---------------- */
  function tagHtml(p) {
    var out = "";
    if (p.tags.indexOf("bestseller") > -1) out += '<span class="tag tag--best">Bestseller</span>';
    if (p.tags.indexOf("popular") > -1) out += '<span class="tag tag--popular">Popular</span>';
    return out;
  }

  function stepperHtml(p, qty) {
    return '<div class="stepper" role="group" aria-label="Quantity for ' + esc(p.name) + '" data-focus-key="' + p.id + '">' +
      '<button type="button" data-action="dec" data-id="' + p.id + '" aria-label="Decrease quantity of ' + esc(p.name) + '">&minus;</button>' +
      '<span class="stepper__qty" aria-live="polite">' + qty + '</span>' +
      '<button type="button" data-action="inc" data-id="' + p.id + '" aria-label="Increase quantity of ' + esc(p.name) + '">+</button>' +
      '</div>';
  }

  function productActionHtml(p, qty) {
    if (!p.inStock) return '<button class="add-btn" type="button" disabled aria-label="' + esc(p.name) + ' is out of stock">Unavailable</button>';
    if (qty > 0) return stepperHtml(p, qty);
    return '<button class="add-btn" type="button" data-action="add" data-id="' + p.id + '" data-focus-key="' + p.id + '" aria-label="Add ' + esc(p.name) + ' to cart">+ Add</button>';
  }

  function productCardHtml(p) {
    var qty = state.cart[p.id] || 0;
    var off = p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
    return '<article class="product' + (p.inStock ? "" : " product--out") + '" aria-label="' + esc(p.name) + '">' +
      '<div class="product__media" style="--t1:' + p.tint + ';--t2:' + p.tint2 + '">' +
        '<span class="product__emoji" aria-hidden="true">' + p.emoji + '</span>' +
        '<div class="product__tags">' + tagHtml(p) + '</div>' +
      '</div>' +
      '<div class="product__body">' +
        '<p class="product__brand">' + esc(p.brand) + '</p>' +
        '<h3 class="product__name">' + esc(p.name) + '</h3>' +
        '<div class="product__meta"><span>' + esc(p.pack) + '</span>' +
          '<span class="product__rating" aria-label="Rated ' + p.rating.toFixed(1) + ' out of 5">★ ' + p.rating.toFixed(1) + '</span></div>' +
        '<div class="product__price-row">' +
          '<span class="product__price">' + usd(p.price) + '</span>' +
          (off > 0 ? '<span class="product__mrp" aria-label="MRP ' + usd(p.mrp) + '">' + usd(p.mrp) + '</span><span class="product__off">' + off + '% off</span>' : '') +
        '</div>' +
        '<p class="product__stock' + (p.inStock ? "" : " product__stock--out") + '">' + (p.inStock ? "In stock" : "Out of stock") + '</p>' +
        '<div class="product__action">' + productActionHtml(p, qty) + '</div>' +
      '</div>' +
    '</article>';
  }

  function productGridHtml(list) {
    return '<div class="product-grid">' + list.map(productCardHtml).join("") + '</div>';
  }

  /* ---------------- ETA helpers ---------------- */
  function etaWindow(o) {
    return { start: o.placedAt + o.etaMin * 60000, end: o.placedAt + o.etaMax * 60000 };
  }
  function deliveredAt(o) {
    var h = o.history.find(function (x) { return x.status === 5; });
    return h ? h.at : null;
  }
  function activeEtaHtml(o) {
    var w = etaWindow(o), now = Date.now();
    var rem = Math.ceil((w.end - now) / 60000);
    var main = rem > 0 ? "Arriving in about <strong>" + rem + " min</strong>" : "Arriving <strong>any moment</strong>";
    return main + " · estimate " + fmtTime(w.start) + " – " + fmtTime(w.end);
  }

  /* ---------------- HOME ---------------- */
  function activeCardHtml(o) {
    var steps = "";
    for (var i = 0; i < 6; i++) steps += '<i class="' + (i < o.statusIndex ? "done" : i === o.statusIndex ? "now" : "") + '"></i>';
    return '<section class="section" aria-label="Active order">' +
      '<div class="active-card">' +
        '<div class="active-card__main">' +
          '<div class="active-card__top"><span class="live-tag"><i></i> Live order</span>' +
            '<span class="active-card__id">' + o.id + ' · ' + countItems(o.items) + ' items · ' + usd(o.total) + '</span></div>' +
          '<p class="active-card__status">' + STAGES[o.statusIndex].title + '</p>' +
          '<p class="active-card__eta">' + activeEtaHtml(o) + '</p>' +
          '<div class="mini-steps" aria-hidden="true">' + steps + '</div>' +
        '</div>' +
        '<div class="active-card__foot">' +
          '<a class="btn btn--lime" href="#/orders?id=' + o.id + '">Track order ' + ICON.arrow + '</a>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function homeHtml() {
    var active = activeOrder();
    var html = '';

    html += '<section class="hero" aria-labelledby="heroTitle">' +
      '<div class="hero__inner">' +
        '<div class="hero__copy">' +
          '<p class="hero__eyebrow"><span class="dot"></span> Grab n Gulp · Demo store</p>' +
          '<h1 id="heroTitle">Fresh groceries, snacks &amp; essentials, <em>at your door.</em></h1>' +
          '<p class="hero__text">Shop vegetables, daily staples, favourite food and pharmacy picks in one place. We hand your order to a Grab n Gulp delivery partner and keep you posted at every step.</p>' +
          '<div class="hero__cta">' +
            '<a class="btn btn--lime btn--lg" href="#/browse">Start shopping</a>' +
            '<a class="btn btn--ghost btn--lg" href="#/orders">' + (active ? "Track your order" : "View demo orders") + '</a>' +
          '</div>' +
          '<div class="hero__perks">' +
            '<span class="perk">' + ICON.clock + ' 30–45 min typical</span>' +
            '<span class="perk">' + ICON.truck + ' Free over $5.41</span>' +
            '<span class="perk">' + ICON.pin + ' Live updates</span>' +
          '</div>' +
          '<p class="hero__fine">Delivery time is an estimate. It depends on your location and the store.</p>' +
        '</div>' +
        '<div class="hero__art" id="heroArt">' +
          '<div class="hero__art-fallback" aria-hidden="true">🧺</div>' +
          '<img id="heroImg" src="assets/hero.png" alt="A basket of fresh vegetables, fruit, milk and bread" />' +
          '<span class="hero__float">Free delivery over $5.41</span>' +
          '<span class="hero__badge"><span class="big">30–45 min</span><span>typical delivery<small>Estimate, not a guarantee</small></span></span>' +
        '</div>' +
      '</div>' +
    '</section>';

    if (active) html += activeCardHtml(active);

    html += '<section class="section" aria-labelledby="catTitle">' +
      '<div class="section-head"><div><h2 id="catTitle">Shop by category</h2><p>Everything from fresh veggies to printing, in one place.</p></div>' +
      '<a href="#/browse">See all products</a></div>' +
      '<div class="cat-grid">' + CATEGORIES.map(function (c) {
        return '<a class="cat-tile" href="#/browse?cat=' + c.id + '" style="--t1:' + c.tint + ';--t2:' + c.tint2 + '">' +
          '<span class="cat-tile__emoji" aria-hidden="true">' + c.emoji + '</span>' +
          '<span class="cat-tile__name">' + esc(c.name) + '</span></a>';
      }).join("") + '</div>' +
    '</section>';

    var popular = PRODUCTS.filter(function (p) { return p.tags.length && p.inStock; }).slice(0, 8);
    html += '<section class="section" aria-labelledby="popTitle">' +
      '<div class="section-head"><div><h2 id="popTitle">Popular right now</h2><p>What customers in your area add most.</p></div>' +
      '<a href="#/browse">See all</a></div>' +
      productGridHtml(popular) +
    '</section>';

    html += '<section class="section" aria-labelledby="promoTitle">' +
      '<div class="section-head"><h2 id="promoTitle">Offers &amp; ideas</h2></div>' +
      '<div class="promo-grid">' + PROMOS.map(function (pr) {
        return '<div class="promo promo--' + pr.theme + '">' +
          '<span class="promo__emoji" aria-hidden="true">' + pr.emoji + '</span>' +
          '<div><p class="promo__kicker">' + esc(pr.kicker) + '</p><h3 class="promo__title">' + esc(pr.title) + '</h3>' +
          '<p class="promo__text">' + esc(pr.text) + '</p>' +
          (pr.link ? '<a class="promo__link" href="#/browse?cat=' + pr.link.cat + '">' + esc(pr.link.label) + ' →</a>' : '') +
          '</div></div>';
      }).join("") + '</div>' +
    '</section>';

    html += '<section class="section" aria-labelledby="howTitle">' +
      '<div class="section-head"><div><h2 id="howTitle">How your order moves</h2><p>From the store shelf to your door.</p></div></div>' +
      '<div class="how">' +
        '<div class="how__step"><span class="how__num">1</span><div><strong>You order</strong><span>Add items to your cart and place a demo order.</span></div></div>' +
        '<div class="how__step"><span class="how__num">2</span><div><strong>Seller confirms &amp; packs</strong><span>The store checks your items, then prepares your order.</span></div></div>' +
        '<div class="how__step"><span class="how__num">3</span><div><strong>Grab n Gulp delivers</strong><span>The seller hands over to a delivery partner. You see each update here.</span></div></div>' +
      '</div>' +
    '</section>';

    return html;
  }

  /* ---------------- BROWSE ---------------- */
  function filteredProducts() {
    var tokens = ui.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return PRODUCTS.filter(function (p) {
      if (ui.cat !== "all" && p.cat !== ui.cat) return false;
      if (!tokens.length) return true;
      var hay = (p.name + " " + p.brand + " " + p.pack + " " + catById[p.cat].name).toLowerCase();
      return tokens.every(function (t) { return hay.indexOf(t) > -1; });
    });
  }

  function browseResultsInner() {
    var list = filteredProducts();
    var q = ui.query.trim();
    var label = '<strong>' + list.length + '</strong> ' + (list.length === 1 ? "product" : "products");
    if (q) label += ' for “' + esc(q) + '”';
    if (ui.cat !== "all") label += ' in ' + esc(catById[ui.cat].name);
    var countHtml = label;
    var body;
    if (!list.length) {
      body = '<div class="empty"><div class="empty__emoji" aria-hidden="true">🔍</div>' +
        '<h2>No products found</h2>' +
        '<p>We could not find a match' + (q ? " for “" + esc(q) + "”" : "") + (ui.cat !== "all" ? " in " + esc(catById[ui.cat].name) : "") + '. Try a different word or category.</p>' +
        '<button class="btn btn--primary" type="button" data-action="clear-filters">Clear search &amp; filters</button></div>';
    } else {
      body = productGridHtml(list);
    }
    return { count: countHtml, body: body };
  }

  function browseHtml() {
    var chips = '<a class="chip' + (ui.cat === "all" ? " is-active" : "") + '" href="#/browse?cat=all"' + (ui.cat === "all" ? ' aria-current="true"' : "") + '>All items <span class="chip__count">' + PRODUCTS.length + '</span></a>' +
      CATEGORIES.map(function (c) {
        var n = PRODUCTS.filter(function (p) { return p.cat === c.id; }).length;
        var on = ui.cat === c.id;
        return '<a class="chip' + (on ? " is-active" : "") + '" href="#/browse?cat=' + c.id + '"' + (on ? ' aria-current="true"' : "") + '>' +
          '<span aria-hidden="true">' + c.emoji + '</span>' + esc(c.name) + ' <span class="chip__count">' + n + '</span></a>';
      }).join("");

    var res = browseResultsInner();
    return '<div class="page-head"><h1>Browse products</h1><p>Pick a category or search by name. All items and prices are demo data.</p></div>' +
      '<nav class="chips" aria-label="Product categories">' + chips + '</nav>' +
      '<div class="browse-bar"><p class="browse-bar__count" id="browseCount" aria-live="polite">' + res.count + '</p>' +
        '<button class="btn btn--ghost btn--sm" id="clearFiltersBtn" type="button" data-action="clear-filters"' + (ui.cat !== "all" || ui.query.trim() ? '' : ' hidden') + '>Clear filters</button>' +
      '</div>' +
      '<div id="browseResults">' + res.body + '</div>';
  }

  function updateBrowseResults() {
    var res = browseResultsInner();
    var countEl = $("#browseCount");
    if (countEl) countEl.innerHTML = res.count;
    var host = $("#browseResults");
    if (host) host.innerHTML = res.body;
    var clearBtn = $("#clearFiltersBtn");
    if (clearBtn) clearBtn.hidden = !(ui.cat !== "all" || ui.query.trim());
  }

  /* ---------------- CART ---------------- */
  function freeBarHtml(subtotal) {
    if (subtotal >= FREE_DELIVERY_OVER) {
      return '<div class="free-bar is-done"><p class="free-bar__text"><span class="spark" aria-hidden="true">🎉</span> You unlocked free delivery on this order.</p>' +
        '<div class="free-bar__track"><div class="free-bar__fill" style="width:100%"></div></div></div>';
    }
    var left = Math.max(0, Math.round((FREE_DELIVERY_OVER - subtotal) * 100) / 100);
    var pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_OVER) * 100));
    return '<div class="free-bar"><p class="free-bar__text"><span class="spark" aria-hidden="true">🛵</span> Add ' + usd(left) + ' more for free delivery. Orders of ' + usd(FREE_DELIVERY_OVER) + ' or more have no delivery fee.</p>' +
      '<div class="free-bar__track" role="presentation"><div class="free-bar__fill" style="width:' + pct + '%"></div></div></div>';
  }

  function summaryRowsHtml(t) {
    var n = countItemsFromState();
    return '<div class="sum-row"><span>Subtotal (' + n + (n === 1 ? ' item' : ' items') + ')</span><span class="sum-row__val">' + usd(t.subtotal) + '</span></div>' +
      '<div class="sum-row' + (t.deliveryFee === 0 ? " sum-row--free" : "") + '"><span>Delivery fee</span><span class="sum-row__val">' + (t.deliveryFee === 0 ? "FREE" : usd(t.deliveryFee)) + '</span></div>' +
      '<div class="sum-row sum-row--total"><span>Total</span><span class="sum-row__val">' + usd(t.total) + '</span></div>';
  }
  function countItemsFromState() { return cartCount(); }

  function cartLineHtml(entry) {
    var p = entry.product, qty = entry.qty;
    return '<div class="cart-line">' +
      '<div class="thumb" style="--t1:' + p.tint + ';--t2:' + p.tint2 + '" aria-hidden="true">' + p.emoji + '</div>' +
      '<div class="cart-line__info">' +
        '<div class="cart-line__top"><div><p class="cart-line__name">' + esc(p.name) + '</p>' +
          '<p class="cart-line__meta">' + esc(p.brand) + ' · ' + esc(p.pack) + ' · ' + usd(p.price) + ' each</p></div>' +
          '<p class="cart-line__price">' + usd(p.price * qty) + '</p></div>' +
        '<div class="cart-line__controls">' + stepperHtml(p, qty) +
          '<button class="remove-btn" type="button" data-action="remove" data-id="' + p.id + '" aria-label="Remove ' + esc(p.name) + ' from cart">' + ICON.trash + ' Remove</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function cartHtml() {
    var items = cartItems();
    if (!items.length) {
      return '<div class="page-head"><h1>Your cart</h1></div>' +
        '<div class="empty"><div class="empty__emoji" aria-hidden="true">🛒</div><h2>Your cart is empty</h2>' +
        '<p>Add fresh veggies, snacks or everyday essentials. They will show up here.</p>' +
        '<a class="btn btn--primary btn--lg" href="#/browse">Browse products</a></div>';
    }
    var snap = items.map(function (e) { return snapshot(e.product, e.qty); });
    var t = totalsFor(snap);
    return '<div class="page-head"><h1>Your cart</h1><p>' + countItems(snap) + (countItems(snap) === 1 ? " item" : " items") + ' ready for checkout. You can change quantities or remove items.</p></div>' +
      '<div class="cart-layout">' +
        '<section class="panel" aria-label="Cart items"><h2 class="panel__title">Items <small>' + items.length + ' ' + (items.length === 1 ? "product" : "products") + '</small></h2>' +
          items.map(cartLineHtml).join("") +
        '</section>' +
        '<aside class="panel summary-sticky" aria-label="Order summary">' +
          '<h2 class="panel__title">Price details <span class="demo-pill">Demo prices</span></h2>' +
          freeBarHtml(t.subtotal) +
          summaryRowsHtml(t) +
          '<p class="sum-note">Delivery fee is a flat ' + usd(DELIVERY_FEE) + '. It is free when your subtotal is ' + usd(FREE_DELIVERY_OVER) + ' or more. No taxes or hidden charges are added in this demo.</p>' +
          '<div class="summary-actions">' +
            '<a class="btn btn--primary btn--lg btn--block" href="#/checkout">Proceed to checkout ' + ICON.arrow + '</a>' +
            '<a class="btn btn--ghost btn--block" href="#/browse">Continue shopping</a>' +
          '</div>' +
        '</aside>' +
      '</div>';
  }

  /* ---------------- CHECKOUT ---------------- */
  function checkoutHtml() {
    var items = cartItems();
    if (!items.length) {
      return '<div class="page-head"><h1>Checkout</h1></div>' +
        '<div class="empty"><div class="empty__emoji" aria-hidden="true">🧾</div><h2>Nothing to check out yet</h2>' +
        '<p>Your cart is empty. Add a few items first, then come back to place a demo order.</p>' +
        '<a class="btn btn--primary btn--lg" href="#/browse">Browse products</a></div>';
    }
    var snap = items.map(function (e) { return snapshot(e.product, e.qty); });
    var t = totalsFor(snap);
    var saved = state.customer || {};
    var name = saved.name || "";
    var phone = saved.phone || "";
    var address = saved.address || addressText(state.addressId);
    var note = saved.note || "";

    return '<div class="page-head"><h1>Checkout</h1><p>This is a demo checkout. Use any sample details. Nothing is sent, charged or delivered.</p></div>' +
      '<div class="checkout-layout">' +
        '<form class="panel" id="checkoutForm" novalidate>' +
          '<h2 class="panel__title">Delivery details</h2>' +
          '<div class="form-error-box" id="formError" role="alert" hidden></div>' +
          '<div class="field-row">' +
            '<div class="field">' +
              '<label for="co-name">Full name<span class="req" aria-hidden="true">*</span></label>' +
              '<input id="co-name" name="name" type="text" autocomplete="name" value="' + esc(name) + '" placeholder="e.g. Priya Sharma" aria-describedby="err-name" aria-required="true" />' +
              '<p class="field__error" id="err-name" hidden></p>' +
            '</div>' +
            '<div class="field">' +
              '<label for="co-phone">Phone number<span class="req" aria-hidden="true">*</span></label>' +
              '<input id="co-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" value="' + esc(phone) + '" placeholder="10-digit mobile number" aria-describedby="hint-phone err-phone" aria-required="true" />' +
              '<p class="field__hint" id="hint-phone">Sample number only. We do not call or send SMS.</p>' +
              '<p class="field__error" id="err-phone" hidden></p>' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="co-address">Delivery address<span class="req" aria-hidden="true">*</span></label>' +
            '<textarea id="co-address" name="address" rows="3" autocomplete="street-address" placeholder="Flat / house number, street, area, city and PIN code" aria-describedby="err-address" aria-required="true">' + esc(address) + '</textarea>' +
            '<p class="field__error" id="err-address" hidden></p>' +
          '</div>' +
          '<div class="field">' +
            '<label for="co-note">Delivery note <span class="opt">(optional)</span></label>' +
            '<textarea id="co-note" name="note" rows="2" placeholder="e.g. Ring the bell once, leave at the door…">' + esc(note) + '</textarea>' +
          '</div>' +
          '<fieldset class="fieldset">' +
            '<legend class="fieldset__legend">Payment method <span class="demo-pill" style="margin-left:6px">Demo only</span></legend>' +
            '<div class="pay-options">' +
              '<label class="pay-option">' +
                '<input type="radio" name="payment" value="cod" checked />' +
                '<span class="pay-option__radio" aria-hidden="true"></span>' +
                '<span class="pay-option__emoji" aria-hidden="true">💵</span>' +
                '<span><span class="pay-option__title">Cash on delivery <span class="demo-pill">Demo</span></span>' +
                '<span class="pay-option__desc">Pay the delivery partner in cash when your order arrives. No real payment is taken in this demo.</span></span>' +
              '</label>' +
              '<label class="pay-option">' +
                '<input type="radio" name="payment" value="upi" />' +
                '<span class="pay-option__radio" aria-hidden="true"></span>' +
                '<span class="pay-option__emoji" aria-hidden="true">📱</span>' +
                '<span><span class="pay-option__title">UPI (demo) <span class="demo-pill">Demo</span></span>' +
                '<span class="pay-option__desc">No UPI app opens. We never ask for a UPI ID, PIN or card details. The order is simply marked “paid by UPI (demo)”.</span></span>' +
              '</label>' +
            '</div>' +
          '</fieldset>' +
          '<p class="sum-note" style="margin-top:12px">By placing this order you create a local demo order on this device only. No data leaves your browser.</p>' +
        '</form>' +
        '<aside class="panel summary-sticky" aria-label="Order summary">' +
          '<h2 class="panel__title">Order summary <span class="demo-pill">Demo order</span></h2>' +
          '<div class="mini-items">' + snap.map(function (it) {
            return '<div class="mini-item"><span class="thumb thumb--sm" style="--t1:' + it.tint + ';--t2:' + it.tint2 + '" aria-hidden="true">' + it.emoji + '</span>' +
              '<span class="mini-item__name">' + esc(it.name) + '</span><span class="mini-item__qty">×' + it.qty + '</span><span class="mini-item__amt">' + usd(it.price * it.qty) + '</span></div>';
          }).join("") + '</div>' +
          freeBarHtml(t.subtotal) +
          summaryRowsHtml(t) +
          '<p class="sum-note">Delivery is free on orders of ' + usd(FREE_DELIVERY_OVER) + ' or more. Below that, a flat ' + usd(DELIVERY_FEE) + ' fee applies. Demo prices only.</p>' +
          '<div class="summary-actions">' +
            '<button class="btn btn--primary btn--lg btn--block" type="submit" form="checkoutForm">Place demo order · ' + usd(t.total) + '</button>' +
            '<a class="btn btn--ghost btn--block" href="#/cart">Back to cart</a>' +
          '</div>' +
        '</aside>' +
      '</div>';
  }

  function setFieldError(name, msg) {
    var input = document.getElementById("co-" + name);
    var err = document.getElementById("err-" + name);
    if (!input || !err) return;
    if (msg) {
      err.textContent = msg;
      err.hidden = false;
      input.setAttribute("aria-invalid", "true");
    } else {
      err.textContent = "";
      err.hidden = true;
      input.removeAttribute("aria-invalid");
    }
  }

  function validateCheckout(form) {
    var errors = [];
    var name = form.elements.name.value.trim();
    var phoneRaw = form.elements.phone.value.trim();
    var address = form.elements.address.value.trim();
    var digits = phoneRaw.replace(/\D/g, "");
    if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2);

    ["name", "phone", "address"].forEach(function (n) { setFieldError(n, ""); });

    if (name.length < 2) { setFieldError("name", "Enter the name for delivery."); errors.push("co-name"); }
    if (!/^[6-9]\d{9}$/.test(digits)) { setFieldError("phone", "Enter a valid 10-digit mobile number."); errors.push("co-phone"); }
    if (address.length < 12) { setFieldError("address", "Enter your full address: flat or house number, street, area and PIN code."); errors.push("co-address"); }
    return { errors: errors, cleanPhone: digits };
  }

  function uniqueOrderId() {
    var chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", id;
    do {
      id = "GNG-";
      for (var i = 0; i < 6; i++) id += chars.charAt(Math.floor(Math.random() * chars.length));
    } while (orderById(id));
    return id;
  }

  function handlePlaceOrder(form) {
    var res = validateCheckout(form);
    var errBox = $("#formError");
    if (res.errors.length) {
      errBox.innerHTML = '<span aria-hidden="true">⚠️</span><span>Please fix ' + res.errors.length + (res.errors.length === 1 ? " field" : " fields") + ' before placing your order.</span>';
      errBox.hidden = false;
      var first = document.getElementById(res.errors[0]);
      if (first) { first.focus(); first.scrollIntoView({ block: "center", behavior: "smooth" }); }
      return;
    }
    errBox.hidden = true;

    var items = cartItems();
    if (!items.length) { go("#/cart"); return; }
    var snap = items.map(function (e) { return snapshot(e.product, e.qty); });
    var t = totalsFor(snap);
    var now = Date.now();
    var payment = form.querySelector('input[name="payment"]:checked');
    var partner = DEMO_PARTNERS[Math.floor(Math.random() * DEMO_PARTNERS.length)];
    var order = {
      id: uniqueOrderId(), placedAt: now, items: snap,
      subtotal: t.subtotal, deliveryFee: t.deliveryFee, total: t.total,
      payment: payment ? payment.value : "cod",
      customer: {
        name: form.elements.name.value.trim(),
        phone: res.cleanPhone.replace(/(\d{5})(\d{5})/, "$1 $2"),
        address: form.elements.address.value.trim(),
        note: form.elements.note.value.trim()
      },
      statusIndex: 0, etaMin: ETA_MIN, etaMax: ETA_MAX,
      partner: null, nextPartner: partner,
      history: [{ status: 0, at: now }], demo: true
    };
    state.customer = order.customer;
    state.cart = {};
    state.orders.unshift(order);
    saveState();
    updateHeader();
    go("#/confirm?id=" + order.id);
    toast("Order <strong>" + order.id + "</strong> placed (demo).");
  }

  /* ---------------- CONFIRMATION ---------------- */
  function paymentLabel(p) {
    return p === "upi" ? "UPI (demo) · no real charge" : "Cash on delivery (demo)";
  }

  function confirmHtml(params) {
    var o = orderById(params.get("id") || "") || state.orders[0];
    if (!o) { go("#/home"); return ""; }
    var w = etaWindow(o);
    var first = (o.customer.name || "there").split(" ")[0];
    return '<div class="confirm">' +
      '<div class="confirm__hero">' +
        '<div class="confirm__check" aria-hidden="true">' + ICON.check + '</div>' +
        '<h1>Order placed!</h1>' +
        '<p>Thank you, ' + esc(first) + '. The seller has received your demo order and will confirm it shortly.</p>' +
      '</div>' +
      '<div class="confirm__body">' +
        '<div class="confirm__facts">' +
          '<div class="fact"><p class="fact__label">Order ID</p><p class="fact__value">' + o.id + '</p><p class="fact__sub">' + fmtDay(o.placedAt) + ', ' + fmtTime(o.placedAt) + '</p></div>' +
          '<div class="fact"><p class="fact__label">Estimated arrival</p><p class="fact__value">' + fmtTime(w.start) + ' – ' + fmtTime(w.end) + '</p><p class="fact__sub">About ' + o.etaMin + '–' + o.etaMax + ' min. An estimate only.</p></div>' +
          '<div class="fact"><p class="fact__label">Payment</p><p class="fact__value" style="font-size:.92rem">' + esc(paymentLabel(o.payment)) + '</p><p class="fact__sub">No money was taken.</p></div>' +
        '</div>' +
        '<h2 class="panel__title">Your items <small>' + countItems(o.items) + ' items</small></h2>' +
        '<div class="mini-items">' + orderItemsHtml(o) + '</div>' +
        summaryTotalsHtml(o) +
        '<div class="detail-grid" style="margin-top:12px">' +
          '<dl class="kv"><dt>Deliver to</dt><dd>' + esc(o.customer.name) + '<br>' + esc(o.customer.address) + '<br>📞 ' + esc(o.customer.phone) + ' (sample)</dd></dl>' +
          '<dl class="kv"><dt>Delivery note</dt><dd>' + (o.customer.note ? esc(o.customer.note) : '<span class="muted">No note added.</span>') + '</dd></dl>' +
        '</div>' +
        '<div class="confirm__actions">' +
          '<a class="btn btn--primary btn--lg" href="#/orders?id=' + o.id + '">Track your order ' + ICON.arrow + '</a>' +
          '<a class="btn btn--ghost" href="#/browse">Continue shopping</a>' +
        '</div>' +
        '<p class="sum-note" style="margin-top:12px">This is a demo order. No payment was taken and no real delivery will happen. Use “Simulate next update” on the order page to preview each delivery step.</p>' +
      '</div>' +
    '</div>';
  }

  function orderItemsHtml(o) {
    return o.items.map(function (it) {
      return '<div class="mini-item"><span class="thumb thumb--sm" style="--t1:' + it.tint + ';--t2:' + it.tint2 + '" aria-hidden="true">' + it.emoji + '</span>' +
        '<span class="mini-item__name">' + esc(it.name) + ' <span class="muted" style="font-weight:500">· ' + esc(it.pack) + '</span></span>' +
        '<span class="mini-item__qty">×' + it.qty + '</span><span class="mini-item__amt">' + usd(it.price * it.qty) + '</span></div>';
    }).join("");
  }
  function summaryTotalsHtml(o) {
    return '<div style="margin-top:6px">' +
      '<div class="sum-row"><span>Subtotal</span><span class="sum-row__val">' + usd(o.subtotal) + '</span></div>' +
      '<div class="sum-row' + (o.deliveryFee === 0 ? " sum-row--free" : "") + '"><span>Delivery fee</span><span class="sum-row__val">' + (o.deliveryFee === 0 ? "FREE" : usd(o.deliveryFee)) + '</span></div>' +
      '<div class="sum-row sum-row--total"><span>Total</span><span class="sum-row__val">' + usd(o.total) + '</span></div>' +
    '</div>';
  }

  /* ---------------- ORDERS ---------------- */
  function initials(name) {
    return name.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
  }

  function orderRowHtml(o, selectedId) {
    var active = o.statusIndex < 5;
    var thumbs = o.items.slice(0, 2).map(function (it) {
      return '<span class="thumb" style="--t1:' + it.tint + ';--t2:' + it.tint2 + '" aria-hidden="true">' + it.emoji + '</span>';
    }).join("");
    if (o.items.length > 2) thumbs += '<span class="order-row__more" aria-hidden="true">+' + (o.items.length - 2) + '</span>';
    var pill = active ? '<span class="status-pill status-pill--live">' + STAGES[o.statusIndex].short + '</span>' : '<span class="status-pill status-pill--done">Delivered</span>';
    var n = countItems(o.items);
    return '<button class="order-row' + (o.id === selectedId ? " is-selected" : "") + '" type="button" data-action="select-order" data-id="' + o.id + '" aria-pressed="' + (o.id === selectedId ? "true" : "false") + '" aria-label="Order ' + o.id + ', ' + (active ? "status " + STAGES[o.statusIndex].title : "delivered") + ', ' + usd(o.total) + '">' +
      '<span class="order-row__thumbs" aria-hidden="true">' + thumbs + '</span>' +
      '<span><span class="order-row__id">' + o.id + '</span><span class="order-row__meta" style="display:block">' + fmtDay(o.placedAt) + ', ' + fmtTime(o.placedAt) + ' · ' + n + (n === 1 ? " item" : " items") + '</span></span>' +
      '<span class="order-row__right">' + pill + '<span class="order-row__amt">' + usd(o.total) + '</span></span>' +
    '</button>';
  }

  function timelineHtml(o) {
    return '<ol class="timeline">' + STAGES.map(function (st, i) {
      var reached = i <= o.statusIndex;
      var hist = o.history.find(function (h) { return h.status === i; });
      var isCurrent = i === o.statusIndex && o.statusIndex < 5;
      var isDone = !isCurrent && reached;
      var cls = isDone ? "is-done" : isCurrent ? "is-current" : "";
      var time = "Pending";
      if (reached && hist) time = isCurrent ? "Started " + fmtWhen(hist.at) + " · in progress" : (i === 5 ? "Delivered " + fmtWhen(hist.at) : fmtWhen(hist.at));

      var desc = st.desc;
      if (st.key === "out_for_delivery" && o.partner && reached) desc = esc(o.partner.name) + " is on the way to your address. Keep your phone nearby.";
      else if (st.key === "delivered" && reached && hist) desc = "Your order reached your address at " + fmtTime(hist.at) + ". Enjoy your items!";
      else desc = esc(desc);
      if (reached) desc = desc.replace("The seller", "<strong>The seller</strong>");

      var handoff = "";
      if (st.key === "picked_up") {
        handoff = '<div class="handoff">' +
          '<span class="handoff__side">🏪 Seller</span><span class="handoff__arrow" aria-hidden="true">→</span>' +
          '<span class="handoff__side">🛵 Grab n Gulp delivery system</span>' +
          '<span>' + (reached && o.partner ? "assigned a partner" : "assigns a delivery partner when the seller hands over your order") + '</span>' +
        '</div>';
      }

      return '<li class="tl-step ' + cls + '"' + (isCurrent ? ' aria-current="step"' : "") + '>' +
        '<span class="tl-step__dot" aria-hidden="true">' + (isDone ? ICON.check : "") + '</span>' +
        '<div>' +
          '<p class="tl-step__title">' + esc(st.title) + (isCurrent ? ' <span class="now-chip">Now</span>' : '') + '</p>' +
          '<p class="tl-step__time">' + time + '</p>' +
          '<p class="tl-step__desc">' + desc + '</p>' +
          handoff +
        '</div>' +
      '</li>';
    }).join("") + '</ol>';
  }

  function orderDetailHtml(o) {
    var active = o.statusIndex < 5;
    var next = active ? STAGES[o.statusIndex + 1] : null;
    var w = etaWindow(o);
    var dAt = deliveredAt(o);
    var html = '<div class="order-detail">';

    // Hero
    html += '<section class="order-hero" aria-label="Order status">' +
      '<div class="order-hero__row">' +
        '<span class="order-hero__id">Order <strong>' + o.id + '</strong></span>' +
        (active ? '<span class="live-tag"><i></i> Live demo order</span>' : '<span class="status-pill status-pill--done">Delivered</span>') +
      '</div>' +
      '<h2 class="order-hero__status">' + STAGES[o.statusIndex].title + '</h2>' +
      '<p class="order-hero__eta">' +
        (active
          ? '<span>Estimated arrival <strong>' + fmtTime(w.start) + ' – ' + fmtTime(w.end) + '</strong></span>' + '<span>' + (Math.ceil((w.end - Date.now()) / 60000) > 0 ? 'About <strong>' + Math.ceil((w.end - Date.now()) / 60000) + ' min</strong> from now' : '<strong>Arriving any moment</strong>') + '</span>'
          : '<span>Delivered at <strong>' + (dAt ? fmtWhen(dAt) : "—") + '</strong></span>') +
      '</p>' +
      '<div class="order-hero__actions">' +
        (active
          ? '<button class="sim-btn" type="button" data-action="simulate" data-id="' + o.id + '">' + ICON.bolt + ' Simulate next update <span aria-hidden="true">→</span></button>' +
            '<span class="sim-hint">Demo control. Next: <strong style="color:#fff">' + esc(next.title) + '</strong></span>'
          : '<span class="done-banner">' + ICON.check + ' This order is complete.</span>') +
      '</div>' +
    '</section>';

    // Timeline
    html += '<section class="panel" aria-labelledby="tlTitle">' +
      '<h3 class="panel__title" id="tlTitle">Order progress <small>Times are demo values</small></h3>' +
      timelineHtml(o) +
    '</section>';

    // Courier
    if (o.partner && o.statusIndex >= 3) {
      html += '<section class="panel" aria-labelledby="cpTitle">' +
        '<h3 class="panel__title" id="cpTitle">' + (active ? "Your delivery partner" : "Delivered by") + ' <span class="demo-pill">Fictional demo values</span></h3>' +
        '<div class="courier">' +
          '<div class="courier__avatar" aria-hidden="true">' + initials(o.partner.name) + '</div>' +
          '<div class="courier__info">' +
            '<p class="courier__name">' + esc(o.partner.name) + ' <span class="demo-pill">Demo partner</span></p>' +
            '<p class="courier__meta">Grab n Gulp Delivery · Assigned by the Grab n Gulp delivery system</p>' +
            '<p class="courier__phone">📞 ' + esc(o.partner.phone) + ' <span class="muted" style="font-weight:600;font-size:.78rem">(sample number)</span></p>' +
            (active
              ? '<div class="courier__actions">' +
                  '<button class="btn btn--ghost btn--sm" type="button" data-action="call-demo">Call partner (demo)</button>' +
                  '<button class="btn btn--ghost btn--sm" type="button" data-action="open-help" data-id="' + o.id + '">Need help?</button>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>' +
      '</section>';
    } else if (active) {
      html += '<section class="panel" aria-label="Delivery partner">' +
        '<div class="courier-wait"><span aria-hidden="true">🛵</span><span><strong style="color:var(--ink)">A delivery partner is not assigned yet.</strong><br>The seller is preparing your order. When the seller hands it over, the Grab n Gulp delivery system assigns a partner and this page shows the partner name and phone number.</span></div>' +
      '</section>';
    }

    // Items
    html += '<section class="panel" aria-labelledby="itemTitle">' +
      '<h3 class="panel__title" id="itemTitle">Items in this order <small>' + countItems(o.items) + (countItems(o.items) === 1 ? " item" : " items") + '</small></h3>' +
      '<div class="mini-items">' + orderItemsHtml(o) + '</div>' +
      summaryTotalsHtml(o) +
    '</section>';

    // Details + help
    html += '<section class="panel">' +
      '<h3 class="panel__title">Delivery details</h3>' +
      '<div class="detail-grid">' +
        '<dl class="kv"><dt>Deliver to</dt><dd>' + esc(o.customer.name) + '<br>' + esc(o.customer.address) + '<br>📞 ' + esc(o.customer.phone) + ' <span class="muted">(sample)</span></dd></dl>' +
        '<div>' +
          '<dl class="kv"><dt>Payment</dt><dd>' + esc(paymentLabel(o.payment)) + '</dd></dl>' +
          '<dl class="kv" style="margin-top:10px"><dt>Placed on</dt><dd>' + fmtDay(o.placedAt) + ', ' + fmtTime(o.placedAt) + '</dd></dl>' +
          '<dl class="kv" style="margin-top:10px"><dt>Delivery note</dt><dd>' + (o.customer.note ? esc(o.customer.note) : '<span class="muted">No note added.</span>') + '</dd></dl>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<div class="help-box">' +
      '<div><strong>Need help with this order?</strong><span>Our demo support team can check the status with you.</span></div>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-action="open-help" data-id="' + o.id + '">Get help</button>' +
    '</div>';

    html += '</div>';
    return html;
  }

  function ordersHtml(params) {
    if (!state.orders.length) {
      return '<div class="page-head"><h1>Your orders</h1></div>' +
        '<div class="empty"><div class="empty__emoji" aria-hidden="true">📦</div><h2>No orders yet</h2>' +
        '<p>When you place a demo order, it will show up here with a live progress timeline.</p>' +
        '<a class="btn btn--primary btn--lg" href="#/browse">Start shopping</a></div>';
    }
    var active = activeOrder();
    var wanted = params.get("id") || "";
    var selected = orderById(wanted) || active || state.orders[0];
    var list = state.orders.slice().sort(function (a, b) {
      var aLive = a.statusIndex < 5 ? 1 : 0, bLive = b.statusIndex < 5 ? 1 : 0;
      if (aLive !== bLive) return bLive - aLive;
      return b.placedAt - a.placedAt;
    });

    return '<div class="page-head page-head--row"><div><h1>Your orders</h1><p>Track a live demo order and see your past ones. Pick an order from the list to see its details.</p></div>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-action="reset-demo">Reset demo data</button></div>' +
      '<div class="orders-layout">' +
        '<aside class="order-list-col" aria-label="All orders">' +
          '<h2 class="panel__title" style="padding:0 4px">All orders <small>' + state.orders.length + '</small></h2>' +
          '<div class="orders-list">' + list.map(function (o) { return orderRowHtml(o, selected.id); }).join("") + '</div>' +
        '</aside>' +
        '<div class="order-detail-col">' + orderDetailHtml(selected) + '</div>' +
      '</div>';
  }

  /* ---------------- Modals content ---------------- */
  function openLocationModal() {
    openModal("Where should we deliver?",
      '<p class="modal-info">These are sample addresses for this demo. Pick one to set your delivery location. You can edit the full address at checkout.</p>' +
      '<div class="option-list">' + SAMPLE_ADDRESSES.map(function (a) {
        var on = a.id === state.addressId;
        return '<button class="option-btn' + (on ? " is-selected" : "") + '" type="button" data-action="pick-address" data-id="' + a.id + '" aria-pressed="' + (on ? "true" : "false") + '">' +
          '<span class="option-btn__emoji" aria-hidden="true">' + a.emoji + '</span>' +
          '<span><span class="option-btn__title">' + a.label + ' · Sample address ' + (on ? '<span class="status-pill">Selected</span>' : '') + '</span>' +
          '<span class="option-btn__desc">' + esc(a.text) + '</span></span></button>';
      }).join("") + '</div>' +
      '<p class="sum-note" style="margin-top:12px">Delivery estimate for all sample addresses: about 30–45 minutes. This is an estimate, not a guarantee.</p>');
  }

  function openAccountModal() {
    openModal("Account (demo)",
      '<p class="modal-info">You are browsing as a <strong>guest</strong>. Sign-in is not part of this prototype.</p>' +
      '<p>Your cart, demo orders and saved delivery details stay on this device only. They are kept in your browser with localStorage.</p>' +
      '<div class="modal__actions">' +
        '<a class="btn btn--primary btn--block" href="#/orders" data-modal-close>View your orders</a>' +
        '<button class="btn btn--ghost btn--block" type="button" data-action="reset-demo">Reset demo data</button>' +
      '</div>');
  }

  function openHelpModal(orderId) {
    var o = orderById(orderId);
    var ref = o ? o.id : "your order";
    openModal("Help with " + ref,
      '<div class="modal-info"><strong>Demo support only.</strong> These contact details are samples. No call, email or ticket is real.</div>' +
      (o ? '<p>Current status: <strong>' + STAGES[o.statusIndex].title + '</strong>' + (o.statusIndex < 5 ? '. You can also use “Simulate next update” to preview the next step.' : '. This order is complete.') + '</p>' : '') +
      '<div class="option-list">' +
        '<button class="option-btn" type="button" data-action="call-support"><span class="option-btn__emoji" aria-hidden="true">📞</span><span><span class="option-btn__title">Call demo support</span><span class="option-btn__desc">1800-000-000 (sample number) · 9 AM to 9 PM</span></span></button>' +
        '<button class="option-btn" type="button" data-action="report-issue" data-id="' + esc(ref) + '"><span class="option-btn__emoji" aria-hidden="true">🛠️</span><span><span class="option-btn__title">Report a problem with this order</span><span class="option-btn__desc">Creates a sample support ticket in this demo. Nothing is sent.</span></span></button>' +
      '</div>' +
      '<div class="modal__actions modal__actions--row">' +
        '<button class="btn btn--ghost" type="button" data-action="copy-order" data-id="' + esc(ref) + '">Copy order ID</button>' +
        '<button class="btn btn--primary" type="button" data-modal-close>Close</button>' +
      '</div>');
  }

  function openResetModal() {
    openModal("Reset demo data?",
      '<p>This clears your demo cart, demo orders and saved checkout details on this device. It then adds the sample orders again so you can try tracking.</p>' +
      '<div class="modal__actions modal__actions--row">' +
        '<button class="btn btn--ghost" type="button" data-modal-close>Keep my data</button>' +
        '<button class="btn btn--danger-ghost" type="button" data-action="confirm-reset">Reset demo data</button>' +
      '</div>');
  }

  /* ---------------- Actions ---------------- */
  function focusAfterRender() {
    if (!pendingFocus) return;
    var id = pendingFocus.id, prefer = pendingFocus.prefer;
    pendingFocus = null;
    var holder = document.querySelector('[data-focus-key="' + id + '"]');
    if (!holder) return;
    var target = holder.matches("button") ? holder : (holder.querySelector('button[data-action="' + prefer + '"]') || holder.querySelector("button"));
    if (target) target.focus({ preventScroll: true });
  }

  function bumpCart() {
    var el = $("#cartLink");
    el.classList.remove("is-bump");
    void el.offsetWidth;
    el.classList.add("is-bump");
  }

  function changeQty(id, delta, mode) {
    var p = prodById[id];
    if (!p) return;
    var cur = state.cart[id] || 0;
    if (mode === "add" && !p.inStock) return;
    var nextQty = mode === "remove" ? 0 : Math.max(0, cur + delta);
    if (nextQty > 0) state.cart[id] = nextQty; else delete state.cart[id];
    saveState();
    updateHeader();

    var removed = nextQty === 0;
    if (mode === "add" && !removed) toast("Added <strong>" + esc(p.name) + "</strong> to cart");
    else if (removed) toast("Removed <strong>" + esc(p.name) + "</strong> from cart");
    if (!removed) bumpCart();

    var r = parseRoute();
    if (r.path === "checkout") { go("#/cart"); return; }
    // On browse, only the results grid needs an update. Everywhere else, re-render the view.
    if (r.path === "browse") {
      pendingFocus = removed ? null : { id: id, prefer: delta > 0 || mode === "add" ? "inc" : "dec" };
      updateBrowseResults();
      focusAfterRender();
    } else {
      pendingFocus = removed ? null : { id: id, prefer: delta > 0 || mode === "add" ? "inc" : "dec" };
      render();
    }
  }

  function simulateOrder(id) {
    var o = orderById(id);
    if (!o || o.statusIndex >= 5) return;
    var last = o.history.length ? o.history[o.history.length - 1].at : o.placedAt;
    var at = Math.max(Date.now(), last + 1000);
    o.statusIndex += 1;
    if (o.statusIndex === 3 && !o.partner) o.partner = o.nextPartner || DEMO_PARTNERS[0];
    o.history.push({ status: o.statusIndex, at: at });
    saveState();
    updateHeader();
    render();
    var st = STAGES[o.statusIndex];
    if (o.statusIndex === 5) toast("Order <strong>" + o.id + "</strong> delivered (demo) 🎉", 3200);
    else if (o.statusIndex === 3) toast("Update: <strong>Picked up</strong> by " + esc(o.partner.name) + " (demo partner)");
    else toast("Update: <strong>" + esc(st.title) + "</strong>");
  }

  function resetDemo() {
    state = seedState();
    saveState();
    ui.query = "";
    setSearchValue("");
    closeModal();
    updateHeader();
    go("#/home");
    toast("Demo data was reset. Sample orders are back.");
  }

  function copyText(text, okHtml) {
    var done = function () { toast(okHtml); };
    var fallback = function () {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        document.execCommand("copy");
        ta.remove(); done();
      } catch (e) { toast("Order ID: <strong>" + esc(text) + "</strong>"); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  function handleAction(el) {
    var action = el.getAttribute("data-action");
    var id = el.getAttribute("data-id");
    switch (action) {
      case "add": changeQty(id, 1, "add"); break;
      case "inc": changeQty(id, 1, "inc"); break;
      case "dec": changeQty(id, -1, "dec"); break;
      case "remove": changeQty(id, -1, "remove"); break;
      case "select-order":
        if (location.hash === "#/orders?id=" + id) render();
        else location.hash = "#/orders?id=" + id;
        break;
      case "simulate": simulateOrder(id); break;
      case "clear-filters":
        ui.query = ""; ui.cat = "all"; setSearchValue("");
        go("#/browse");
        break;
      case "reset-demo": openResetModal(); break;
      case "confirm-reset": resetDemo(); break;
      case "pick-address": {
        state.addressId = id;
        saveState();
        updateHeader();
        closeModal();
        var addr = SAMPLE_ADDRESSES.find(function (a) { return a.id === id; });
        toast("Delivery location set to <strong>" + addr.label + " · Sample address</strong>");
        var r = parseRoute();
        if (r.path === "checkout") {
          var field = document.getElementById("co-address");
          if (field) { field.value = addr.text; setFieldError("address", ""); }
        }
        break;
      }
      case "open-help": openHelpModal(id); break;
      case "copy-order":
        copyText(id, "Order ID <strong>" + esc(id) + "</strong> copied.");
        break;
      case "call-demo":
        toast("Demo only: no call is placed.");
        break;
      case "call-support":
        toast("Demo only: 1800-000-000 is a sample number.");
        break;
      case "report-issue":
        closeModal();
        toast("Sample support ticket created for <strong>" + esc(id) + "</strong>. Nothing was sent.", 3200);
        break;
      default: break;
    }
  }

  /* ---------------- Router ---------------- */
  function parseRoute() {
    var raw = location.hash.replace(/^#\/?/, "");
    var parts = raw.split("?");
    var path = parts[0] || "home";
    var params = new URLSearchParams(parts[1] || "");
    return { path: path, params: params };
  }

  function go(hash) {
    if (location.hash === hash) { handleRoute(); }
    else location.hash = hash;
  }

  function render() {
    var r = parseRoute();
    var path = r.path;
    var params = r.params;
    var html = "";

    if (path === "home") {
      html = homeHtml();
    } else if (path === "browse") {
      ui.cat = params.get("cat") && catById[params.get("cat")] ? params.get("cat") : "all";
      ui.query = params.get("q") || "";
      setSearchValue(ui.query);
      html = browseHtml();
    } else if (path === "cart") {
      html = cartHtml();
    } else if (path === "checkout") {
      html = checkoutHtml();
    } else if (path === "confirm") {
      html = confirmHtml(params);
    } else if (path === "orders") {
      html = ordersHtml(params);
    }

    viewRoot.innerHTML = html;
    updateNav(path);

    // Keep the header search showing the active query only on browse.
    if (path !== "browse" && ui.query) { ui.query = ""; setSearchValue(""); }

    // Hero image fallback when the asset cannot load.
    var heroImg = $("#heroImg");
    if (heroImg) {
      var markMissing = function () { var art = $("#heroArt"); if (art) art.classList.add("no-img"); };
      heroImg.addEventListener("error", markMissing);
      if (heroImg.complete && heroImg.naturalWidth === 0) markMissing();
    }

    focusAfterRender();
  }

  function handleRoute() {
    var r = parseRoute();
    if (ROUTES.indexOf(r.path) === -1) {
      location.replace("#/home");
      return;
    }
    var path = r.path;
    var pathChanged = ui.lastPath !== path;
    ui.lastPath = path;
    render();
    if (pathChanged) {
      window.scrollTo({ top: 0, behavior: "auto" });
      updateHeaderCompact();
      // Move focus to the main heading after navigation, unless the user is typing in search.
      var heading = viewRoot.querySelector("h1");
      if (heading && document.activeElement !== searchInput) {
        heading.setAttribute("tabindex", "-1");
        heading.style.outline = "none";
        heading.focus({ preventScroll: true });
      }
    }
  }

  /* ---------------- Header interactions ---------------- */
  function onSearchInput() {
    ui.query = searchInput.value;
    searchClear.hidden = !ui.query;
    var r = parseRoute();
    if (r.path === "browse") {
      var cat = r.params.get("cat") && catById[r.params.get("cat")] ? r.params.get("cat") : "all";
      ui.cat = cat;
      updateBrowseResults();
      var h = "#/browse?cat=" + encodeURIComponent(cat) + (ui.query ? "&q=" + encodeURIComponent(ui.query) : "");
      try { history.replaceState(null, "", h); } catch (e) { /* ignore */ }
    } else if (ui.query) {
      location.hash = "#/browse?q=" + encodeURIComponent(ui.query);
    }
  }

  function submitSearch() {
    var q = searchInput.value.trim();
    ui.query = q;
    var r = parseRoute();
    if (r.path === "browse") {
      onSearchInput();
    } else {
      location.hash = "#/browse" + (q ? "?q=" + encodeURIComponent(q) : "");
    }
  }

  /* ---------------- Event wiring ---------------- */
  document.addEventListener("click", function (e) {
    var actionEl = e.target.closest("[data-action]");
    if (actionEl) {
      e.preventDefault();
      handleAction(actionEl);
      return;
    }
    var closeEl = e.target.closest("[data-modal-close]");
    if (closeEl) {
      // Links with data-modal-close should still navigate.
      if (closeEl.tagName === "A" && closeEl.getAttribute("href")) {
        closeModal();
      } else {
        e.preventDefault();
        closeModal();
      }
    }
  });

  document.addEventListener("submit", function (e) {
    if (e.target.id === "searchForm") {
      e.preventDefault();
      submitSearch();
    } else if (e.target.id === "checkoutForm") {
      e.preventDefault();
      handlePlaceOrder(e.target);
    }
  });

  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.id === "searchInput") { onSearchInput(); return; }
    if (t.id && t.id.indexOf("co-") === 0 && t.closest("#checkoutForm")) {
      var name = t.id.slice(3);
      if (name !== "note") setFieldError(name, "");
      var errBox = $("#formError");
      if (errBox && !errBox.hidden) {
        errBox.hidden = true;
      }
    }
  });

  searchInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); submitSearch(); }
  });
  searchClear.addEventListener("click", function () {
    searchInput.value = "";
    ui.query = "";
    searchClear.hidden = true;
    var r = parseRoute();
    if (r.path === "browse") {
      updateBrowseResults();
      var cat = r.params.get("cat") ? r.params.get("cat") : "all";
      try { history.replaceState(null, "", "#/browse?cat=" + encodeURIComponent(cat)); } catch (err) { /* ignore */ }
    }
    searchInput.focus();
  });

  $("#locateBtn").addEventListener("click", openLocationModal);
  $("#accountBtn").addEventListener("click", openAccountModal);

  modal.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.preventDefault(); closeModal(); return; }
    if (e.key === "Tab") {
      var focusables = Array.prototype.slice.call(modalPanel.querySelectorAll('button:not([disabled]), a[href], input, textarea, select, [tabindex]:not([tabindex="-1"])')).filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === modalPanel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  window.addEventListener("hashchange", handleRoute);

  // Compact sticky header on phones once the page is scrolled (CSS only applies it below 900 px).
  var siteHeaderEl = document.getElementById("siteHeader");
  function updateHeaderCompact() {
    siteHeaderEl.classList.toggle("is-compact", window.scrollY > 80);
  }
  window.addEventListener("scroll", updateHeaderCompact, { passive: true });

  // Keep ETA text fresh on long-lived tabs.
  setInterval(function () {
    if (document.hidden) return;
    var r = parseRoute();
    if (r.path === "home" || r.path === "orders") render();
  }, 60000);

  /* ---------------- Boot ---------------- */
  if (!location.hash || ROUTES.indexOf(parseRoute().path) === -1) {
    try { history.replaceState(null, "", "#/home"); } catch (e) { location.hash = "#/home"; }
  }
  updateHeader();
  handleRoute();
  updateHeaderCompact();
})();
