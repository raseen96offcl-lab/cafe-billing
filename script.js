/* ════════════════════════════════════════════════════════
   TALBINA CAFE — POS  ·  Vanilla JavaScript
   Storage: Browser localStorage only
   ════════════════════════════════════════════════════════ */
'use strict';

/* ─── Default menu ─── */
const DEFAULT_MENU = [
  { id:'m1',  cat:'TALBINA SPECIALIST',  name:'Citrus Melt Chicken',      price:180 },
  { id:'m2',  cat:'TALBINA SPECIALIST',  name:'Thandoori Chicken',        price:130 },
  { id:'m3',  cat:'FRIES & MOMOS',       name:'Fried Chicken Momos',      price:90  },
  { id:'m4',  cat:'FRIES & MOMOS',       name:'Steamed Chicken Momos',    price:100 },
  { id:'m5',  cat:'FRIES & MOMOS',       name:'French Fries',             price:60  },
  { id:'m6',  cat:'FRIES & MOMOS',       name:'Chicken Popcorn',          price:90  },
  { id:'m7',  cat:'WRAP & SAWARMA',      name:'Classic Chicken Sawarma',  price:100 },
  { id:'m8',  cat:'WRAP & SAWARMA',      name:'Fried Chicken Wrap Sawarma', price:120 },
  { id:'m9',  cat:'WRAP & SAWARMA',      name:'Mango Pickled Sawarma',    price:125 },
  { id:'m10', cat:'BURGERS & SANDWICH',  name:'Beef Burger',              price:140 },
  { id:'m11', cat:'BURGERS & SANDWICH',  name:'Chicken Smash Burger',     price:120 },
  { id:'m12', cat:'BURGERS & SANDWICH',  name:'Chicken Fried Burger',     price:110 },
  { id:'m13', cat:'BURGERS & SANDWICH',  name:'Hotdog Loaded Sandwich',   price:120 },
  { id:'m14', cat:'BURGERS & SANDWICH',  name:'Hotdog Sandwich',          price:110 },
  { id:'m15', cat:'BURGERS & SANDWICH',  name:'Chicken Sandwich',         price:100 },
  { id:'m16', cat:'BEVERAGES MENU',      name:'Mojito',                   price:69  },
  { id:'m17', cat:'BEVERAGES MENU',      name:'Blue Coraco',              price:69  },
  { id:'m18', cat:'BEVERAGES MENU',      name:'Lemon Mint',               price:69  },
  { id:'m19', cat:'BEVERAGES MENU',      name:'Black Current',            price:69  },
  { id:'m20', cat:'BEVERAGES MENU',      name:'Biscoff Milk Shake',       price:89  },
  { id:'m21', cat:'BEVERAGES MENU',      name:'Oreo Milk Shake',          price:89  },
  { id:'m22', cat:'BEVERAGES MENU',      name:'Cold Coffee',              price:89  },
  { id:'m23', cat:'BEVERAGES MENU',      name:'Butter Scotch',            price:89  },
  { id:'m24', cat:'BEVERAGES MENU',      name:'Strawberry',               price:89  },
  { id:'m25', cat:'BEVERAGES MENU',      name:'Talbina',                  price:99  },
  { id:'m26', cat:'BEVERAGES MENU',      name:'Pineapple Tippache',       price:99  },
  { id:'m27', cat:'BEVERAGES MENU',      name:'Milo Ice',                 price:99  },
  { id:'m28', cat:'BEVERAGES MENU',      name:'Net Bru',                  price:99  },
];

const DEFAULT_SETTINGS = {
  cafeName: 'TALBINA CAFE',
  password: 'admin123',
  taxPct: 5,
  footer: 'Thank you for visiting Talbina Cafe!',
  logoSrc: 'images/WhatsApp_Image_2026-07-28_at_7.54.20_PM.jpeg',
  qrSrc:   'images/WhatsApp_Image_2026-07-28_at_7.57.35_PM.jpeg',
};

const LS = {
  MENU:     'talbina_menu',
  BILLS:    'talbina_bills',
  SETTINGS: 'talbina_settings',
  CART:     'talbina_cart',
  BILLSEQ:  'talbina_bill_seq',
};

/* ─── State ─── */
let menu = [];
let bills = [];
let settings = {};
let cart = [];
let activeCat = 'ALL';
let activeView = 'pos';
let adminUnlocked = false;
let currentBill = null;       // last generated bill (for print)
let pendingConfirm = null;    // { onYes }
let billSeq = 0;

/* ─── DOM refs ─── */
const $ = (id) => document.getElementById(id);
const menuGrid     = $('menuGrid');
const catTabs      = $('catTabs');
const cartItemsEl  = $('cartItems');
const cartEmptyEl  = $('cartEmpty');
const cartFooterEl = $('cartFooter');
const cartBadge    = $('cartBadge');

/* ═══════════════════════════ INIT ═══════════════════════════ */
document.addEventListener('DOMContentLoaded', init);

function init() {
  loadState();
  bindNav();
  bindPOS();
  bindCart();
  bindReports();
  bindAdmin();
  bindModals();
  bindBranding();
  bindConfirm();
  renderAll();
}

function loadState() {
  try {
    const savedMenu = JSON.parse(localStorage.getItem(LS.MENU));
    menu = Array.isArray(savedMenu) ? savedMenu : DEFAULT_MENU.slice();
  } catch { menu = DEFAULT_MENU.slice(); }

  try {
    const savedBills = JSON.parse(localStorage.getItem(LS.BILLS));
    bills = Array.isArray(savedBills) ? savedBills : [];
  } catch { bills = []; }

  try {
    const savedSet = JSON.parse(localStorage.getItem(LS.SETTINGS));
    settings = { ...DEFAULT_SETTINGS, ...((savedSet && typeof savedSet === 'object') ? savedSet : {}) };
  } catch { settings = { ...DEFAULT_SETTINGS }; }

  try {
    const savedCart = JSON.parse(localStorage.getItem(LS.CART));
    cart = Array.isArray(savedCart) ? savedCart : [];
  } catch { cart = []; }

  billSeq = parseInt(localStorage.getItem(LS.BILLSEQ) || '1000', 10) || 1000;
}

function saveMenu()     { localStorage.setItem(LS.MENU, JSON.stringify(menu)); }
function saveBills()    { localStorage.setItem(LS.BILLS, JSON.stringify(bills)); }
function saveSettings() { localStorage.setItem(LS.SETTINGS, JSON.stringify(settings)); }
function saveCart()     { localStorage.setItem(LS.CART, JSON.stringify(cart)); }
function saveBillSeq()  { localStorage.setItem(LS.BILLSEQ, String(billSeq)); }

function renderAll() {
  applyBranding();
  renderCategories();
  renderMenu();
  renderCart();
  renderReports();
}

/* ═══════════════════════════ NAVIGATION ═══════════════════════════ */
function bindNav() {
  document.querySelectorAll('.bnav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  $('cartHeaderBtn').addEventListener('click', () => switchView('cart'));
}

function switchView(view) {
  activeView = view;
  document.querySelectorAll('.bnav-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.view === view));
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  $('view-' + view).classList.add('active');
  window.scrollTo({ top:0, behavior:'smooth' });
  if (view === 'pos') { renderCategories(); renderMenu(); }
  if (view === 'reports') renderReports();
  if (view === 'admin' && adminUnlocked) renderAdminMenu();
}

/* ═══════════════════════════ POS ═══════════════════════════ */
function bindPOS() {
  $('menuSearch').addEventListener('input', renderMenu);
}

function getCategories() {
  const arr = Array.isArray(menu) ? menu : [];
  const cats = [...new Set(arr.map(m => m && m.cat).filter(Boolean))];
  return ['ALL', ...cats];
}

function renderCategories() {
  const cats = getCategories();
  catTabs.innerHTML = '';
  cats.forEach(cat => {
    const chip = document.createElement('button');
    chip.className = 'cat-chip' + (cat === activeCat ? ' active' : '');
    const count = cat === 'ALL' ? menu.length : menu.filter(m => m.cat === cat).length;
    chip.innerHTML = cat === 'ALL'
      ? `All <span class="cat-count">${count}</span>`
      : `${cat} <span class="cat-count">${count}</span>`;
    chip.addEventListener('click', () => {
      activeCat = cat;
      renderCategories();
      renderMenu();
    });
    catTabs.appendChild(chip);
  });
}

function renderMenu() {
  // Reset stale category filter if that category no longer exists
  if (activeCat !== 'ALL' && !(Array.isArray(menu) && menu.some(m => m.cat === activeCat))) {
    activeCat = 'ALL';
  }

  const searchEl = $('menuSearch');
  const q = (searchEl && searchEl.value ? searchEl.value : '').trim().toLowerCase();
  let list = Array.isArray(menu) ? menu : [];
  if (activeCat !== 'ALL') list = list.filter(m => m.cat === activeCat);
  if (q) list = list.filter(m => m.name && m.name.toLowerCase().includes(q));

  menuGrid.innerHTML = '';

  if (list.length === 0) {
    menuGrid.innerHTML = '<div class="no-data">No items found</div>';
    return;
  }

  const cats = [...new Set(list.map(m => m.cat).filter(Boolean))];
  cats.forEach(cat => {
    const group = document.createElement('div');
    group.className = 'cat-group';
    const title = document.createElement('div');
    title.className = 'cat-group-title';
    const count = list.filter(m => m.cat === cat).length;
    title.innerHTML = `${cat} <span class="cat-tag">${count} items</span>`;
    group.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'menu-grid';
    list.filter(m => m.cat === cat && m.id && m.name).forEach(item => grid.appendChild(makeMenuCard(item)));
    group.appendChild(grid);
    menuGrid.appendChild(group);
  });
}

function makeMenuCard(item) {
  if (!item || !item.id || !item.name) { const d = document.createElement('div'); return d; }
  const inCart = cart.find(c => c.id === item.id);
  const card = document.createElement('div');
  card.className = 'menu-card' + (inCart ? ' in-cart' : '');
  card.innerHTML = `
    ${inCart ? `<span class="mc-qty">${inCart.qty}</span>` : ''}
    <span class="mc-name">${esc(item.name)}</span>
    <span class="mc-price">₹${item.price}</span>
    <button class="mc-add${inCart ? ' has-qty' : ''}" aria-label="Add ${esc(item.name)}">${inCart ? '<span style="font-size:14px">Added</span>' : '+'}</button>
  `;
  card.querySelector('.mc-add').addEventListener('click', () => {
    addToCart(item.id);
    renderMenu();
    renderCart();
  });
  return card;
}

/* ═══════════════════════════ CART ═══════════════════════════ */
function bindCart() {
  $('clearCartBtn').addEventListener('click', () => {
    if (cart.length === 0) { toast('Cart is already empty'); return; }
    showConfirm('Clear Cart', 'Remove all items from the current order?', () => {
      cart = [];
      saveCart();
      renderCart();
      renderMenu();
      toast('Cart cleared');
    });
  });
  $('newBillBtn').addEventListener('click', () => {
    if (cart.length > 0) {
      showConfirm('New Bill', 'Start a new bill? Current items will be removed.', () => {
        cart = []; saveCart(); renderCart(); renderMenu();
        toast('New bill started');
      });
    } else {
      cart = []; saveCart(); renderCart(); renderMenu();
      toast('New bill started');
    }
  });
  $('checkoutBtn').addEventListener('click', openCheckout);
  $('completeBillBtn').addEventListener('click', completeBill);
  $('printBillBtn').addEventListener('click', printReceipt);
  $('startNewBillBtn').addEventListener('click', () => {
    closeModal('receiptModal');
    cart = []; saveCart(); renderCart(); renderMenu();
    switchView('pos');
  });
}

function addToCart(id) {
  const item = menu.find(m => m.id === id);
  if (!item) return;
  const ex = cart.find(c => c.id === id);
  if (ex) ex.qty++;
  else cart.push({ id:item.id, name:item.name, price:item.price, qty:1 });
  saveCart();
  toast(`Added: ${item.name}`);
}

function changeQty(id, delta) {
  const ci = cart.find(c => c.id === id);
  if (!ci) return;
  ci.qty += delta;
  if (ci.qty <= 0) {
    removeCartItem(id, false);
  } else {
    saveCart();
    renderCart();
    renderMenu();
  }
}

function removeCartItem(id, ask = true) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  const doRemove = () => {
    cart = cart.filter(c => c.id !== id);
    saveCart();
    renderCart();
    renderMenu();
    toast('Item removed');
  };
  if (ask) {
    showConfirm('Remove Item', `Remove "${item.name}" from the cart?`, doRemove);
  } else {
    doRemove();
  }
}

function cartTotals() {
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const tax = Math.round(subtotal * (settings.taxPct / 100) * 100) / 100;
  const total = subtotal + tax;
  return { subtotal, tax, total };
}

function renderCart() {
  cartBadge.textContent = cart.reduce((s, c) => s + c.qty, 0);
  cartBadge.style.display = cart.length ? 'grid' : 'none';

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '';
    cartEmptyEl.classList.remove('hidden');
    cartFooterEl.classList.add('hidden');
    return;
  }
  cartEmptyEl.classList.add('hidden');
  cartFooterEl.classList.remove('hidden');

  cartItemsEl.innerHTML = '';
  cart.forEach(ci => {
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="ci-info">
        <div class="ci-name">${esc(ci.name)}</div>
        <div class="ci-line">₹${ci.price} × ${ci.qty} = <b>₹${ci.price * ci.qty}</b></div>
      </div>
      <div class="qty-stepper">
        <button class="q-step" data-act="dec" aria-label="Decrease">−</button>
        <span class="q-val">${ci.qty}</span>
        <button class="q-step" data-act="inc" aria-label="Increase">+</button>
      </div>
      <button class="ci-remove" data-act="rm" aria-label="Remove">
        <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
      </button>
    `;
    row.querySelector('[data-act="dec"]').addEventListener('click', () => changeQty(ci.id, -1));
    row.querySelector('[data-act="inc"]').addEventListener('click', () => changeQty(ci.id, 1));
    row.querySelector('[data-act="rm"]').addEventListener('click', () => removeCartItem(ci.id, true));
    cartItemsEl.appendChild(row);
  });

  const t = cartTotals();
  $('sumSubtotal').textContent = '₹' + t.subtotal;
  $('sumTax').textContent      = '₹' + t.tax;
  $('sumTotal').textContent    = '₹' + t.total;
  $('taxPctLabel').textContent = settings.taxPct;
  $('billNumDisplay').textContent = 'TC-' + (billSeq + 1);
  $('billDateDisplay').textContent = formatDateTime(new Date());
}

/* ═══════════════════════════ CHECKOUT & BILL ═══════════════════════════ */
function openCheckout() {
  if (cart.length === 0) { toast('Cart is empty'); return; }
  const t = cartTotals();
  $('coTotal').textContent = '₹' + t.total;
  $('checkoutQrImg').src = settings.qrSrc;
  openModal('checkoutModal');
}

function completeBill() {
  if (cart.length === 0) return;
  billSeq++;
  saveBillSeq();
  const now = new Date();
  const t = cartTotals();
  const bill = {
    no: 'TC-' + billSeq,
    seq: billSeq,
    date: now.toISOString(),
    dateStr: formatDateTime(now),
    items: cart.map(c => ({ id:c.id, name:c.name, price:c.price, qty:c.qty })),
    subtotal: t.subtotal,
    tax: t.tax,
    taxPct: settings.taxPct,
    total: t.total,
    itemCount: cart.reduce((s, c) => s + c.qty, 0),
  };
  bills.unshift(bill);
  saveBills();
  currentBill = bill;

  closeModal('checkoutModal');
  $('receiptBody').innerHTML = buildReceiptHTML(bill);
  openModal('receiptModal');
  renderReports();
  toast('Bill saved successfully', 'success');
}

function buildReceiptHTML(bill) {
  const items = bill.items.map(it => `
    <div class="r-item">
      <span class="ri-name">${esc(it.name)}</span>
      <span class="ri-qty">${it.qty} × ₹${it.price}</span>
      <span class="ri-amt">₹${it.price * it.qty}</span>
    </div>`).join('');
  return `
    <div class="r-head">
      <img class="r-logo" src="${settings.logoSrc}" alt="logo"/>
      <div class="r-cafe">${esc(settings.cafeName)}</div>
      <div class="r-sub">Point of Sale</div>
    </div>
    <div class="r-meta">
      <span>Bill: <strong>${bill.no}</strong></span>
      <span>${bill.dateStr}</span>
    </div>
    <div class="r-items">${items}</div>
    <div class="r-totals">
      <div class="r-tline"><span>Subtotal</span><span>₹${bill.subtotal}</span></div>
      <div class="r-tline"><span>GST (${bill.taxPct}%)</span><span>₹${bill.tax}</span></div>
      <div class="r-grand"><span>TOTAL</span><span>₹${bill.total}</span></div>
    </div>
    <div class="r-foot"><strong>${esc(settings.footer)}</strong><br/>Items: ${bill.itemCount} · Powered by Talbina POS</div>
  `;
}

function printReceipt() {
  if (!currentBill) return;
  printHTML(buildReceiptHTML(currentBill));
}

function printOldBill(bill) {
  currentBill = bill;
  $('billDetailBody').innerHTML = buildReceiptHTML(bill);
  openModal('billDetailModal');
}

function printHTML(html) {
  const w = window.open('', '_blank', 'width=360,height=640');
  w.document.write(`<!DOCTYPE html><html><head><title>Receipt ${currentBill ? currentBill.no : ''}</title>
  <style>
    body{font-family:'Inter',sans-serif;color:#2c1a0e;padding:10px;max-width:300px;margin:0 auto}
    .r-head{text-align:center;padding-bottom:10px;border-bottom:1px dashed #ccc}
    .r-logo{width:48px;height:48px;border-radius:50%;margin:0 auto 6px;object-fit:cover}
    .r-cafe{font-family:'Playfair Display',serif;font-size:19px;font-weight:800;color:#2c1a0e}
    .r-sub{font-size:10px;color:#999;margin-top:2px}
    .r-meta{display:flex;justify-content:space-between;font-size:11px;margin:10px 0;padding-bottom:8px;border-bottom:1px dashed #ccc}
    .r-item{display:flex;justify-content:space-between;padding:3px 0;font-size:11.5px}
    .ri-qty{color:#666;margin:0 10px;font-size:11px}
    .r-totals{border-top:1px dashed #ccc;padding-top:9px;margin-top:9px}
    .r-tline{display:flex;justify-content:space-between;padding:3px 0;font-size:11.5px;color:#666}
    .r-grand{display:flex;justify-content:space-between;border-top:2px solid #2c1a0e;margin-top:7px;padding-top:10px;font-family:'Playfair Display',serif;font-size:16px;font-weight:800}
    .r-foot{text-align:center;margin-top:14px;padding-top:12px;border-top:1px dashed #ccc;font-size:10.5px;color:#999}
    img{display:block}
  </style></head><body>${html}</body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => { w.print(); }, 250);
}

/* ═══════════════════════════ REPORTS ═══════════════════════════ */
function bindReports() {
  $('billSearch').addEventListener('input', renderBillHistory);
  $('printOldBillBtn').addEventListener('click', printReceipt);
}

function renderReports() {
  const today = todayStr();
  const todays = bills.filter(b => b.date.slice(0,10) === today);
  const sales = todays.reduce((s, b) => s + b.total, 0);
  const itemCount = todays.reduce((s, b) => s + b.itemCount, 0);
  $('rSales').textContent  = '₹' + sales;
  $('rBills').textContent  = todays.length;
  $('rItems').textContent  = itemCount;
  $('reportDate').textContent = new Date().toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' });

  renderBestSellers();
  renderBillHistory();
}

function renderBestSellers() {
  const map = {};
  bills.forEach(b => b.items.forEach(it => {
    if (!map[it.id]) map[it.id] = { name:it.name, qty:0, rev:0 };
    map[it.id].qty += it.qty;
    map[it.id].rev += it.price * it.qty;
  }));
  const arr = Object.values(map).sort((a,b) => b.qty - a.qty).slice(0,5);
  const el = $('bestSellers');
  if (arr.length === 0) {
    el.innerHTML = '<div class="no-data">No sales yet</div>';
    return;
  }
  el.innerHTML = '';
  arr.forEach((b, i) => {
    const row = document.createElement('div');
    row.className = 'best-row';
    row.innerHTML = `
      <span class="best-rank">${i+1}</span>
      <div class="best-info">
        <div class="best-name">${esc(b.name)}</div>
        <div class="best-meta">${b.qty} sold</div>
      </div>
      <span class="best-rev">₹${b.rev}</span>
    `;
    el.appendChild(row);
  });
}

function renderBillHistory() {
  const q = ($('billSearch').value || '').trim().toLowerCase();
  let list = bills;
  if (q) list = bills.filter(b =>
    b.no.toLowerCase().includes(q) ||
    b.items.some(it => it.name.toLowerCase().includes(q)));
  const el = $('billHistory');
  if (list.length === 0) {
    el.innerHTML = '<div class="no-data">' + (q ? 'No bills match your search' : 'No bills yet') + '</div>';
    return;
  }
  el.innerHTML = '';
  list.forEach(b => {
    const row = document.createElement('div');
    row.className = 'bill-row';
    const preview = b.items.slice(0,3).map(it => it.name).join(', ') + (b.items.length > 3 ? '…' : '');
    row.innerHTML = `
      <div class="bill-row-top">
        <span class="bill-no">${b.no}</span>
        <span class="bill-amt">₹${b.total}</span>
      </div>
      <div class="bill-row-mid">${b.dateStr} · ${b.itemCount} items</div>
      <div class="bill-row-bot">${esc(preview)}</div>
    `;
    row.addEventListener('click', () => printOldBill(b));
    el.appendChild(row);
  });
}

/* ═══════════════════════════ ADMIN ═══════════════════════════ */
function bindAdmin() {
  $('adminLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = $('adminPassInput').value;
    if (val === settings.password) {
      adminUnlocked = true;
      $('adminLock').classList.add('hidden');
      $('adminContent').classList.remove('hidden');
      $('adminErr').classList.add('hidden');
      $('adminPassInput').value = '';
      renderAdminMenu();
      loadSettingsForm();
      toast('Admin unlocked', 'success');
    } else {
      $('adminErr').classList.remove('hidden');
    }
  });
  $('adminLockBtn').addEventListener('click', () => {
    adminUnlocked = false;
    $('adminContent').classList.add('hidden');
    $('adminLock').classList.remove('hidden');
    toast('Admin locked');
  });

  document.querySelectorAll('.atab').forEach(t => {
    t.addEventListener('click', () => {
      document.querySelectorAll('.atab').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      document.querySelectorAll('.atab-pane').forEach(p => p.classList.remove('active'));
      $('atab-' + t.dataset.atab).classList.add('active');
    });
  });

  $('addItemBtn').addEventListener('click', () => openItemModal(null));
  $('itemForm').addEventListener('submit', saveItemFromForm);
  $('deleteItemBtn').addEventListener('click', () => {
    const id = $('editItemId').value;
    if (!id) return;
    showConfirm('Delete Item', 'Delete this menu item permanently?', () => {
      menu = menu.filter(m => m.id !== id);
      saveMenu();
      renderAdminMenu();
      renderCategories();
      renderMenu();
      closeModal('itemModal');
      toast('Item deleted', 'success');
    });
  });

  $('saveSettingsBtn').addEventListener('click', saveSettingsForm);
  $('exportBtn').addEventListener('click', exportData);
  $('resetBtn').addEventListener('click', () => {
    showConfirm('Reset All Data', 'This will erase ALL bills, menu changes and settings. This cannot be undone.', () => {
      localStorage.removeItem(LS.MENU);
      localStorage.removeItem(LS.BILLS);
      localStorage.removeItem(LS.SETTINGS);
      localStorage.removeItem(LS.CART);
      localStorage.removeItem(LS.BILLSEQ);
      loadState();
      adminUnlocked = false;
      $('adminContent').classList.add('hidden');
      $('adminLock').classList.remove('hidden');
      renderAll();
      toast('All data reset', 'success');
    });
  });
}

function renderAdminMenu() {
  const list = $('adminMenuList');
  list.innerHTML = '';
  const cats = [...new Set(menu.map(m => m.cat))];
  cats.forEach(cat => {
    const items = menu.filter(m => m.cat === cat);
    items.forEach(item => {
      const row = document.createElement('div');
      row.className = 'admin-item';
      row.innerHTML = `
        <div class="ai-info">
          <div class="ai-cat">${esc(cat)}</div>
          <div class="ai-name">${esc(item.name)}</div>
          <div class="ai-price">₹${item.price}</div>
        </div>
        <button class="ai-edit" aria-label="Edit">
          <svg viewBox="0 0 24 24" width="17" height="17"><path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
        </button>
      `;
      row.querySelector('.ai-edit').addEventListener('click', () => openItemModal(item));
      list.appendChild(row);
    });
  });
}

function openItemModal(item) {
  const sel = $('editItemCat');
  sel.innerHTML = '';
  const cats = [...new Set(menu.map(m => m.cat))];
  cats.forEach(c => {
    const o = document.createElement('option');
    o.value = c; o.textContent = c;
    sel.appendChild(o);
  });
  $('editItemNewCat').value = '';

  if (item) {
    $('itemModalTitle').textContent = 'Edit Item';
    $('editItemId').value = item.id;
    $('editItemName').value = item.name;
    $('editItemPrice').value = item.price;
    sel.value = item.cat;
    $('deleteItemBtn').classList.remove('hidden');
  } else {
    $('itemModalTitle').textContent = 'Add New Item';
    $('editItemId').value = '';
    $('editItemName').value = '';
    $('editItemPrice').value = '';
    $('deleteItemBtn').classList.add('hidden');
  }
  openModal('itemModal');
}

function saveItemFromForm(e) {
  e.preventDefault();
  const name = $('editItemName').value.trim();
  const price = parseInt($('editItemPrice').value, 10);
  const selCat = $('editItemCat').value;
  const newCat = $('editItemNewCat').value.trim();
  const cat = newCat || selCat;
  if (!name || !price || price < 1 || !cat) {
    toast('Fill all required fields', 'error');
    return;
  }
  const id = $('editItemId').value;
  if (id) {
    const it = menu.find(m => m.id === id);
    if (it) { it.name = name; it.price = price; it.cat = cat; }
    toast('Item updated', 'success');
  } else {
    const nid = 'm' + Date.now();
    if (!Array.isArray(menu)) menu = [];
    menu.push({ id:nid, name, price, cat });
    toast('Item added', 'success');
  }
  saveMenu();
  renderAdminMenu();
  renderCategories();
  renderMenu();
  closeModal('itemModal');
}

function loadSettingsForm() {
  $('setCafeName').value = settings.cafeName;
  $('setPass').value     = settings.password;
  $('setTax').value      = settings.taxPct;
  $('setFooter').value   = settings.footer;
}

function saveSettingsForm() {
  settings.cafeName = ($('setCafeName').value.trim()) || settings.cafeName;
  settings.password = ($('setPass').value.trim())     || settings.password;
  settings.taxPct   = parseFloat($('setTax').value)   || 0;
  settings.footer   = ($('setFooter').value.trim())   || settings.footer;
  saveSettings();
  applyBranding();
  renderCart();
  toast('Settings saved', 'success');
}

/* ─── Branding uploads ─── */
function bindBranding() {
  $('logoUpload').addEventListener('change', (e) => handleUpload(e, 'logo'));
  $('qrUpload').addEventListener('change', (e) => handleUpload(e, 'qr'));
}

function handleUpload(e, type) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    toast('Image too large (max 2MB)', 'error');
    e.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = (ev) => {
    const dataUrl = ev.target.result;
    if (type === 'logo') {
      settings.logoSrc = dataUrl;
      $('logoPrev').src = dataUrl;
    } else {
      settings.qrSrc = dataUrl;
      $('qrPrev').src = dataUrl;
    }
    saveSettings();
    applyBranding();
    toast(type === 'logo' ? 'Logo updated' : 'QR code updated', 'success');
  };
  reader.readAsDataURL(file);
}

function applyBranding() {
  $('headerLogo').src    = settings.logoSrc;
  $('logoPrev').src      = settings.logoSrc;
  $('qrPrev').src        = settings.qrSrc;
  $('checkoutQrImg').src = settings.qrSrc;
  document.querySelector('.brand-name').textContent = settings.cafeName;
  document.title = settings.cafeName + ' — POS';
}

/* ─── Export ─── */
function exportData() {
  const data = { menu, bills, settings, billSeq, exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'talbina-cafe-backup-' + todayStr() + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast('Backup downloaded', 'success');
}

/* ═══════════════════════════ MODALS & CONFIRM ═══════════════════════════ */
function bindModals() {
  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.modal));
  });
  document.querySelectorAll('.modal-overlay').forEach(ov => {
    ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(ov.id); });
  });
}
function openModal(id)   { $(id).classList.remove('hidden'); }
function closeModal(id)  { $(id).classList.add('hidden'); }

function bindConfirm() {
  $('confirmYesBtn').addEventListener('click', () => {
    if (pendingConfirm && pendingConfirm.onYes) pendingConfirm.onYes();
    pendingConfirm = null;
    closeModal('confirmModal');
  });
}
function showConfirm(title, msg, onYes) {
  $('confirmTitle').textContent = title;
  $('confirmMsg').textContent = msg;
  pendingConfirm = { onYes };
  openModal('confirmModal');
}

/* ═══════════════════════════ HELPERS ═══════════════════════════ */
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function todayStr() { return new Date().toISOString().slice(0,10); }
function formatDateTime(d) {
  return d.toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit', hour12:true });
}

let toastTimer = null;
function toast(msg, type = '') {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'toast' + (type ? ' ' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}
