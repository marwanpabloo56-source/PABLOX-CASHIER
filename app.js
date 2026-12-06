/* =========================================================
   PABLOX Cashier — v1.0
   كاشير عربي شغال أوفلاين (PWA) — بيانات محفوظة على الجهاز
   ========================================================= */
(function () {
  "use strict";

  const DB_KEY = "pablox.cashier.v1";

  /* ---------------- helpers ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const num = (n) => {
    const v = round2(n);
    return Number.isInteger(v) ? String(v) : v.toFixed(2);
  };
  const money = (n) => num(n) + " ج.م";
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n, l) => String(n).padStart(l, "0");

  function dateKey(d) {
    const x = d instanceof Date ? d : new Date(d);
    return `${x.getFullYear()}-${pad(x.getMonth() + 1, 2)}-${pad(x.getDate(), 2)}`;
  }
  function fmtTime(iso) {
    const d = new Date(iso);
    let h = d.getHours();
    const m = pad(d.getMinutes(), 2);
    const ap = h >= 12 ? "م" : "ص";
    h = h % 12 || 12;
    return `${h}:${m} ${ap}`;
  }
  function fmtDate(iso) {
    const d = new Date(iso);
    return `${pad(d.getDate(), 2)}/${pad(d.getMonth() + 1, 2)}/${d.getFullYear()}`;
  }
  function fmtDateLong(d) {
    try {
      return new Date(d).toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    } catch (e) {
      return fmtDate(d);
    }
  }

  function toast(msg, kind) {
    const t = $("#toast");
    t.textContent = msg;
    t.className = "toast show " + (kind || "");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.className = "toast " + (kind || "")), 2400);
  }

  /* ---------------- seed data ---------------- */
  function seed() {
    const C = [
      { id: "c-q1", name: "بيتزا إيطالي", icon: "c-pizza" },
      { id: "c-q2", name: "بيتزا شرقي", icon: "c-pizza" },
      { id: "c-q3", name: "فطير حشو داخلي", icon: "c-crepe" },
      { id: "c-q4", name: "فطائر حادق", icon: "c-crepe" },
      { id: "c-q5", name: "فطائر حلو", icon: "c-sweet" },
      { id: "c-q6", name: "كريب اللحوم والفراخ", icon: "c-crepe" },
      { id: "c-q7", name: "كريب الجبنة", icon: "c-crepe" },
      { id: "c-q8", name: "كريب حلو", icon: "c-sweet" },
      { id: "c-q9", name: "صاروخ", icon: "c-sandwich" },
      { id: "c-q10", name: "الإضافات", icon: "c-fries" },
    ];
    const I = [
      ["بيتزا سجق بلدي قطع (أصابع)", 200.0, "c-q1", ["135","200","270"]],
      ["بيتزا مارجريتا", 125.0, "c-q1", ["85","125","170"]],
      ["بيتزا عشاق الجبن", 150.0, "c-q1", ["100","150","200"]],
      ["بيتزا سجق اسكندراني", 125.0, "c-q1", ["85","125","170"]],
      ["بيتزا سجق مدخن", 150.0, "c-q1", ["100","150","200"]],
      ["بيتزا سجق بلدي", 170.0, "c-q1", ["115","170","230"]],
      ["بيتزا سوسيس", 150.0, "c-q1", ["100","150","200"]],
      ["بيتزا باللحمة", 190.0, "c-q1", ["125","190","250"]],
      ["بيتزا بسطرمة", 200.0, "c-q1", ["135","200","270"]],
      ["بيتزا سلامي", 200.0, "c-q1", ["130","200","260"]],
      ["بيتزا مشروم", 150.0, "c-q1", ["100","150","200"]],
      ["بيتزا ميكس لحوم", 225.0, "c-q1", ["150","225","300"]],
      ["بيتزا سوبر سوبريم", 225.0, "c-q1", ["150","225","300"]],
      ["بيتزا رومي مدخن", 195.0, "c-q1", ["130","195","260"]],
      ["بيتزا تونة", 165.0, "c-q1", ["110","165","220"]],
      ["بيتزا سي فوود", 400.0, "c-q1", ["300","400","500"]],
      ["بيتزا جمبري", 400.0, "c-q1", ["300","400","500"]],
      ["حواوشي إيطالي", 190.0, "c-q1", ["125","190","250"]],
      ["بيتزا فراخ", 195.0, "c-q2", ["130","195","260"]],
      ["بيتزا فراخ باربكيو أو رانش", 225.0, "c-q2", ["150","225","300"]],
      ["بيتزا فراخ بيج تيستي", 225.0, "c-q2", ["150","225","300"]],
      ["بيتزا مشكل فراخ", 240.0, "c-q2", ["160","240","320"]],
      ["بيتزا سجق بلدي قطع (أصابع)", 195.0, "c-q2", ["130","195","260"]],
      ["بيتزا خضار", 120.0, "c-q2", ["80","120","160"]],
      ["بيتزا مشكل جبن", 140.0, "c-q2", ["95","140","190"]],
      ["بيتزا سجق اسكندراني", 120.0, "c-q2", ["80","120","160"]],
      ["بيتزا سجق مدخن", 135.0, "c-q2", ["95","135","190"]],
      ["بيتزا سجق بلدي فطيرة", 165.0, "c-q2", ["110","165","220"]],
      ["بيتزا سوسيس", 145.0, "c-q2", ["95","145","190"]],
      ["بيتزا باللحمة", 180.0, "c-q2", ["120","180","240"]],
      ["بيتزا بسطرمة", 185.0, "c-q2", ["125","185","250"]],
      ["بيتزا سلامي", 180.0, "c-q2", ["120","180","240"]],
      ["بيتزا مشروم", 150.0, "c-q2", ["100","150","200"]],
      ["بيتزا ميكس لحوم", 225.0, "c-q2", ["150","225","300"]],
      ["بيتزا سوبر سوبريم", 200.0, "c-q2", ["150","200","300"]],
      ["بيتزا رومي مدخن", 180.0, "c-q2", ["120","180","240"]],
      ["بيتزا تونة", 150.0, "c-q2", ["100","150","200"]],
      ["بيتزا سي فوود", 400.0, "c-q2", ["300","400","500"]],
      ["بيتزا جمبري", 400.0, "c-q2", ["300","400","500"]],
      ["شاورما فراخ أو لحمة (بيتزا شرقي)", 225.0, "c-q2", ["150","225","300"]],
      ["فطيرة فراخ أو استريبس", 195.0, "c-q3", ["130","195","260"]],
      ["فطيرة فراخ باربكيو أو رانش", 225.0, "c-q3", ["150","225","300"]],
      ["فطيرة فراخ بيج تيستي", 225.0, "c-q3", ["150","225","300"]],
      ["فطيرة مشكل فراخ", 240.0, "c-q3", ["160","240","320"]],
      ["فطيرة سجق مدخن", 140.0, "c-q3", ["95","140","190"]],
      ["فطيرة سجق بلدي فطيرة", 165.0, "c-q3", ["110","165","220"]],
      ["فطيرة سوسيس", 140.0, "c-q3", ["95","140","190"]],
      ["فطيرة باللحمة", 180.0, "c-q3", ["120","180","240"]],
      ["فطيرة بسطرمة", 185.0, "c-q3", ["125","185","250"]],
      ["فطيرة سلامي", 180.0, "c-q3", ["120","180","240"]],
      ["فطيرة مشروم", 150.0, "c-q3", ["100","150","200"]],
      ["فطيرة ميكس لحوم", 225.0, "c-q3", ["150","225","300"]],
      ["فطيرة سوبر سوبريم", 225.0, "c-q3", ["150","225","300"]],
      ["فطيرة رومي مدخن", 180.0, "c-q3", ["120","180","240"]],
      ["فطيرة تونة", 150.0, "c-q3", ["100","150","200"]],
      ["فطيرة سي فوود", 400.0, "c-q3", ["300","400","500"]],
      ["فطيرة جمبري", 400.0, "c-q3", ["300","400","500"]],
      ["شاورما فراخ أو لحمة (فطير حشو)", 225.0, "c-q3", ["150","225","300"]],
      ["فطيرة فراخ كيري", 225.0, "c-q4", null],
      ["فطيرة سجق بلدي كيري", 200.0, "c-q4", null],
      ["فطيرة بسطرمة كيري", 215.0, "c-q4", null],
      ["فطيرة زنجر كيري", 225.0, "c-q4", null],
      ["سجق اسكندراني كيري", 150.0, "c-q4", null],
      ["فطيرة مشلتت سادة", 250.0, "c-q4", ["150","250","350"]],
      ["فطيرة جبنه رومي سادة", 130.0, "c-q4", ["90","130","180"]],
      ["فطيرة جبنة رومي زيتون", 130.0, "c-q4", ["90","130","180"]],
      ["جبنة رومي وزيتون وبيض", 130.0, "c-q4", null],
      ["فطيرة جبنة قديمة قليوبي", 110.0, "c-q4", ["75","110","150"]],
      ["فطيرة حلو باللبن والبلح", 135.0, "c-q5", ["90","135","180"]],
      ["فطيرة حلو باللبن", 90.0, "c-q5", ["60","90","120"]],
      ["فطيرة باللبن والحشو", 135.0, "c-q5", ["90","135","180"]],
      ["فطيرة شكولاته بيضاء", 135.0, "c-q5", ["95","135","190"]],
      ["فطيرة حلو سادة", 70.0, "c-q5", ["40","70","100"]],
      ["فطيرة حلو بالبسبوسة", 105.0, "c-q5", ["70","105","140"]],
      ["فطيرة بسبوسة وقشطة", 180.0, "c-q5", ["120","180","240"]],
      ["فطيرة بسبوسة وكاستر", 120.0, "c-q5", ["90","120","180"]],
      ["فطيرة محشية", 90.0, "c-q5", ["60","90","120"]],
      ["فطيرة قشطة وعسل", 150.0, "c-q5", ["100","150","200"]],
      ["قشطة وعسل ومكسرات", 185.0, "c-q5", ["125","185","250"]],
      ["فطيرة بالكاستر سادة", 90.0, "c-q5", ["60","90","120"]],
      ["فطيرة بالمربى والقشطة", 185.0, "c-q5", ["125","185","250"]],
      ["فطيرة بالمربى والحشو", 150.0, "c-q5", ["100","150","200"]],
      ["فطيرة بالمكسرات", 165.0, "c-q5", ["110","165","220"]],
      ["فطيرة بسبوسة كاستر حشو", 165.0, "c-q5", ["110","165","220"]],
      ["فطيرة اللوتس", 210.0, "c-q5", ["140","210","280"]],
      ["فطيرة كاستر ولبن", 120.0, "c-q5", ["80","120","160"]],
      ["قشطة وعسل وشيكولاته", 195.0, "c-q5", ["130","195","260"]],
      ["فطيرة الشيكولاته والعسل", 150.0, "c-q5", ["105","150","200"]],
      ["فطيرة بالكريمة", 105.0, "c-q5", ["70","105","140"]],
      ["كريمة ومكسرات وفواكه", 145.0, "c-q5", ["100","145","190"]],
      ["فطيرة مكس حلو القليوبي", 200.0, "c-q5", ["140","200","270"]],
      ["فطيرة شيكولاته وكاستر", 140.0, "c-q5", ["95","140","190"]],
      ["شيكولاته وموز وفراولة", 195.0, "c-q5", ["130","195","260"]],
      ["شكولاته ولبن وجوز هند", 165.0, "c-q5", ["110","165","220"]],
      ["كريب رومي مدخن (سموك ترك)", 110.0, "c-q6", null],
      ["كريب لحمة", 110.0, "c-q6", null],
      ["كريب برجر جامبو", 110.0, "c-q6", null],
      ["كريب ميكس لحوم", 150.0, "c-q6", null],
      ["كريب كفتة", 110.0, "c-q6", null],
      ["كريب ميكس فراخ", 150.0, "c-q6", null],
      ["كريب سوبر كرانشي", 130.0, "c-q6", null],
      ["باكيت بطاطس", 50.0, "c-q6", ["30","50","60"]],
      ["كريب بطاطس", 60.0, "c-q6", null],
      ["كريب مشروم", 90.0, "c-q6", null],
      ["كريب تونة", 90.0, "c-q6", null],
      ["كريب الجمبري", 250.0, "c-q6", null],
      ["كريب موتزريلا", 50.0, "c-q7", null],
      ["كريب جبنة رومي", 50.0, "c-q7", null],
      ["كريب جبنة كيري", 70.0, "c-q7", null],
      ["كريب عشاق الجبن", 70.0, "c-q7", null],
      ["كريب شيكولاته توينكز أو بوريو", 70.0, "c-q8", null],
      ["كريب شيكولاته وموز", 80.0, "c-q8", null],
      ["كريب شيكولاته ومكسرات", 80.0, "c-q8", null],
      ["كريب شيكولاته وقشطة وعسل", 90.0, "c-q8", null],
      ["كريب فواكة (فاكهة الموسم)", 90.0, "c-q8", null],
      ["صاروخ بالفراخ", 130.0, "c-q9", null],
      ["صاروخ سجق بلدي", 110.0, "c-q9", null],
      ["صاروخ سجق مدخن", 95.0, "c-q9", null],
      ["صاروخ بالمشروم", 100.0, "c-q9", null],
      ["صاروخ جبن مشكل", 95.0, "c-q9", null],
      ["صاروخ مكس لحوم", 150.0, "c-q9", null],
      ["صاروخ سجق اسكندراني", 80.0, "c-q9", null],
      ["صاروخ فراخ رانش", 150.0, "c-q9", null],
      ["صاروخ مشكل فراخ", 160.0, "c-q9", null],
      ["صاروخ جمبري", 300.0, "c-q9", null],
      ["صاروخ باللحمة", 100.0, "c-q9", null],
      ["صاروخ بالخضار", 80.0, "c-q9", null],
      ["صاروخ تونة", 100.0, "c-q9", null],
      ["سافت كراست", 30.0, "c-q10", null],
      ["طبق جبنة", 15.0, "c-q10", null],
      ["بطاطس مخللة", 10.0, "c-q10", null],
      ["تومية", 15.0, "c-q10", null],
    ];
    return {
      v: 1,
      settings: {
        shopName: "بيتزا وكريب القليوبي",
        phone: "",
        address: "",
        taxRate: 0,
        footer: "القليوبي — الطعم اللي ملوش منافس",
        theme: "gold",
        mode: "dark",
        extras: [
          { name: "جبنة زيادة", price: 15 },
          { name: "تومية", price: 10 },
          { name: "صوص حار", price: 5 },
          { name: "مخلل", price: 5 },
          { name: "بصل", price: 5 },
        ],
      },
      categories: C,
      items: I.map(([name, price, catId, sizes]) => ({
        id: uid(),
        name,
        price,
        catId,
        active: true,
        sizes: sizes
          ? [
              { label: "صغير", price: round2(sizes[0]) },
              { label: "وسط", price: round2(sizes[1]) },
              { label: "كبير", price: round2(sizes[2]) },
            ]
          : null,
      })),
      orders: [],
      counter: 1,
      discountType: "amount",
      payMethod: "cash",
    };
  }

  /* ---------------- category visuals ---------------- */
  const CAT_ICONS = ["c-burger", "c-sandwich", "c-grill", "c-chicken", "c-fries", "c-cold", "c-hot", "c-sweet", "c-fish", "c-pizza", "c-crepe"];
  const CAT_IMG = {
    "c-q1": ["./c-q1.jpg", "./c-q1-b.jpg", "./c-q1-c.jpg", "./c-q1-d.jpg"],
    "c-q2": ["./c-q2.jpg", "./c-q2-b.jpg"],
    "c-q3": ["./c-q3.jpg"],
    "c-q4": ["./c-q4.jpg"],
    "c-q5": ["./c-q5.jpg"],
    "c-q6": ["./c-q6.jpg"],
    "c-q7": ["./c-q7.jpg"],
    "c-q8": ["./c-q8.jpg"],
    "c-q9": ["./c-q9.jpg"],
    "c-q10": ["./c-q10.jpg"],
  };
  function catImage(cat, seed) {
    const id = cat && cat.id;
    let list = (cat && cat.img ? [cat.img] : CAT_IMG[id]) || CAT_IMG["c-q1"];
    if (window.PAB_IMG && id) {
      list = list.map((src) => {
        const key = src.replace("./", "").replace(".jpg", "");
        return window.PAB_IMG[key] || src;
      });
    }
    if (!seed) return list[0];
    let h = 7;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 9973;
    return list[h % list.length];
  }

  function catIconId(cat) {
    if (!cat) return "c-burger";
    if (cat.icon && cat.icon.indexOf("c-") === 0) return cat.icon;
    return "c-burger";
  }
  function catHue(cat) {
    const i = db.categories.findIndex((c) => c.id === (cat && cat.id));
    return (Math.max(0, i) * 41 + 18) % 360;
  }
  function iconSVG(id, cls) {
    return `<svg class="${cls || "cat-ic"}" viewBox="0 0 24 24"><use href="#${id}"/></svg>`;
  }

  /* ---------------- state ---------------- */
  let db;
  function load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return seed();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items)) return seed();
      parsed.settings = Object.assign(
        { shopName: "بيتزا وكريب القليوبي", phone: "", address: "", taxRate: 0, footer: "شكراً لزيارتكم", theme: "gold", mode: "dark" },
        parsed.settings || {}
      );
      if (!Array.isArray(parsed.settings.extras)) {
        parsed.settings.extras = [
          { name: "جبنة زيادة", price: 15 },
          { name: "تومية", price: 10 },
          { name: "صوص حار", price: 5 },
          { name: "مخلل", price: 5 },
          { name: "بصل", price: 5 },
        ];
      }
      parsed.categories = parsed.categories || [];
      parsed.orders = parsed.orders || [];
      parsed.counter = parsed.counter || 1;
      return parsed;
    } catch (e) {
      return seed();
    }
  }
  function save() {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {
      toast("مش قادر أحفظ البيانات على الجهاز", "err");
    }
  }

  /* ---------------- cart (in-memory) ---------------- */
  let cart = []; // {itemId, name, price, qty}
  let activeCat = "all";
  let searchTerm = "";

  function cartTotals() {
    const subtotal = round2(cart.reduce((s, l) => s + l.price * l.qty, 0));
    const dv = Math.max(0, Number($("#discountValue").value) || 0);
    const dtype = db.discountType;
    let discount = dtype === "percent" ? round2((subtotal * Math.min(dv, 100)) / 100) : round2(dv);
    discount = Math.min(discount, subtotal);
    const afterDiscount = round2(subtotal - discount);
    const taxRate = Math.max(0, Number(db.settings.taxRate) || 0);
    const tax = round2((afterDiscount * taxRate) / 100);
    const total = round2(afterDiscount + tax);
    return { subtotal, discount, tax, total, taxRate };
  }

  /* ---------------- rendering: POS ---------------- */
  function renderChips() {
    const el = $("#catChips");
    const counts = {};
    db.items.forEach((i) => (counts[i.catId] = (counts[i.catId] || 0) + 1));
    let html = `<button class="chip ${activeCat === "all" ? "active" : ""}" data-cat="all">الكل (${db.items.filter((i) => i.active).length})</button>`;
    db.categories.forEach((c) => {
      html += `<button class="chip ${activeCat === c.id ? "active" : ""}" data-cat="${c.id}" style="--h:${catHue(c)}">${iconSVG(catIconId(c), "chip-ic")} ${esc(c.name)}</button>`;
    });
    el.innerHTML = html;
  }

  function renderMenu() {
    renderChips();
    const grid = $("#itemGrid");
    const q = searchTerm.trim().toLowerCase();
    const list = db.items.filter(
      (i) => i.active && (activeCat === "all" || i.catId === activeCat) && (!q || i.name.toLowerCase().includes(q))
    );
    $("#menuEmpty").classList.toggle("hidden", list.length > 0);
    const inCart = {};
    cart.forEach((l) => (inCart[l.itemId] = (inCart[l.itemId] || 0) + l.qty));
    grid.innerHTML = list
      .map((i) => {
        const cat = db.categories.find((c) => c.id === i.catId);
        const from = i.sizes && i.sizes.length ? i.sizes[0].price : i.price;
        return `<button class="item-card" data-open="${i.id}" style="--h:${catHue(cat)}">
          <div class="card-img"><img src="${catImage(cat, i.name)}" alt="${esc(i.name)}" loading="lazy" decoding="async" /></div>
          ${inCart[i.id] ? `<span class="item-qty">${inCart[i.id]}</span>` : ""}
          <div class="card-body">
            <div class="item-name">${esc(i.name)}</div>
            <div class="item-price"><b>${num(from)}</b><small>ج.م</small></div>
          </div>
        </button>`;
      })
      .join("");
  }

  function renderCart() {
    const wrap = $("#cartLines");
    const empty = $("#cartEmpty");
    $("#cartNo").textContent = "#" + pad(db.counter, 4);
    if (!cart.length) {
      wrap.innerHTML = "";
      empty.classList.remove("hidden");
    } else {
      empty.classList.add("hidden");
      wrap.innerHTML = cart
        .map((l, idx) => {
          const bits = [];
          if (l.size) bits.push(l.size);
          if (l.extras && l.extras.length) bits.push(l.extras.map((e) => e.name).join(" + "));
          const meta = bits.length ? bits.join(" · ") : "";
          return `<div class="line">
            <div class="line-main">
              <div class="line-name">${esc(l.name)}</div>
              ${meta ? `<div class="line-tags">${esc(meta)}</div>` : ""}
              <div class="line-meta">${num(l.price)} × ${l.qty}</div>
            </div>
            <div class="line-ctl">
              <div class="stepper">
                <button data-dec="${idx}" aria-label="أقل"><svg class="ic"><use href="#i-minus"/></svg></button>
                <span>${l.qty}</span>
                <button data-inc="${idx}" aria-label="أكتر"><svg class="ic"><use href="#i-plus"/></svg></button>
              </div>
            </div>
            <div class="line-total">${num(l.price * l.qty)}</div>
            <button class="line-del" data-del="${idx}" aria-label="امسح"><svg class="ic"><use href="#i-x"/></svg></button>
          </div>`;
        })
        .join("");
    }
    renderTotals();
  }

  function renderTotals() {
    const t = cartTotals();
    $("#sumSubtotal").textContent = money(t.subtotal);
    $("#sumTax").textContent = money(t.tax);
    const totalEl = $("#sumTotal");
    const next = num(t.total);
    if (totalEl.textContent.trim() !== next) {
      totalEl.textContent = next;
      totalEl.classList.remove("bump");
      void totalEl.offsetWidth;
      totalEl.classList.add("bump");
    }
    $("#taxRow").classList.toggle("hidden", !(t.taxRate > 0));
    $("#taxPct").textContent = t.taxRate;
    $("#checkout").disabled = cart.length === 0;
  }

  /* ---------------- cart ops ---------------- */
  function addLine(item, size, extras, qty) {
    const base = size ? round2(size.price) : round2(item.price);
    const add = (extras || []).reduce((s, e) => s + round2(e.price), 0);
    const price = round2(base + add);
    const key = item.id + "|" + (size ? size.label : "") + "|" + (extras || []).map((e) => e.name).join(",");
    const line = cart.find((l) => l.key === key);
    if (line) line.qty += qty;
    else
      cart.push({
        key,
        itemId: item.id,
        name: item.name,
        size: size ? size.label : "",
        extras: (extras || []).map((e) => ({ name: e.name, price: round2(e.price) })),
        price,
        qty,
      });
    renderCart();
    renderMenu();
  }

  /* ---------------- item detail (size + extras) ---------------- */
  function openItemDetail(itemId) {
    const item = db.items.find((i) => i.id === itemId);
    if (!item) return;
    const cat = db.categories.find((c) => c.id === item.catId);
    const sizes =
      Array.isArray(item.sizes) && item.sizes.length ? item.sizes : [{ label: "", price: round2(item.price) }];
    const extras = item.catId === "c-q10" ? [] : db.settings.extras || [];
    const defSize = sizes.length === 3 ? 1 : 0;

    const sizeHTML = sizes
      .map(
        (s, i) => `<button class="size-opt ${i === defSize ? "active" : ""}" data-size="${i}">
          <span>${esc(s.label || "سعر")}</span><b>${num(s.price)} ج.م</b>
        </button>`
      )
      .join("");
    const extraHTML = extras.length
      ? extras
          .map(
            (e, i) => `<label class="extra">
              <input type="checkbox" data-extra="${i}" />
              <span class="extra-name">${esc(e.name)}</span>
              <b class="extra-price">+${num(e.price)}</b>
            </label>`
          )
          .join("")
      : "";

    openModal(
      `<div class="sheet">
        <div class="sheet-img">
          <img src="${catImage(cat, item.name)}" alt="${esc(item.name)}" />
          <button class="sheet-x" data-close aria-label="قفل"><svg class="ic"><use href="#i-x"/></svg></button>
          <div class="sheet-cat">${esc(cat ? cat.name : "")}</div>
        </div>
        <div class="sheet-body">
          <h3 class="sheet-title">${esc(item.name)}</h3>
          ${sizes.length > 1 ? `<div class="field-label">الحجم</div><div class="size-opts" id="sizeOpts">${sizeHTML}</div>` : ""}
          ${extraHTML ? `<div class="field-label">إضافات</div><div class="extra-list" id="extraList">${extraHTML}</div>` : ""}
          <div class="sheet-foot">
            <div class="qty-box">
              <button data-q="-1" aria-label="أقل"><svg class="ic"><use href="#i-minus"/></svg></button>
              <span id="detailQty">1</span>
              <button data-q="1" aria-label="أكتر"><svg class="ic"><use href="#i-plus"/></svg></button>
            </div>
            <button class="btn primary big" id="detailAdd">أضف للأوردر · <span id="detailTotal">${num(sizes[defSize].price)} ج.م</span></button>
          </div>
        </div>
      </div>`,
      true
    );
    $("#modal").classList.add("sheet-modal");

    let sizeIdx = defSize;
    let qty = 1;

    function currentPrice() {
      const size = sizes.length > 1 ? sizes[sizeIdx] : sizes[0];
      let p = round2(size.price);
      $$("#extraList input:checked").forEach((c) => (p += round2(extras[+c.dataset.extra].price)));
      return round2(p);
    }
    function refresh() {
      $("#detailQty").textContent = qty;
      $("#detailTotal").textContent = num(currentPrice() * qty) + " ج.م";
    }
    if (sizes.length > 1) {
      $("#sizeOpts").addEventListener("click", (e) => {
        const b = e.target.closest("[data-size]");
        if (!b) return;
        sizeIdx = +b.dataset.size;
        $$("#sizeOpts .size-opt").forEach((x) => x.classList.toggle("active", x === b));
        refresh();
      });
    }
    $("#modal").addEventListener("change", (e) => {
      if (e.target.matches("[data-extra]")) refresh();
    });
    $("#modal").addEventListener("click", (e) => {
      const q = e.target.closest("[data-q]");
      if (q) {
        qty = Math.max(1, qty + Number(q.dataset.q));
        refresh();
      }
      if (e.target.closest("[data-close]")) closeModal();
    });
    $("#detailAdd").addEventListener("click", () => {
      const size = sizes.length > 1 ? sizes[sizeIdx] : null;
      const chosen = [];
      $$("#extraList input:checked").forEach((c) => chosen.push(extras[+c.dataset.extra]));
      addLine(item, size, chosen, qty);
      closeModal();
      toast("اتضاف: " + item.name, "ok");
    });
    refresh();
  }

  /* ---------------- receipt ---------------- */
  function receiptHTML(order, forPrint) {
    const s = db.settings;
    const payTxt = order.payment === "visa" ? "فيزا" : "كاش";
    const lines = order.lines
      .map((l) => {
        const bits = [];
        if (l.size) bits.push(l.size);
        if (l.extras && l.extras.length) bits.push(l.extras.map((e) => e.name).join(" + "));
        return `<tr>
          <td class="qty">${l.qty}</td>
          <td>${esc(l.name)}${bits.length ? `<i class="rsub">${esc(bits.join(" · "))}</i>` : ""}</td>
          <td class="amt">${num(l.price * l.qty)}</td>
        </tr>`;
      })
      .join("");
    const mark = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="2" width="96" height="96" rx="26" fill="none" stroke="#000" stroke-width="5"/>
        <path d="M37 75V27h17.5c11.6 0 19 7 19 16.5S66.1 60 54.5 60H37" fill="none" stroke="#000" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="74" cy="74" r="4.4" fill="#000"/></svg>`;
    return `<div class="receipt" dir="rtl">
      <div class="brandline">${mark}<b>PABLOX</b><i>CASHIER</i></div>
      <div class="c shop">${esc(s.shopName || "PABLOX")}</div>
      ${s.address ? `<div class="c sub">${esc(s.address)}</div>` : ""}
      ${s.phone ? `<div class="c sub">ت: ${esc(s.phone)}</div>` : ""}
      <hr/>
      <div class="meta"><span>فاتورة #${pad(order.no, 4)}</span><span>${fmtDate(order.ts)}</span></div>
      <div class="meta"><span>الوقت: ${fmtTime(order.ts)}</span><span>${payTxt}</span></div>
      <hr/>
      <table>
        <thead><tr><th style="width:22px">كمية</th><th>الصنف</th><th style="text-align:left">القيمة</th></tr></thead>
        <tbody>${lines}</tbody>
      </table>
      <hr/>
      <div class="tot"><span>الإجمالي الفرعي</span><span>${num(order.subtotal)}</span></div>
      ${order.discount > 0 ? `<div class="tot"><span>خصم</span><span>-${num(order.discount)}</span></div>` : ""}
      ${order.tax > 0 ? `<div class="tot"><span>ضريبة (${order.taxRate}%)</span><span>${num(order.tax)}</span></div>` : ""}
      <div class="tot grand"><span>الإجمالي</span><span>${num(order.total)} ج.م</span></div>
      <div class="tot"><span>طريقة الدفع</span><span>${payTxt}</span></div>
      <div class="foot">${esc(s.footer || "")}</div>
      <div class="foot" style="opacity:.65;font-size:8.5px;letter-spacing:.18em">PABLOX CASHIER SYSTEM</div>
    </div>`;
  }

  function printOrder(order) {
    $("#printArea").innerHTML = receiptHTML(order, true);
    setTimeout(() => {
      window.print();
    }, 60);
  }

  /* ---------------- modal ---------------- */
  function openModal(html, wide) {
    const back = $("#modalBack");
    $("#modal").className = "modal" + (wide ? " wide" : "");
    $("#modal").innerHTML = html;
    back.classList.remove("hidden");
  }
  function closeModal() {
    $("#modalBack").classList.add("hidden");
    $("#modal").innerHTML = "";
  }
  $("#modalBack").addEventListener("click", (e) => {
    if (e.target.id === "modalBack") closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
    if (e.key === "F2") {
      e.preventDefault();
      switchView("pos");
      $("#search").focus();
    }
  });

  /* ---------------- checkout ---------------- */
  function checkout() {
    if (!cart.length) return;
    const t = cartTotals();
    const order = {
      id: uid(),
      no: db.counter,
      ts: new Date().toISOString(),
      lines: cart.map((l) => ({
        itemId: l.itemId,
        name: l.name,
        price: l.price,
        qty: l.qty,
        size: l.size || "",
        extras: l.extras || [],
      })),
      subtotal: t.subtotal,
      discount: t.discount,
      tax: t.tax,
      taxRate: t.taxRate,
      total: t.total,
      payment: db.payMethod,
    };
    db.orders.push(order);
    db.counter += 1;
    save();

    const lastOrder = order;
    cart = [];
    $("#discountValue").value = 0;
    renderCart();
    renderMenu();

    openModal(
      `<h3>تم حفظ الفاتورة #${pad(lastOrder.no, 4)}</h3>
       <div class="receipt-preview">${receiptHTML(lastOrder, false)}</div>
       <div class="modal-actions">
         <button class="btn primary" id="doPrint">🖨️ طباعة الفاتورة</button>
         <button class="btn" id="doClose">طلب جديد</button>
       </div>`
    );
    $("#doPrint").addEventListener("click", () => printOrder(lastOrder));
    $("#doClose").addEventListener("click", closeModal);
    toast("تم حفظ الأوردر #" + pad(lastOrder.no, 4), "ok");
    celebrate();
    refreshAfterOrder();
  }

  function refreshAfterOrder() {
    if ($("#view-orders").classList.contains("active")) renderOrders();
    if ($("#view-report").classList.contains("active")) renderReport();
  }

  /* ---------------- menu management ---------------- */
  function renderManage() {
    const counts = {};
    db.items.forEach((i) => (counts[i.catId] = (counts[i.catId] || 0) + 1));
    $("#catList").innerHTML = db.categories
      .map(
        (c) => `<div class="cat-row">
          <div>
            <div class="cat-name" style="--h:${catHue(c)}">${iconSVG(catIconId(c), "row-ic")} ${esc(c.name)}</div>
            <div class="cat-count">${counts[c.id] || 0} صنف</div>
          </div>
          <div class="cat-actions">
            <button class="icon-btn" data-editcat="${c.id}" title="تعديل"><svg class="ic"><use href="#i-edit"/></svg></button>
            <button class="icon-btn del" data-delcat="${c.id}" title="حذف"><svg class="ic"><use href="#i-trash"/></svg></button>
          </div>
        </div>`
      )
      .join("");

    const q = ($("#searchItems").value || "").trim().toLowerCase();
    const rows = db.items.filter((i) => !q || i.name.toLowerCase().includes(q));
    $("#itemsCount").textContent = `(${db.items.length})`;
    $("#itemsBody").innerHTML = rows
      .map((i) => {
        const cat = db.categories.find((c) => c.id === i.catId);
        return `<tr>
          <td style="--h:${catHue(cat)}">${iconSVG(catIconId(cat), "row-ic")} <b>${esc(i.name)}</b></td>
          <td class="muted">${esc(cat ? cat.name : "—")}</td>
          <td class="num"><b>${round2(i.price).toFixed(2)}</b></td>
          <td><span class="pill ${i.active ? "on" : "off"}">${i.active ? "متاح" : "موقوف"}</span></td>
          <td class="num">
            <button class="icon-btn" data-edititem="${i.id}" title="تعديل"><svg class="ic"><use href="#i-edit"/></svg></button>
            <button class="icon-btn del" data-delitem="${i.id}" title="حذف"><svg class="ic"><use href="#i-trash"/></svg></button>
          </td>
        </tr>`;
      })
      .join("");
  }

  function itemForm(item) {
    const isNew = !item;
    const opts = db.categories
      .map((c) => `<option value="${c.id}" ${item && item.catId === c.id ? "selected" : ""}>${esc(c.name)}</option>`)
      .join("");
    openModal(
      `<h3>${isNew ? "صنف جديد" : "تعديل الصنف"}</h3>
       <div class="form-grid">
         <label class="wide">اسم الصنف<input id="fName" class="input" value="${item ? esc(item.name) : ""}" placeholder="مثال: تشيز برجر" /></label>
         <label>القسم<select id="fCat" class="input">${opts}</select></label>
         <label>السعر وسط (ج.م)<input id="fPrice" class="input" type="number" min="0" step="0.5" value="${item ? item.price : ""}" inputmode="decimal" /></label>
         <label>سعر صغير (اختياري)<input id="fPriceS" class="input" type="number" min="0" step="0.5" value="${item && item.sizes ? item.sizes[0].price : ""}" inputmode="decimal" /></label>
         <label>سعر كبير (اختياري)<input id="fPriceL" class="input" type="number" min="0" step="0.5" value="${item && item.sizes ? item.sizes[2].price : ""}" inputmode="decimal" /></label>
         <label>الحالة<select id="fActive" class="input">
            <option value="1" ${!item || item.active ? "selected" : ""}>متاح</option>
            <option value="0" ${item && !item.active ? "selected" : ""}>موقوف</option>
         </select></label>
       </div>
       <div class="modal-actions">
         <button class="btn primary" id="fSave">حفظ</button>
         <button class="btn" id="fCancel">إلغاء</button>
       </div>`
    );
    $("#fCancel").addEventListener("click", closeModal);
    $("#fSave").addEventListener("click", () => {
      const name = $("#fName").value.trim();
      const price = round2($("#fPrice").value);
      const catId = $("#fCat").value;
      const active = $("#fActive").value === "1";
      if (!name) return toast("اكتب اسم الصنف", "err");
      if (!(price >= 0)) return toast("اكتب سعر صح", "err");
      if (!db.categories.length) return toast("اعمل قسم الأول", "err");
      const ps = $("#fPriceS").value.trim();
      const pl = $("#fPriceL").value.trim();
      const sizes =
        ps || pl
          ? [
              { label: "صغير", price: ps ? round2(ps) : price },
              { label: "وسط", price },
              { label: "كبير", price: pl ? round2(pl) : price },
            ]
          : null;
      if (isNew) db.items.push({ id: uid(), name, price, catId, active, sizes });
      else Object.assign(item, { name, price, catId, active, sizes });
      save();
      closeModal();
      renderManage();
      renderMenu();
      toast(isNew ? "تم إضافة الصنف" : "تم تعديل الصنف", "ok");
    });
  }

  function catForm(cat) {
    const isNew = !cat;
    openModal(
      `<h3>${isNew ? "قسم جديد" : "تعديل القسم"}</h3>
       <div class="form-grid">
         <label class="wide">اسم القسم<input id="cName" class="input" value="${cat ? esc(cat.name) : ""}" placeholder="مثال: برجر" /></label>
         <div class="wide">
           <div class="field-label">أيقونة القسم</div>
           <div class="icon-picker" id="cIcons">
             ${CAT_ICONS.map((ic) => `<button type="button" class="icon-pick ${(cat ? catIconId(cat) : "c-burger") === ic ? "active" : ""}" data-icon="${ic}">${iconSVG(ic, "pick-ic")}</button>`).join("")}
           </div>
         </div>
       </div>
       <div class="modal-actions">
         <button class="btn primary" id="cSave">حفظ</button>
         <button class="btn" id="cCancel">إلغاء</button>
       </div>`
    );
    $("#cCancel").addEventListener("click", closeModal);
    $("#cIcons").addEventListener("click", (e) => {
      const b = e.target.closest(".icon-pick");
      if (!b) return;
      $$("#cIcons .icon-pick").forEach((x) => x.classList.toggle("active", x === b));
    });
    $("#cSave").addEventListener("click", () => {
      const name = $("#cName").value.trim();
      const picked = $("#cIcons .icon-pick.active");
      const icon = picked ? picked.dataset.icon : "c-burger";
      if (!name) return toast("اكتب اسم القسم", "err");
      if (isNew) db.categories.push({ id: uid(), name, icon });
      else Object.assign(cat, { name, icon });
      save();
      closeModal();
      renderManage();
      renderMenu();
      toast(isNew ? "تم إضافة القسم" : "تم تعديل القسم", "ok");
    });
  }

  /* ---------------- orders ---------------- */
  let ordersFilter = "today";
  function renderOrders() {
    const list = db.orders
      .filter((o) => (ordersFilter === "today" ? dateKey(o.ts) === dateKey(new Date()) : true))
      .slice()
      .sort((a, b) => new Date(b.ts) - new Date(a.ts));
    const el = $("#ordersList");
    if (!list.length) {
      el.innerHTML = `<div class="empty" style="padding:34px;text-align:center;color:var(--muted)">
        <div class="empty-orb" style="margin:0 auto 10px"><svg class="ic"><use href="#i-print"/></svg></div><p>${ordersFilter === "today" ? "مفيش أوردرات النهارده لسه" : "مفيش أوردرات محفوظة"}</p></div>`;
      return;
    }
    el.innerHTML = list
      .map((o) => {
        const n = o.lines.reduce((s, l) => s + l.qty, 0);
        return `<div class="order-row">
          <div class="order-no">#${pad(o.no, 4)}</div>
          <div>
            <div>${esc(o.lines.map((l) => l.name).slice(0, 3).join("، "))}${o.lines.length > 3 ? " …" : ""}</div>
            <div class="order-sub">${fmtDate(o.ts)} — ${fmtTime(o.ts)} · ${n} قطعة</div>
          </div>
          <div style="text-align:left">
            <div class="order-total">${num(o.total)} ج.م</div>
            <div class="order-sub"><span class="pill ${o.payment}">${o.payment === "visa" ? "فيزا" : "كاش"}</span></div>
          </div>
          <div class="order-actions">
            <button class="btn small" data-view-order="${o.id}">عرض</button>
            <button class="btn small" data-print-order="${o.id}" title="طباعة"><svg class="ic"><use href="#i-print"/></svg></button>
          </div>
        </div>`;
      })
      .join("");
  }

  function showOrder(id) {
    const o = db.orders.find((x) => x.id === id);
    if (!o) return;
    openModal(
      `<h3>فاتورة #${pad(o.no, 4)}</h3>
       <div class="receipt-preview">${receiptHTML(o, false)}</div>
       <div class="modal-actions">
         <button class="btn primary" id="mPrint">🖨️ طباعة</button>
         <button class="btn danger" id="mDel">حذف الأوردر</button>
         <div class="spacer"></div>
         <button class="btn" id="mClose">قفل</button>
       </div>`
    );
    $("#mPrint").addEventListener("click", () => printOrder(o));
    $("#mClose").addEventListener("click", closeModal);
    $("#mDel").addEventListener("click", () => {
      if (!confirm("متأكد إنك عايز تمسح الأوردر ده؟")) return;
      db.orders = db.orders.filter((x) => x.id !== id);
      save();
      closeModal();
      renderOrders();
      renderReport();
      toast("تم حذف الأوردر", "ok");
    });
  }

  /* ---------------- report ---------------- */
  function renderReport() {
    const dk = $("#reportDate").value || dateKey(new Date());
    const list = db.orders.filter((o) => dateKey(o.ts) === dk);
    const total = round2(list.reduce((s, o) => s + o.total, 0));
    const cash = round2(list.filter((o) => o.payment === "cash").reduce((s, o) => s + o.total, 0));
    const visa = round2(list.filter((o) => o.payment === "visa").reduce((s, o) => s + o.total, 0));
    const disc = round2(list.reduce((s, o) => s + (o.discount || 0), 0));
    const avg = list.length ? round2(total / list.length) : 0;

    animateValue($("#rTotal"), total, ' <span class="cur">ج.م</span>');
    $("#rCount").textContent = list.length;
    animateValue($("#rAvg"), avg, ' <span class="cur">ج.م</span>');
    animateValue($("#rDiscount"), disc, ' <span class="cur">ج.م</span>');

    const max = Math.max(cash, visa, 1);
    $("#rPayments").innerHTML = `
      <div class="split-row"><span class="lbl">كاش</span><div class="bar"><i class="cash" style="width:${(cash / max) * 100}%"></i></div><span class="val">${num(cash)} ج.م</span></div>
      <div class="split-row"><span class="lbl">فيزا</span><div class="bar"><i class="visa" style="width:${(visa / max) * 100}%"></i></div><span class="val">${num(visa)} ج.م</span></div>
      <div class="split-row" style="border-top:1px solid var(--line);padding-top:10px;margin-top:2px">
        <span class="lbl">إجمالي</span><div class="bar" style="visibility:hidden"></div><span class="val">${num(total)} ج.م</span></div>`;

    const agg = {};
    list.forEach((o) =>
      o.lines.forEach((l) => {
        const k = l.name;
        agg[k] = agg[k] || { qty: 0, total: 0 };
        agg[k].qty += l.qty;
        agg[k].total += l.price * l.qty;
      })
    );
    const top = Object.entries(agg)
      .sort((a, b) => b[1].qty - a[1].qty)
      .slice(0, 6);
    $("#rTopItems").innerHTML = top.length
      ? top
          .map(
            ([name, v]) =>
              `<div class="top-row"><span class="nm">${esc(name)}</span><span class="qy">${v.qty}×</span><span class="tt">${round2(v.total).toFixed(2)}</span></div>`
          )
          .join("")
      : `<p class="muted small">مفيش مبيعات في اليوم ده</p>`;

    const hours = new Array(24).fill(0);
    list.forEach((o) => (hours[new Date(o.ts).getHours()] += o.total));
    const hmax = Math.max(...hours, 1);
    let hh = "";
    for (let h = 0; h < 24; h++) {
      const pct = (hours[h] / hmax) * 100;
      hh += `<div class="hour" title="${h}:00 — ${num(hours[h])} ج.م"><i data-h="${Math.max(pct, 1.5)}" style="height:0"></i><span>${h}</span></div>`;
    }
    $("#rHours").innerHTML = hh;
    requestAnimationFrame(() => {
      $$("#rHours .hour i").forEach((el, i) => {
        setTimeout(() => (el.style.height = el.dataset.h + "%"), i * 12);
      });
    });
  }

  function exportCsv() {
    const dk = $("#reportDate").value || dateKey(new Date());
    const list = db.orders.filter((o) => dateKey(o.ts) === dk).sort((a, b) => new Date(a.ts) - new Date(b.ts));
    if (!list.length) return toast("مفيش أوردرات في اليوم ده", "err");
    const rows = [["رقم الفاتورة", "التاريخ", "الوقت", "الأصناف", "الكمية", "الإجمالي الفرعي", "الخصم", "الإجمالي", "طريقة الدفع"]];
    list.forEach((o) => {
      rows.push([
        "#" + pad(o.no, 4),
        fmtDate(o.ts),
        fmtTime(o.ts),
        o.lines.map((l) => `${l.name} x${l.qty}`).join(" | "),
        o.lines.reduce((s, l) => s + l.qty, 0),
        round2(o.subtotal).toFixed(2),
        round2(o.discount).toFixed(2),
        round2(o.total).toFixed(2),
        o.payment === "visa" ? "فيزا" : "كاش",
      ]);
    });
    const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    download("pablox-report-" + dk + ".csv", csv, "text/csv;charset=utf-8");
    toast("تم تصدير التقرير", "ok");
  }

  function download(filename, content, mime) {
    const blob = new Blob([content], { type: mime || "application/octet-stream" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  /* ---------------- themes ---------------- */
  const THEMES = [
    { id: "gold", name: "ذهبي", c1: "#ffe08a", c2: "#ffb020", c3: "#ff7a00", rgb: "255,164,27", rgb2: "255,140,0" },
    { id: "fire", name: "ناري", c1: "#ffd0a1", c2: "#ff7a3d", c3: "#ff3d00", rgb: "255,122,61", rgb2: "255,61,0" },
    { id: "red", name: "أحمر", c1: "#ffb3bd", c2: "#ff4d63", c3: "#d61f3a", rgb: "255,77,99", rgb2: "214,31,58" },
    { id: "green", name: "أخضر", c1: "#b6f7cf", c2: "#2ee08a", c3: "#0aa46b", rgb: "46,224,138", rgb2: "10,164,107" },
    { id: "blue", name: "أزرق", c1: "#bfd4ff", c2: "#5b8cff", c3: "#2f5df0", rgb: "91,140,255", rgb2: "47,93,240" },
    { id: "violet", name: "بنفسجي", c1: "#ddc9ff", c2: "#a970ff", c3: "#7c3aed", rgb: "169,112,255", rgb2: "124,58,237" },
    { id: "cyan", name: "فيروزي", c1: "#b9f5f0", c2: "#22d3ee", c3: "#0891b2", rgb: "34,211,238", rgb2: "8,145,178" },
    { id: "pink", name: "وردي", c1: "#ffd1e8", c2: "#ff5fa8", c3: "#e0247a", rgb: "255,95,168", rgb2: "224,36,122" },
  ];
  function currentTheme() {
    return THEMES.filter((t) => t.id === db.settings.theme)[0] || THEMES[0];
  }
  function applyTheme() {
    const t = currentTheme();
    const r = document.documentElement.style;
    r.setProperty("--accent1", t.c1);
    r.setProperty("--accent2", t.c2);
    r.setProperty("--accent3", t.c3);
    r.setProperty("--a-rgb", t.rgb);
    r.setProperty("--a-rgb2", t.rgb2);
    const light = db.settings.mode === "light";
    r.setProperty("--accent-ink", light ? t.c3 : t.c1);
    document.body.classList.toggle("light", light);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", light ? "#eef0f6" : "#08090d");
  }
  function renderThemeUI() {
    const box = $("#themeSwatches");
    if (!box) return;
    box.innerHTML = THEMES.map(
      (t) =>
        `<button class="swatch ${t.id === currentTheme().id ? "active" : ""}" data-theme="${t.id}" title="${t.name}" aria-label="${t.name}">
           <i style="background:linear-gradient(135deg,${t.c1},${t.c2} 50%,${t.c3})"></i>
         </button>`
    ).join("");
    $$("#themeMode button").forEach((b) => b.classList.toggle("active", b.dataset.mode === (db.settings.mode || "dark")));
  }

  /* ---------------- settings ---------------- */
  function renderSettings() {
    $("#sName").value = db.settings.shopName || "";
    $("#sPhone").value = db.settings.phone || "";
    $("#sAddress").value = db.settings.address || "";
    $("#sTax").value = db.settings.taxRate || 0;
    $("#sFooter").value = db.settings.footer || "";
    $("#shopName").textContent = db.settings.shopName || "كاشير";
    renderThemeUI();
  }

  /* ---------------- view switching ---------------- */
  function switchView(v) {
    $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.view === v));
    moveTabInd(true);
    $$(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v));
    if (v === "menu") renderManage();
    if (v === "orders") renderOrders();
    if (v === "report") renderReport();
    if (v === "settings") renderSettings();
    if (v === "pos") renderMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------------- events ---------------- */
  $("#tabs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab");
    if (b) switchView(b.dataset.view);
  });

  $("#catChips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    activeCat = b.dataset.cat;
    renderMenu();
  });

  $("#search").addEventListener("input", (e) => {
    searchTerm = e.target.value;
    renderMenu();
  });

  $("#itemGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-open]");
    if (b) openItemDetail(b.dataset.open);
  });

  $("#cartLines").addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    const del = e.target.closest("[data-del]");
    if (inc) cart[+inc.dataset.inc].qty += 1;
    if (dec) {
      const i = +dec.dataset.dec;
      cart[i].qty -= 1;
      if (cart[i].qty <= 0) cart.splice(i, 1);
    }
    if (del) cart.splice(+del.dataset.del, 1);
    if (inc || dec || del) {
      renderCart();
      renderMenu();
    }
  });

  $("#discountValue").addEventListener("input", renderTotals);

  $("#discountType").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    db.discountType = b.dataset.dtype;
    $$("#discountType button").forEach((x) => x.classList.toggle("active", x === b));
    save();
    renderTotals();
  });

  $("#payMethod").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    db.payMethod = b.dataset.pay;
    $$("#payMethod button").forEach((x) => x.classList.toggle("active", x === b));
    save();
  });

  $("#checkout").addEventListener("click", checkout);

  $("#clearCart").addEventListener("click", () => {
    if (!cart.length) return;
    if (!confirm("تفريغ الأوردر؟")) return;
    cart = [];
    $("#discountValue").value = 0;
    renderCart();
    renderMenu();
  });

  $("#addItem").addEventListener("click", () => itemForm(null));
  $("#addCat").addEventListener("click", () => catForm(null));
  $("#searchItems").addEventListener("input", renderManage);

  $("#catList").addEventListener("click", (e) => {
    const ed = e.target.closest("[data-editcat]");
    const dl = e.target.closest("[data-delcat]");
    if (ed) catForm(db.categories.find((c) => c.id === ed.dataset.editcat));
    if (dl) {
      const id = dl.dataset.delcat;
      const cat = db.categories.find((c) => c.id === id);
      const n = db.items.filter((i) => i.catId === id).length;
      if (!confirm(`تمسح قسم "${cat.name}"${n ? ` و ${n} صنف تحته` : ""}؟`)) return;
      db.categories = db.categories.filter((c) => c.id !== id);
      db.items = db.items.filter((i) => i.catId !== id);
      if (activeCat === id) activeCat = "all";
      save();
      renderManage();
      renderMenu();
      toast("تم حذف القسم", "ok");
    }
  });

  $("#itemsBody").addEventListener("click", (e) => {
    const ed = e.target.closest("[data-edititem]");
    const dl = e.target.closest("[data-delitem]");
    if (ed) itemForm(db.items.find((i) => i.id === ed.dataset.edititem));
    if (dl) {
      const it = db.items.find((i) => i.id === dl.dataset.delitem);
      if (!confirm(`تمسح "${it.name}"؟`)) return;
      db.items = db.items.filter((i) => i.id !== it.id);
      cart = cart.filter((l) => l.itemId !== it.id);
      save();
      renderManage();
      renderMenu();
      renderCart();
      toast("تم حذف الصنف", "ok");
    }
  });

  $("#ordersFilter").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    ordersFilter = b.dataset.filter;
    $$("#ordersFilter button").forEach((x) => x.classList.toggle("active", x === b));
    renderOrders();
  });

  $("#ordersList").addEventListener("click", (e) => {
    const v = e.target.closest("[data-view-order]");
    const p = e.target.closest("[data-print-order]");
    if (v) showOrder(v.dataset.viewOrder);
    if (p) {
      const o = db.orders.find((x) => x.id === p.dataset.printOrder);
      if (o) printOrder(o);
    }
  });

  $("#reportDate").addEventListener("change", renderReport);
  $("#exportCsv").addEventListener("click", exportCsv);

  $("#saveSettings").addEventListener("click", () => {
    db.settings.shopName = $("#sName").value.trim() || "PABLOX";
    db.settings.phone = $("#sPhone").value.trim();
    db.settings.address = $("#sAddress").value.trim();
    db.settings.taxRate = Math.max(0, Number($("#sTax").value) || 0);
    db.settings.footer = $("#sFooter").value.trim();
    save();
    $("#shopName").textContent = db.settings.shopName;
    renderTotals();
    toast("تم حفظ الإعدادات", "ok");
  });

  $("#exportData").addEventListener("click", () => {
    download("pablox-backup-" + dateKey(new Date()) + ".json", JSON.stringify(db, null, 2), "application/json");
    toast("تم تنزيل النسخة الاحتياطية", "ok");
  });

  $("#importData").addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!data || !Array.isArray(data.items)) throw new Error("bad");
        if (!confirm("الاسترجاع هيمسح البيانات الحالية ويحط بيانات النسخة. تمام؟")) return;
        db = Object.assign(seed(), data);
        save();
        cart = [];
        renderMenu();
        renderCart();
        renderManage();
        renderSettings();
        toast("تم استرجاع البيانات", "ok");
      } catch (err) {
        toast("الملف مش نسخة صحيحة", "err");
      }
    };
    r.readAsText(f);
    e.target.value = "";
  });

  $("#seedData").addEventListener("click", () => {
    if (!confirm("هيتم استبدال المنيو والأسعار بالبيانات التجريبية. الأوردرات هتفضل. تمام؟")) return;
    const s = seed();
    db.categories = s.categories;
    db.items = s.items;
    save();
    renderMenu();
    renderManage();
    toast("تم استرجاع البيانات التجريبية", "ok");
  });

  $("#clearOrders").addEventListener("click", () => {
    if (!db.orders.length) return toast("مفيش أوردرات أصلاً", "err");
    if (!confirm(`هيتم مسح ${db.orders.length} أوردر نهائيًا. متأكد؟`)) return;
    db.orders = [];
    db.counter = 1;
    save();
    renderOrders();
    renderReport();
    renderCart();
    toast("تم مسح الأوردرات", "ok");
  });

  $("#clearAll").addEventListener("click", () => {
    if (!confirm("هيتم مسح كل حاجة: المنيو والأوردرات والإعدادات. متأكد؟")) return;
    db = seed();
    db.items = [];
    db.categories = [];
    db.orders = [];
    cart = [];
    save();
    renderMenu();
    renderCart();
    renderManage();
    renderSettings();
    toast("تم مسح كل البيانات", "ok");
  });


  /* ---------------- confetti ---------------- */
  function celebrate() {
    const cv = $("#confetti");
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = window.innerWidth * dpr;
    cv.height = window.innerHeight * dpr;
    cv.classList.add("on");
    const colors = ["#ffd166", "#ffa41b", "#ff7a00", "#8b5cf6", "#22d3ee", "#2ee08a"];
    const parts = [];
    const N = 120;
    for (let i = 0; i < N; i++) {
      parts.push({
        x: (0.5 + (Math.random() - 0.5) * 0.5) * cv.width,
        y: (0.62 + Math.random() * 0.06) * cv.height,
        vx: (Math.random() - 0.5) * 13 * dpr,
        vy: -(6 + Math.random() * 11) * dpr,
        w: (4 + Math.random() * 7) * dpr,
        h: (6 + Math.random() * 9) * dpr,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.35,
        c: colors[(Math.random() * colors.length) | 0],
        life: 1,
      });
    }
    const t0 = performance.now();
    function frame(now) {
      const el = (now - t0) / 1000;
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts.forEach((p) => {
        p.vy += 26 * dpr * 0.016;
        p.vx *= 0.995;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life = Math.max(0, 1 - el / 1.7);
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (el < 1.75) requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, cv.width, cv.height);
        cv.classList.remove("on");
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- ripple ---------------- */
  document.addEventListener("pointerdown", (e) => {
    const host = e.target.closest(".btn, .item-card, .chip, .tab, .order-row, .cat-row, .icon-btn");
    if (!host) return;
    const r = host.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 1.1;
    const span = document.createElement("span");
    span.className = "ripple";
    span.style.width = span.style.height = size + "px";
    span.style.left = e.clientX - r.left - size / 2 + "px";
    span.style.top = e.clientY - r.top - size / 2 + "px";
    host.appendChild(span);
    setTimeout(() => span.remove(), 620);
  });

  /* ---------------- tab indicator ---------------- */
  function moveTabInd(animate) {
    const ind = $("#tabInd");
    const tabsEl = $("#tabs");
    const active = $(".tab.active");
    if (!ind || !tabsEl || !active) return;
    const r = active.getBoundingClientRect();
    const cr = tabsEl.getBoundingClientRect();
    if (!animate) ind.style.transition = "none";
    ind.style.width = r.width + "px";
    ind.style.transform = `translateX(${r.left - cr.left}px)`;
    if (!animate) {
      void ind.offsetWidth;
      ind.style.transition = "";
    }
  }
  window.addEventListener("resize", () => moveTabInd(false));

  /* ---------------- animated numbers ---------------- */
  function animateValue(el, to, suffixHTML) {
    const from = Number(el.dataset.val || 0);
    el.dataset.val = to;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || from === to) {
      el.innerHTML = to.toFixed(2) + suffixHTML;
      return;
    }
    const dur = 520;
    const t0 = performance.now();
    function step(now) {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      const v = from + (to - from) * e;
      el.innerHTML = v.toFixed(2) + suffixHTML;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- clock ---------------- */
  function tickClock() {
    const now = new Date();
    let h = now.getHours();
    const ap = h >= 12 ? "م" : "ص";
    h = h % 12 || 12;
    $("#clockTime").textContent = `${h}:${pad(now.getMinutes(), 2)} ${ap}`;
    $("#clockDate").textContent = fmtDateLong(now);
  }

  /* ---------------- PWA install ---------------- */
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    $("#installBtn").classList.remove("hidden");
  });
  function doInstall() {
    if (!deferredPrompt) {
      toast("التثبيت من قائمة المتصفح: ⋮ ← تثبيت التطبيق", "");
      return;
    }
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(() => {
      deferredPrompt = null;
      $("#installBtn").classList.add("hidden");
    });
  }
  $("#installBtn").addEventListener("click", doInstall);
  $("#installBtn2").addEventListener("click", doInstall);
  window.addEventListener("appinstalled", () => toast("تم تثبيت PABLOX على الجهاز", "ok"));

  const themeBox = $("#themeSwatches");
  if (themeBox) {
    themeBox.addEventListener("click", (e) => {
      const b = e.target.closest(".swatch");
      if (!b) return;
      db.settings.theme = b.dataset.theme;
      save();
      applyTheme();
      renderThemeUI();
    });
  }
  const modeSeg = $("#themeMode");
  if (modeSeg) {
    modeSeg.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      db.settings.mode = b.dataset.mode;
      save();
      applyTheme();
      renderThemeUI();
    });
  }

  /* ---------------- boot ---------------- */
  db = load();
  applyTheme();
  $("#reportDate").value = dateKey(new Date());
  $$("#discountType button").forEach((b) => b.classList.toggle("active", b.dataset.dtype === db.discountType));
  $$("#payMethod button").forEach((b) => b.classList.toggle("active", b.dataset.pay === db.payMethod));
  renderMenu();
  renderCart();
  renderSettings();
  tickClock();
  setInterval(tickClock, 15000);
  requestAnimationFrame(() => moveTabInd(false));
  setTimeout(() => moveTabInd(false), 120);
  setTimeout(() => {
    const sp = $("#splash");
    if (sp) {
      sp.classList.add("gone");
      setTimeout(() => sp.remove(), 600);
    }
  }, 520);

  // service worker
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      try {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      } catch (e) {}
    });
  }

  // keyboard shortcut: F9 = checkout
  document.addEventListener("keydown", (e) => {
    if (e.key === "F9" && !$("#checkout").disabled) {
      e.preventDefault();
      checkout();
    }
  });
})();
