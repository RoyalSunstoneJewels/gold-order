import { db } from "./firebase-config.js";
import {
  ref,
  set,
  push,
  onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const DEFAULT_BATCH_COUNT = 25;
const DEFAULT_BATCH_PROFIT = 500;
const DEFAULT_TEST_CREDIT = 10000;
const NEW_USER_STARTING_BALANCE = 0;

const PAYMENT_METHODS = [
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "rocket", label: "Rocket" },
  { value: "upay", label: "Upay" },
  { value: "bank", label: "Bank" }
];

const DEFAULT_PRODUCTS = Array.from({ length: 200 }, (_, idx) => {
  const num = idx + 1;
  const categories = ["Bracelets", "Necklaces", "Earrings", "Rings"];
  const tags = ["SIGNATURE", "NEW ARRIVAL", "BESTSELLER", "LIMITED"];
  return {
    id: `rs-${num}`,
    name: `Royal Sunstone Piece #${num}`,
    category: categories[idx % categories.length],
    price: 310 + idx * 15,
    reviews: `${(1420 + idx * 45).toLocaleString()} Reviews`,
    tag: tags[idx % tags.length],
    image: `./images/product-${num}.jpg`,
    description: `Handcrafted sunstone fine jewelry piece #${num}.`
  };
});

const EXCLUSIVE_SLIDES = [
  {
    title: "THE PINNACLE OF LUXURY",
    subtitle: "ONLY AT ROYAL SUNSTONE • YOUR JEWELRY SOLUTION",
    cta: "SHOP THE COLLECTION ->",
    filterCategory: "Necklaces",
    image: "./images/necklace-1.jpg"
  },
  {
    title: "A LUMINOUS EXPRESSION OF DIMENSIONAL FORM",
    subtitle: "WOVEN PAVÉ COLLECTION",
    cta: "SHOP THE COLLECTION ->",
    filterCategory: "Rings",
    image: "./images/ring-1.jpg"
  },
  {
    title: "RADIANT SUNSTONE BRILLIANCE",
    subtitle: "LIMITED EDITION SERIES",
    cta: "SHOP THE COLLECTION ->",
    filterCategory: "Bracelets",
    image: "./images/bracelet-1.jpg"
  }
];

function roundMoney(num) {
  const n = Number(num || 0);
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function normalizeWeights(weights, count) {
  if (Array.isArray(weights) && weights.length > 0) {
    const cleaned = Array.from({ length: count }, (_, idx) => {
      const val = Number(weights[idx]);
      return Number.isFinite(val) && val > 0 ? val : 1;
    });
    const sum = cleaned.reduce((a, b) => a + b, 0);
    if (sum > 0) return cleaned.map((w) => w / sum);
  }
  return Array.from({ length: count }, () => 1 / count);
}

function buildAssignedQueue(
  baseList,
  orderCount,
  totalProfit,
  requiredBalancePerOrder,
  commissionRatios = null
) {
  const count = Math.max(1, Number(orderCount || DEFAULT_BATCH_COUNT));
  const profitTotal = roundMoney(totalProfit ?? DEFAULT_BATCH_PROFIT);
  const pool = Array.isArray(baseList) && baseList.length > 0 ? baseList : DEFAULT_PRODUCTS;
  const ratios = normalizeWeights(commissionRatios, count);

  let runningSum = 0;
  const list = [];

  for (let i = 0; i < count; i++) {
    const src = pool[i % pool.length];
    const isLast = i === count - 1;
    const allocatedProfit = isLast
      ? roundMoney(profitTotal - runningSum)
      : roundMoney(profitTotal * ratios[i]);
    runningSum = roundMoney(runningSum + allocatedProfit);

    const itemPrice = roundMoney(
      requiredBalancePerOrder > 0 ? requiredBalancePerOrder : src.price || 450
    );

    list.push({
      queueIndex: i + 1,
      id: `${src.id || "item"}-${i + 1}`,
      name: src.name || `Royal Sunstone Piece #${i + 1}`,
      category: src.category || "Jewelry",
      price: itemPrice,
      reward: allocatedProfit,
      reviews: src.reviews || `${(1420 + i * 45).toLocaleString()} Reviews`,
      image: src.image || "",
      description: src.description || "Royal Sunstone Jewels fine piece."
    });
  }
  return list;
}

const FALLBACK_IMG =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">' +
      '<rect width="600" height="400" fill="#efebe3"/>' +
      '<polygon points="300,90 355,165 300,240 245,165" fill="#142238"/>' +
      '<circle cx="300" cy="165" r="22" fill="#c69c53"/>' +
      '<text x="300" y="295" font-family="Georgia, serif" font-size="18" fill="#141414" text-anchor="middle">ROYAL SUNSTONE JEWELS</text>' +
    "</svg>"
  );

const FALLBACK_LOGO =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">' +
      '<rect width="96" height="96" rx="20" fill="#0b1628"/>' +
      '<polygon points="48,16 74,48 48,80 22,48" fill="none" stroke="#c69c53" stroke-width="4"/>' +
      '<circle cx="48" cy="48" r="10" fill="#e7cfa0"/>' +
    "</svg>"
  );

const STORAGE_KEY = "royal_sunstone_per_user_v5";

const state = {
  selectedCategory: "All",
  slideIndex: 0,
  pageMode: "main",
  snatchSubMode: "queue",
  snatchTab: "collection",
  isProcessingOrder: false,
  paymentPickerOpen: false,
  products: [...DEFAULT_PRODUCTS],
  assignedOrdersMap: {},
  remoteCustomersMap: {},
  activeQueue: buildAssignedQueue(
    DEFAULT_PRODUCTS,
    DEFAULT_BATCH_COUNT,
    DEFAULT_BATCH_PROFIT,
    0,
    null
  ),
  targetCount: DEFAULT_BATCH_COUNT,
  targetProfit: DEFAULT_BATCH_PROFIT,
  requiredBalancePerOrder: 0,
  completedStep: 0,
  dailyProfit: 0,
  outOfFunds: 0,
  testCredit: DEFAULT_TEST_CREDIT,
  orders: [],
  history: [],
  userProfilesMap: {},
  supportConfig: {
    telegramUrl: "https://t.me/royalsunstone_support",
    whatsappNumber: "8801700000000"
  },
  session: {
    loggedIn: false,
    name: "Member",
    uid: "UID:2410380",
    countryCode: "+880",
    phone: "",
    fullPhone: "",
    balance: NEW_USER_STARTING_BALANCE,
    bindMethod: "",
    bindAddress: ""
  }
};

function createFreshProfile(fullPhone, password, startingBalance = NEW_USER_STARTING_BALANCE, name = "") {
  return {
    fullPhone,
    name: String(name || "").trim(),
    uid: state.session.uid || "UID:2410380",
    password,
    balance: roundMoney(startingBalance),
    completedStep: 0,
    dailyProfit: 0,
    outOfFunds: 0,
    testCredit: DEFAULT_TEST_CREDIT,
    orders: [],
    history: [],
    bindMethod: "",
    bindAddress: "",
    lastAssignmentStamp: "",
    appliedAdjustmentIds: []
  };
}

function normalizePhone(raw) {
  return String(raw || "").replace(/\D/g, "").replace(/^0+/, "");
}

function validatePhoneByCountry(code, rawInput) {
  const digitsOnly = String(rawInput || "").replace(/\D/g, "");
  const clean = normalizePhone(rawInput);

  if (code === "+880") {
    const valid =
      (digitsOnly.startsWith("0") && digitsOnly.length === 11) ||
      (!digitsOnly.startsWith("0") && digitsOnly.length === 10);
    return {
      valid,
      clean,
      message: "Bangladesh phone number must be 11 digits (e.g. 017XXXXXXXX) or 10 digits without 0."
    };
  }

  if (code === "+91") {
    return {
      valid: clean.length === 10,
      clean,
      message: "India phone number must be 10 digits."
    };
  }

  if (code === "+1") {
    return {
      valid: clean.length === 10,
      clean,
      message: "US/Canada phone number must be 10 digits."
    };
  }

  return {
    valid: clean.length >= 7 && clean.length <= 15,
    clean,
    message: "Invalid phone number length."
  };
}

function buildFullPhone(code, cleanDigits) {
  if (!cleanDigits) return "";
  return `+${String(code || "+880").replace(/\D/g, "")}${cleanDigits}`;
}

function isPhoneAlreadyRegistered(fullPhone, cleanPhone) {
  if (fullPhone && state.userProfilesMap[fullPhone]) return true;
  if (cleanPhone && state.remoteCustomersMap[cleanPhone]) return true;
  return false;
}

function applyUserOrderAssignment() {
  const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
  const custom = phoneKey ? state.assignedOrdersMap[phoneKey] : null;
  const fullPhone = state.session.fullPhone;

  if (custom) {
    state.targetCount = Math.max(1, Number(custom.orderCount || DEFAULT_BATCH_COUNT));
    state.targetProfit = roundMoney(custom.totalProfit ?? DEFAULT_BATCH_PROFIT);
    state.requiredBalancePerOrder = roundMoney(custom.requiredBalance || 0);

    const ratios = Array.isArray(custom.commissionRatios) ? custom.commissionRatios : null;
    state.activeQueue = buildAssignedQueue(
      state.products,
      state.targetCount,
      state.targetProfit,
      state.requiredBalancePerOrder,
      ratios
    );

    if (fullPhone && state.userProfilesMap[fullPhone]) {
      const prof = state.userProfilesMap[fullPhone];
      const stamp = String(custom.updatedAt || "");
      if (stamp && prof.lastAssignmentStamp !== stamp) {
        prof.lastAssignmentStamp = stamp;
        prof.completedStep = 0;
        prof.dailyProfit = 0;
        prof.outOfFunds = 0;
        state.completedStep = 0;
        state.dailyProfit = 0;
        state.outOfFunds = 0;
      }
    }
  } else {
    state.targetCount = DEFAULT_BATCH_COUNT;
    state.targetProfit = DEFAULT_BATCH_PROFIT;
    state.requiredBalancePerOrder = 0;
    state.activeQueue = buildAssignedQueue(
      state.products,
      state.targetCount,
      state.targetProfit,
      state.requiredBalancePerOrder,
      null
    );
  }

  if (state.completedStep > state.targetCount) {
    state.completedStep = state.targetCount;
  }
}

function saveCurrentProfile() {
  const fullPhone = state.session.fullPhone;
  if (!state.session.loggedIn || !fullPhone) return;
  const existing = state.userProfilesMap[fullPhone] || {};
  state.userProfilesMap[fullPhone] = {
    ...existing,
    fullPhone,
    name: state.session.name || existing.name || "",
    uid: existing.uid || state.session.uid || "UID:2410380",
    password: existing.password || "",
    balance: roundMoney(state.session.balance),
    completedStep: Math.max(0, Number(state.completedStep || 0)),
    dailyProfit: roundMoney(state.dailyProfit || 0),
    outOfFunds: roundMoney(state.outOfFunds || 0),
    testCredit: roundMoney(state.testCredit ?? DEFAULT_TEST_CREDIT),
    orders: Array.isArray(state.orders) ? state.orders : [],
    history: Array.isArray(state.history) ? state.history : [],
    bindMethod: state.session.bindMethod || "",
    bindAddress: state.session.bindAddress || "",
    lastAssignmentStamp: existing.lastAssignmentStamp || "",
    appliedAdjustmentIds: Array.isArray(existing.appliedAdjustmentIds) ? existing.appliedAdjustmentIds : []
  };
}

function loadProfileIntoState(fullPhone) {
  const prof = state.userProfilesMap[fullPhone];
  if (!prof) return;
  if (prof.name) state.session.name = prof.name;
  state.session.balance = roundMoney(prof.balance ?? NEW_USER_STARTING_BALANCE);
  state.session.bindMethod = prof.bindMethod || "";
  state.session.bindAddress = prof.bindAddress || "";
  state.completedStep = Math.max(0, Number(prof.completedStep || 0));
  state.dailyProfit = roundMoney(prof.dailyProfit || 0);
  state.outOfFunds = roundMoney(prof.outOfFunds || 0);
  state.testCredit = roundMoney(prof.testCredit ?? DEFAULT_TEST_CREDIT);
  state.orders = Array.isArray(prof.orders) ? prof.orders : [];
  state.history = Array.isArray(prof.history) ? prof.history : [];
  applyUserOrderAssignment();
}

function resetGuestViewState() {
  state.completedStep = 0;
  state.dailyProfit = 0;
  state.outOfFunds = 0;
  state.testCredit = DEFAULT_TEST_CREDIT;
  state.orders = [];
  state.history = [];
  state.paymentPickerOpen = false;
  state.session.loggedIn = false;
  state.session.name = "Member";
  state.session.phone = "";
  state.session.fullPhone = "";
  state.session.balance = NEW_USER_STARTING_BALANCE;
  state.session.bindMethod = "";
  state.session.bindAddress = "";
  applyUserOrderAssignment();
}

function saveLocal() {
  try {
    saveCurrentProfile();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        products: state.products,
        assignedOrdersMap: state.assignedOrdersMap,
        userProfilesMap: state.userProfilesMap,
        supportConfig: state.supportConfig,
        session: {
          ...state.session,
          balance: roundMoney(state.session.balance)
        }
      })
    );
  } catch (_) {}
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      resetGuestViewState();
      return;
    }
    const p = JSON.parse(raw);
    if (Array.isArray(p.products) && p.products.length > 0) {
      state.products = p.products;
    }
    if (p.assignedOrdersMap && typeof p.assignedOrdersMap === "object") {
      state.assignedOrdersMap = p.assignedOrdersMap;
    }
    if (p.userProfilesMap && typeof p.userProfilesMap === "object") {
      state.userProfilesMap = p.userProfilesMap;
    }
    if (p.supportConfig && typeof p.supportConfig === "object") {
      state.supportConfig = { ...state.supportConfig, ...p.supportConfig };
    }
    if (p.session && typeof p.session === "object") {
      state.session = {
        ...state.session,
        ...p.session,
        balance: roundMoney(p.session.balance ?? NEW_USER_STARTING_BALANCE)
      };
    }
    if (state.session.loggedIn && state.session.fullPhone && state.userProfilesMap[state.session.fullPhone]) {
      loadProfileIntoState(state.session.fullPhone);
    } else {
      resetGuestViewState();
    }
  } catch (_) {
    resetGuestViewState();
  }
}

function syncCustomerDirectoryToFirebase() {
  const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
  if (!phoneKey) return;
  set(ref(db, `registered_customers/${phoneKey}`), {
    name: state.session.name || "",
    uid: state.session.uid || "UID:2410380",
    phone: phoneKey,
    fullPhone: state.session.fullPhone || `+${phoneKey}`,
    balance: roundMoney(state.session.balance || 0),
    dailyProfit: roundMoney(state.dailyProfit || 0),
    completedStep: Number(state.completedStep || 0),
    bindMethod: state.session.bindMethod || "",
    bindAddress: state.session.bindAddress || "",
    updatedAt: new Date().toISOString()
  }).catch(() => {});
}

function showToast(msg) {
  const el = document.getElementById("toastBox");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 3200);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = String(val);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function addHistory(text) {
  state.history.unshift({
    text,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  state.history = state.history.slice(0, 20);
}

function getRequiredAmountForItem(item) {
  const minSet = roundMoney(state.requiredBalancePerOrder || 0);
  if (minSet > 0) return minSet;
  return roundMoney(item?.price || 0);
}

function getTotalUsableFunds() {
  return roundMoney(Number(state.session.balance || 0) + Number(state.testCredit || 0));
}

function isBatchCompleted() {
  return state.completedStep >= state.targetCount;
}

function getPaymentMethodLabel(val) {
  const found = PAYMENT_METHODS.find((m) => m.value === val);
  return found ? found.label : "Select Payment Method";
}

function switchToSnatchPage(subMode = "queue") {
  state.pageMode = "snatch";
  state.snatchSubMode = subMode;
  state.paymentPickerOpen = false;
  document.getElementById("mainStorefrontView")?.classList.add("hidden-page");
  document.getElementById("snatchDedicatedPage")?.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderSnatchDedicatedPage();
}

function switchToMainPage() {
  state.pageMode = "main";
  state.paymentPickerOpen = false;
  document.getElementById("snatchDedicatedPage")?.classList.remove("active");
  document.getElementById("mainStorefrontView")?.classList.remove("hidden-page");
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderMainSections();
}

function applyLogoImage() {
  const logoImg = document.getElementById("brandLogoImg");
  if (!logoImg) return;
  logoImg.src = "./images/logo.png";
  logoImg.onerror = () => {
    logoImg.onerror = null;
    logoImg.src = FALLBACK_LOGO;
  };
}

function renderTopAndDrawer() {
  applyLogoImage();

  const loggedIn = Boolean(state.session.loggedIn);
  const bal = roundMoney(state.session.balance || 0);
  const displayName = loggedIn
    ? (state.session.name ? `${state.session.name} (${state.session.fullPhone})` : state.session.fullPhone)
    : "Member: Guest";

  setText("statusSummary", `${displayName} • Wallet: ৳ ${bal.toFixed(2)}`);
  setText("snatchPageBalance", `৳ ${bal.toFixed(2)}`);

  const snatchBtn = document.getElementById("topSnatchBtn");
  const authBtn = document.getElementById("topAuthBtn");
  if (snatchBtn) snatchBtn.style.display = loggedIn ? "inline-block" : "none";
  setText("snatchBadge", `${state.completedStep} / ${state.targetCount}`);
  if (authBtn) authBtn.textContent = loggedIn ? "Logout" : "Login / Register";

  setText("drawerName", loggedIn ? (state.session.name || state.session.fullPhone) : "Guest");
  setText("drawerUid", state.session.uid || "UID:2410380");
}

function renderMainSections() {
  const filtered =
    state.selectedCategory === "All"
      ? state.products
      : state.products.filter((p) => p.category === state.selectedCategory);

  const threeCards = (filtered.length >= 3 ? filtered : state.products).slice(0, 3);
  const grid = document.getElementById("threeShowcaseGrid");
  if (grid) {
    grid.innerHTML = threeCards
      .map((item) => {
        const img = item.image || FALLBACK_IMG;
        return `
          <article class="showcase-tile">
            <img
              src="${img}"
              alt="${escapeHtml(item.name)}"
              class="showcase-tile-img"
              onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
            />
            <div class="showcase-tile-body">
              <div style="font-size:11px; font-weight:800; letter-spacing:1.2px; text-transform:uppercase; color:#666; margin-bottom:4px;">
                ${escapeHtml(item.tag || item.category || "FINE JEWELRY")}
              </div>
              <div style="font-size:15px; font-weight:700; color:#141414; margin-bottom:4px;">${escapeHtml(item.name)}</div>
              <div style="font-size:12px; color:#666;">$${Number(item.price || 0).toFixed(2)} &bull; ${escapeHtml(item.category || "")}</div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  const setImg = (id, src) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.src = src || FALLBACK_IMG;
    el.onerror = () => {
      el.onerror = null;
      el.src = FALLBACK_IMG;
    };
  };

  setImg("exploreCollectionImg", state.products[3]?.image || state.products[0]?.image);
  setImg("creativeStudioImg", state.products[2]?.image || state.products[0]?.image);
  setImg("editorialImg1", state.products[2]?.image || state.products[0]?.image);
  setImg("editorialImg2", state.products[3]?.image || state.products[0]?.image);

  const slide = EXCLUSIVE_SLIDES[state.slideIndex % EXCLUSIVE_SLIDES.length];
  const slideBox = document.getElementById("exclusiveSlideBox");
  if (slideBox) {
    const sImg = slide.image || FALLBACK_IMG;
    slideBox.innerHTML = `
      <img
        src="${sImg}"
        alt="${escapeHtml(slide.title)}"
        class="exclusive-banner-img"
        onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
      />
      <div class="exclusive-overlay-text">
        <div style="font-size:11px; letter-spacing:2px; margin-bottom:6px; text-transform:uppercase;">${escapeHtml(slide.subtitle)}</div>
        <h3>${escapeHtml(slide.title)}</h3>
        <button type="button" class="shop-collection-ghost" id="slideShopBtn">${escapeHtml(slide.cta)}</button>
      </div>
    `;
    document.getElementById("slideShopBtn")?.addEventListener("click", () => {
      state.selectedCategory = slide.filterCategory || "All";
      renderMainSections();
      document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  document.querySelectorAll(".carousel-dot").forEach((dot) => {
    dot.classList.toggle("active", Number(dot.dataset.slide) === state.slideIndex);
  });
}

function renderSnatchDedicatedPage() {
  const body = document.getElementById("snatchPageBody");
  if (!body) return;

  if (state.snatchSubMode === "payout") {
    const bal = roundMoney(state.session.balance || 0);
    const hasMethod = Boolean(state.session.bindMethod);
    const hasAddress = Boolean(String(state.session.bindAddress || "").trim());
    const methodTitle = hasMethod ? getPaymentMethodLabel(state.session.bindMethod) : "Select Payment Method";

    body.innerHTML = `
      <div style="font-size:12px; color:#6b7280; margin-bottom:8px;">Snatch Orders &gt; Pay Out</div>
      <h1 style="font-size:28px; font-weight:800; margin-bottom:16px;">Pay Out</h1>
      <div style="background:#1d2d44; color:#fff; border-radius:14px; padding:22px; display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
        <div>
          <div style="font-size:13px; color:#cbd5e1;">Available Balance</div>
          <div style="font-size:30px; font-weight:800; margin-top:4px;">&#2547; ${bal.toFixed(2)}</div>
        </div>
        <span style="font-size:28px;">&#128091;</span>
      </div>

      <div style="font-weight:700; font-size:13px; margin-bottom:8px;">Payment Method</div>
      <button
        type="button"
        id="selectPaymentMethodBtn"
        style="width:100%; text-align:left; border:1px solid ${hasMethod ? "#86efac" : "#cbd5e1"}; background:${hasMethod ? "#f0fdf4" : "#fff"}; border-radius:12px; padding:14px 16px; display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; cursor:pointer;"
      >
        <div>
          <div style="font-weight:700; font-size:15px; color:#111827;">${escapeHtml(methodTitle)}</div>
          <div style="color:#4b5563; font-size:13px; margin-top:2px;">${
            hasAddress ? escapeHtml(state.session.bindAddress) : "Tap to choose bKash, Nagad, Rocket, Upay, or Bank"
          }</div>
        </div>
        <span style="color:#111827; font-weight:800; font-size:16px;">${hasMethod ? "&#10003;" : "&#9662;"}</span>
      </button>

      ${
        state.paymentPickerOpen
          ? `
            <div style="border:1px solid #cbd5e1; border-radius:12px; padding:14px; background:#f9fafb; margin-bottom:16px;">
              <div style="font-weight:700; font-size:13px; margin-bottom:10px;">Select Payment Method</div>
              <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:12px;">
                ${PAYMENT_METHODS.map(
                  (m) => `
                    <button
                      type="button"
                      class="btn ${state.session.bindMethod === m.value ? "btn-navy" : "btn-outline"}"
                      data-pick-method="${m.value}"
                      style="padding:10px 8px;"
                    >
                      ${m.label}
                    </button>
                  `
                ).join("")}
              </div>
              <label style="display:block; font-weight:700; font-size:12px; margin-bottom:6px;">Account / Wallet Number</label>
              <div style="display:flex; gap:8px;">
                <input
                  type="text"
                  id="inlineBindAddrInput"
                  class="input"
                  value="${escapeHtml(state.session.bindAddress || "")}"
                  placeholder="Enter account number"
                />
                <button type="button" class="btn btn-navy" id="saveInlinePaymentBtn">Save</button>
              </div>
            </div>
          `
          : ""
      }

      <form id="pagePayOutForm">
        <label style="display:block; font-weight:700; font-size:13px; margin-bottom:6px;">Pay Out Amount</label>
        <input
          type="number"
          id="pagePayOutAmt"
          class="input"
          step="0.01"
          min="0.01"
          max="${bal}"
          required
          placeholder="&#2547; Enter amount (Max: &#2547;${bal.toFixed(2)})"
          style="margin-bottom:14px;"
        />
        <button type="submit" style="width:100%; background:#090b10; color:#fff; border:none; border-radius:8px; padding:15px; font-size:15px; font-weight:700; cursor:pointer;">Pay Out</button>
      </form>
      <button type="button" class="btn btn-outline" id="backToQueueBtn" style="width:100%; margin-top:12px;">Back to Snatch Queue</button>
    `;

    document.getElementById("backToQueueBtn")?.addEventListener("click", () => switchToSnatchPage("queue"));

    document.getElementById("selectPaymentMethodBtn")?.addEventListener("click", () => {
      state.paymentPickerOpen = !state.paymentPickerOpen;
      renderSnatchDedicatedPage();
    });

    body.querySelectorAll("[data-pick-method]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.session.bindMethod = btn.dataset.pickMethod || "";
        const addrVal = document.getElementById("inlineBindAddrInput")?.value?.trim();
        if (addrVal !== undefined) state.session.bindAddress = addrVal;
        saveLocal();
        renderTopAndDrawer();
        renderSnatchDedicatedPage();
      });
    });

    document.getElementById("saveInlinePaymentBtn")?.addEventListener("click", () => {
      const addrVal = String(document.getElementById("inlineBindAddrInput")?.value || "").trim();
      if (!state.session.bindMethod) {
        return showToast("Select a payment method first.");
      }
      if (!addrVal) {
        return showToast("Enter account or wallet number.");
      }
      state.session.bindAddress = addrVal;
      state.paymentPickerOpen = false;
      addHistory(`Bound ${getPaymentMethodLabel(state.session.bindMethod)}: ${addrVal}`);
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      renderSnatchDedicatedPage();
      showToast("Payment method saved.");
    });

    document.getElementById("pagePayOutForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!isBatchCompleted()) {
        return showToast(`Complete all ${state.targetCount} orders first (${state.completedStep}/${state.targetCount}).`);
      }
      if (!state.session.bindMethod || !String(state.session.bindAddress || "").trim()) {
        state.paymentPickerOpen = true;
        renderSnatchDedicatedPage();
        return showToast("Please select a payment method and account number.");
      }

      const currentBalance = roundMoney(state.session.balance || 0);
      const amt = roundMoney(document.getElementById("pagePayOutAmt").value || 0);

      if (currentBalance <= 0) {
        return showToast("Your balance is 0.00. You cannot pay out.");
      }
      if (amt <= 0) {
        return showToast("Enter a valid amount.");
      }
      if (amt > currentBalance) {
        return showToast(`Cannot pay out more than balance (৳${currentBalance.toFixed(2)}).`);
      }

      state.session.balance = roundMoney(currentBalance - amt);
      state.outOfFunds = roundMoney(Number(state.outOfFunds || 0) + amt);
      addHistory(`Pay Out (${getPaymentMethodLabel(state.session.bindMethod)}) ৳${amt.toFixed(2)}`);
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      renderSnatchDedicatedPage();
      showToast(`Pay Out request for ৳${amt.toFixed(2)} submitted.`);

      push(ref(db, "payouts"), {
        name: state.session.name || "",
        uid: state.session.uid || "UID:2410380",
        fullPhone: state.session.fullPhone || "member",
        method: state.session.bindMethod,
        address: state.session.bindAddress,
        amount: amt,
        createdAt: new Date().toISOString()
      }).catch(() => {});
    });
    return;
  }

  if (state.snatchSubMode === "contact") {
    const cleanWa = String(state.supportConfig.whatsappNumber || "").replace(/\D/g, "");
    const tgUrl = state.supportConfig.telegramUrl || "https://t.me/royalsunstone_support";

    body.innerHTML = `
      <div style="font-size:12px; color:#6b7280; margin-bottom:8px;">Snatch Orders &gt; Contact Us</div>
      <div style="position:relative; border-radius:10px; overflow:hidden; min-height:200px; display:grid; place-items:center; text-align:center; color:#fff; background:linear-gradient(rgba(30,27,24,0.58),rgba(30,27,24,0.68)), url('${state.products[3]?.image || FALLBACK_IMG}') center/cover; padding:22px; margin-bottom:18px;">
        <div style="background:rgba(120,118,115,0.72); border-radius:12px; padding:16px 20px; max-width:480px;">
          <h2 style="font-size:22px; font-weight:800; margin-bottom:6px;">Royal Sunstone Help Center</h2>
          <p style="font-size:13px;">Reach our official Telegram and WhatsApp support channels configured in Control Panel.</p>
        </div>
      </div>

      <h3 style="font-size:17px; font-weight:800; margin-bottom:12px;">Knowledge Base</h3>
      <a href="${escapeHtml(tgUrl)}" target="_blank" rel="noopener noreferrer" style="display:flex; align-items:center; justify-content:center; gap:10px; width:100%; background:#fff; border:1px solid #111; border-radius:6px; padding:15px; margin-bottom:12px; font-weight:700;">
        <span style="width:30px; height:30px; border-radius:50%; background:#111; color:#fff; display:inline-grid; place-items:center;">&#9992;</span>
        <span>Telegram</span>
      </a>
      <a href="https://wa.me/${escapeHtml(cleanWa)}" target="_blank" rel="noopener noreferrer" style="display:flex; align-items:center; justify-content:center; gap:10px; width:100%; background:#fff; border:1px solid #111; border-radius:6px; padding:15px; font-weight:700;">
        <span style="width:30px; height:30px; border-radius:50%; background:#111; color:#fff; display:inline-grid; place-items:center;">&#9742;</span>
        <span>WhatsApp</span>
      </a>
      <button type="button" class="btn btn-outline" id="backToQueueBtn" style="width:100%; margin-top:14px;">Back to Snatch Queue</button>
    `;
    document.getElementById("backToQueueBtn")?.addEventListener("click", () => switchToSnatchPage("queue"));
    return;
  }

  const nextStep = Math.min(state.targetCount, state.completedStep + 1);
  const nextItem = state.activeQueue[state.completedStep];
  const requiredForNext = nextItem ? getRequiredAmountForItem(nextItem) : 0;
  const currentBal = roundMoney(state.session.balance || 0);
  const usableFunds = getTotalUsableFunds();
  const insufficientBalance = state.completedStep < state.targetCount && usableFunds < requiredForNext;
  const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
  const hasCustomAssignment = Boolean(phoneKey && state.assignedOrdersMap[phoneKey]);
  const visibleItems = hasCustomAssignment
    ? state.activeQueue.slice(state.completedStep, state.completedStep + 5)
    : state.activeQueue;

  body.innerHTML = `
    <div style="font-size:12px; color:#6b7280; margin-bottom:6px;">Home &gt; Snatch Orders</div>
    <h1 style="font-size:28px; font-weight:800; color:#111827; margin-bottom:14px;">Royal Sunstone Order</h1>

    <div class="tab-strip">
      <button type="button" class="tab-btn ${state.snatchTab === "collection" ? "active" : ""}" id="sTabCol">
        Collection (${state.targetCount})
      </button>
      <button type="button" class="tab-btn ${state.snatchTab === "description" ? "active" : ""}" id="sTabDesc">
        Description
      </button>
    </div>

    <div>
      ${visibleItems
        .map(
          (item) => `
            <div class="queue-row">
              <div class="queue-left">
                <span class="queue-num">${item.queueIndex}</span>
                <img
                  src="${item.image || FALLBACK_IMG}"
                  alt="${escapeHtml(item.name)}"
                  class="queue-thumb"
                  onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
                />
                <div>
                  <div style="font-weight:700; font-size:14px; color:#111827;">${escapeHtml(item.name)}</div>
                  <div style="font-size:12px; color:#4b5563; margin-top:3px;">
                    &#9733; ${escapeHtml(item.reviews)} &bull; Order Fund: &#2547;${getRequiredAmountForItem(item).toFixed(2)} &bull; Commission: +&#2547;${roundMoney(item.reward).toFixed(2)}
                    ${item.queueIndex <= state.completedStep ? ` &bull; <strong style="color:#15803d;">Confirmed</strong>` : ""}
                  </div>
                </div>
              </div>
              <span style="font-size:20px; color:#6b7280;">&rsaquo;</span>
            </div>
          `
        )
        .join("")}
    </div>

    <div style="padding:12px 6px; font-size:12px; color:#4b5563; background:#f9fafb; border-bottom:1px solid #eceef2;">
      Progress: <strong>${state.completedStep} / ${state.targetCount}</strong> &bull;
      Profit: <strong>&#2547; ${roundMoney(state.dailyProfit).toFixed(2)} / &#2547; ${roundMoney(state.targetProfit).toFixed(2)}</strong> &bull;
      Test Credit: <strong>&#2547; ${roundMoney(state.testCredit).toFixed(2)}</strong> &bull;
      Wallet: <strong>&#2547; ${currentBal.toFixed(2)}</strong>
    </div>

    ${
      isBatchCompleted()
        ? `
          <div style="background:#f0fdf4; border:1px solid #86efac; color:#166534; border-radius:10px; padding:12px 14px; margin-top:14px; font-size:13px; font-weight:700;">
            All ${state.targetCount} orders completed! Total profit &#2547;${roundMoney(state.dailyProfit).toFixed(2)} added. You can now Pay Out.
          </div>
        `
        : ""
    }

    ${
      insufficientBalance
        ? `
          <div class="balance-warning-box">
            Insufficient fund to confirm Order #${nextStep}. Required: &#2547;${requiredForNext.toFixed(2)}, Available (Test Credit + Wallet): &#2547;${usableFunds.toFixed(2)}.
          </div>
        `
        : ""
    }

    <div class="action-pair">
      <button type="button" class="btn btn-purple" id="sAccBtn">Account Details</button>
      <button type="button" class="btn btn-purple" id="sRecBtn">Order Record</button>
    </div>

    <button
      type="button"
      class="start-batch-btn ${insufficientBalance ? "locked" : ""}"
      id="sStartBtn"
      ${state.completedStep >= state.targetCount || state.isProcessingOrder ? "disabled" : ""}
    >
      ${
        state.completedStep >= state.targetCount
          ? `Completed ${state.targetCount} / ${state.targetCount} (Ready to Pay Out)`
          : `Start ${nextStep} / ${state.targetCount}`
      }
    </button>
  `;

  document.getElementById("sTabCol")?.addEventListener("click", () => {
    state.snatchTab = "collection";
    renderSnatchDedicatedPage();
  });
  document.getElementById("sTabDesc")?.addEventListener("click", () => {
    state.snatchTab = "description";
    renderSnatchDedicatedPage();
    showToast(`Assigned ${state.targetCount} orders with ৳${roundMoney(state.targetProfit).toFixed(2)} total commission.`);
  });
  document.getElementById("sAccBtn")?.addEventListener("click", openAccountDetailsModal);
  document.getElementById("sRecBtn")?.addEventListener("click", openOrderRecordModal);
  document.getElementById("sStartBtn")?.addEventListener("click", runAnimatedOrderConfirmation);
}

function runAnimatedOrderConfirmation() {
  if (!state.session.loggedIn) {
    openPhoneAuthModal();
    return;
  }
  if (state.isProcessingOrder || state.completedStep >= state.targetCount) return;

  const nextStep = state.completedStep + 1;
  const item = state.activeQueue[nextStep - 1] || {
    name: "Royal Sunstone Piece",
    price: 450,
    reward: roundMoney(state.targetProfit / Math.max(1, state.targetCount))
  };

  const requiredAmt = getRequiredAmountForItem(item);
  const usableFunds = getTotalUsableFunds();

  if (usableFunds < requiredAmt) {
    const shortfall = roundMoney(requiredAmt - usableFunds);
    state.outOfFunds = shortfall;
    addHistory(`Blocked #${nextStep}: Shortfall ৳${shortfall.toFixed(2)}`);
    saveLocal();
    renderSnatchDedicatedPage();
    showToast(`Insufficient fund! Need ৳${requiredAmt.toFixed(2)} (Test Credit + Wallet).`);
    return;
  }

  state.outOfFunds = 0;
  state.isProcessingOrder = true;
  renderSnatchDedicatedPage();

  const diggingEl = document.getElementById("diggingOverlay");
  const splashEl = document.getElementById("luxurySplashOverlay");

  diggingEl?.classList.add("open");

  setTimeout(() => {
    diggingEl?.classList.remove("open");
    splashEl?.classList.add("open");

    setTimeout(() => {
      splashEl?.classList.remove("open");

      if (state.completedStep < state.targetCount) {
        const stepNow = state.completedStep + 1;
        const targetItem = state.activeQueue[stepNow - 1] || item;
        const rewardAmt = roundMoney(
          targetItem.reward ?? state.targetProfit / Math.max(1, state.targetCount)
        );

        state.completedStep = stepNow;
        state.dailyProfit =
          stepNow === state.targetCount
            ? roundMoney(state.targetProfit)
            : roundMoney(Number(state.dailyProfit || 0) + rewardAmt);

        if (stepNow === state.targetCount) {
          state.session.balance = roundMoney(Number(state.session.balance || 0) + state.dailyProfit);
        }

        const ord = {
          step: stepNow,
          itemName: targetItem.name,
          requiredBalance: requiredAmt,
          fundedByTestCredit: requiredAmt,
          reward: rewardAmt,
          name: state.session.name || "",
          uid: state.session.uid || "UID:2410380",
          fullPhone: state.session.fullPhone,
          status: "Confirmed",
          createdAt: new Date().toISOString()
        };
        state.orders.unshift(ord);
        addHistory(`Confirmed #${stepNow}/${state.targetCount} (Commission +৳${rewardAmt.toFixed(2)})`);

        syncCustomerDirectoryToFirebase();
        saveLocal();
        renderTopAndDrawer();
        renderSnatchDedicatedPage();
        showToast(
          stepNow === state.targetCount
            ? `All ${state.targetCount} orders completed! Profit ৳${state.dailyProfit.toFixed(2)} credited.`
            : `Order ${stepNow} / ${state.targetCount} Confirmed! (+৳${rewardAmt.toFixed(2)})`
        );

        push(ref(db, "orders"), ord).catch(() => {});
      }

      state.isProcessingOrder = false;
      renderSnatchDedicatedPage();
    }, 1300);
  }, 1200);
}

function openModal(html) {
  const backdrop = document.getElementById("appModal");
  const box = document.getElementById("modalBox");
  if (!backdrop || !box) return;
  box.innerHTML = html;
  backdrop.classList.add("open");
  document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
}

function closeModal() {
  document.getElementById("appModal")?.classList.remove("open");
}

function openPhoneAuthModal() {
  openModal(`
    <div style="padding:18px 22px; border-bottom:1px solid #e5e7eb; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <h3 style="font-size:21px; font-weight:800;">Register</h3>
        <div style="font-size:10px; letter-spacing:1.5px; text-transform:uppercase; color:#b88a3b; font-weight:700;">ROYAL SUNSTONE • YOUR JEWELRY SOLUTION</div>
      </div>
      <button type="button" id="modalCloseX" style="background:none; border:none; font-size:24px; cursor:pointer;">&times;</button>
    </div>
    <div style="padding:20px 22px;">
      <form id="mRegForm">
        <label style="display:block; font-weight:700; font-size:13px; margin-bottom:6px;">Full Name</label>
        <input type="text" id="mRegName" class="input" required placeholder="Enter customer full name" style="margin-bottom:10px;" />
        <label style="display:block; font-weight:700; font-size:13px; margin-bottom:6px;">Phone</label>
        <div style="display:grid; grid-template-columns:125px 1fr; border:1px solid #cbd5e1; border-radius:8px; overflow:hidden; margin-bottom:10px;">
          <select id="mRegCode" data-country-select="1" style="background:#0b1628; color:#fff; border:none; padding:10px; font-weight:700;">
            <option value="+880" selected>BAN (+880)</option>
          </select>
          <input type="tel" id="mRegPhone" required placeholder="017XXXXXXXX" style="border:none; padding:10px 12px; font-size:14px; outline:none;" />
        </div>
        <label style="display:block; font-weight:700; font-size:13px; margin-bottom:6px;">Password</label>
        <input type="password" id="mRegPass" class="input" required minlength="6" placeholder="Create password (6+ chars)" style="margin-bottom:12px;" />
        <button type="submit" class="btn btn-navy" style="width:100%; padding:12px; font-size:15px;">Register</button>
      </form>

      <div style="border-top:1px solid #e5e7eb; margin-top:18px; padding-top:16px;">
        <div style="font-weight:700; font-size:14px; margin-bottom:8px;">Already have an account? Login</div>
        <form id="mLoginForm">
          <div style="display:grid; grid-template-columns:125px 1fr; border:1px solid #cbd5e1; border-radius:8px; overflow:hidden; margin-bottom:10px;">
            <select id="mLoginCode" data-country-select="1" style="background:#0b1628; color:#fff; border:none; padding:10px; font-weight:700;">
              <option value="+880" selected>BAN (+880)</option>
            </select>
            <input type="tel" id="mLoginPhone" required placeholder="017XXXXXXXX" style="border:none; padding:10px 12px; font-size:14px; outline:none;" />
          </div>
          <input type="password" id="mLoginPass" class="input" required placeholder="Password" style="margin-bottom:12px;" />
          <button type="submit" class="btn btn-outline" style="width:100%; padding:11px; font-size:14px;">Sign In</button>
        </form>
      </div>
    </div>
  `);

  populateAllCountrySelects(document.getElementById("modalBox"));

  const handleLogin = (code, rawPhone, pass) => {
    const check = validatePhoneByCountry(code, rawPhone);
    if (!check.valid) {
      showToast(check.message);
      return;
    }
    const fullPhone = buildFullPhone(code, check.clean);
    const existing = state.userProfilesMap[fullPhone];

    if (!existing) {
      showToast("Account not found. Please register first.");
      return;
    }
    if (existing.password && existing.password !== pass) {
      showToast("Incorrect password.");
      return;
    }

    state.session.loggedIn = true;
    state.session.name = existing.name || "Member";
    state.session.countryCode = code;
    state.session.phone = check.clean;
    state.session.fullPhone = fullPhone;

    loadProfileIntoState(fullPhone);
    syncCustomerDirectoryToFirebase();
    addHistory(`Login: ${state.session.name} (${fullPhone})`);
    saveLocal();
    renderTopAndDrawer();
    closeModal();
    switchToMainPage();
    showToast(`Welcome ${state.session.name}`);
  };

  const handleRegister = (code, rawPhone, pass, customerName) => {
    const cleanName = String(customerName || "").trim();
    if (!cleanName) {
      showToast("Please enter your full name.");
      return;
    }

    const check = validatePhoneByCountry(code, rawPhone);
    if (!check.valid) {
      showToast(check.message);
      return;
    }

    const fullPhone = buildFullPhone(code, check.clean);
    if (isPhoneAlreadyRegistered(fullPhone, check.clean)) {
      showToast("Already registered with this phone number.");
      return;
    }

    state.userProfilesMap[fullPhone] = createFreshProfile(
      fullPhone,
      pass,
      NEW_USER_STARTING_BALANCE,
      cleanName
    );

    state.session.loggedIn = true;
    state.session.name = cleanName;
    state.session.countryCode = code;
    state.session.phone = check.clean;
    state.session.fullPhone = fullPhone;

    loadProfileIntoState(fullPhone);
    syncCustomerDirectoryToFirebase();
    addHistory(`Register: ${cleanName} (${fullPhone})`);
    saveLocal();
    renderTopAndDrawer();
    closeModal();
    switchToMainPage();
    showToast(`Registered & welcome ${cleanName}`);
  };

  document.getElementById("mLoginForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleLogin(
      document.getElementById("mLoginCode").value,
      document.getElementById("mLoginPhone").value,
      document.getElementById("mLoginPass").value
    );
  });

  document.getElementById("mRegForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleRegister(
      document.getElementById("mRegCode").value,
      document.getElementById("mRegPhone").value,
      document.getElementById("mRegPass").value,
      document.getElementById("mRegName").value
    );
  });
}

function openAccountDetailsModal() {
  const bal = roundMoney(state.session.balance || 0);
  const profit = roundMoney(state.dailyProfit || 0);
  const outAmt = roundMoney(state.outOfFunds || 0);
  const creditAmt = roundMoney(state.testCredit ?? DEFAULT_TEST_CREDIT);

  openModal(`
    <div style="background:#0b1628; color:#fff; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
      <h3 style="font-size:18px; font-weight:700;">Account Details</h3>
      <button type="button" id="modalCloseX" style="background:none; color:#fff; border:none; font-size:22px; cursor:pointer;">&times;</button>
    </div>
    <div style="padding:22px;">
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:18px 24px; margin-bottom:22px;">
        <div>
          <div style="font-size:12px; color:#4b5563;">Available Balance</div>
          <div style="font-size:17px; font-weight:700;">৳ ${bal.toFixed(2)}</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Daily Profit</div>
          <div style="font-size:17px; font-weight:700;">৳ ${profit.toFixed(2)}</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Out of funds</div>
          <div style="font-size:17px; font-weight:700;">৳ ${outAmt.toFixed(2)}</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Current Order Progress</div>
          <div style="font-size:17px; font-weight:700;">${state.completedStep} / ${state.targetCount}</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Test Credit</div>
          <div style="font-size:17px; font-weight:700;">৳ ${creditAmt.toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
        </div>
      </div>
      <button type="button" class="btn btn-navy" id="accCloseBtn" style="width:100%; padding:13px; font-size:15px;">Close</button>
    </div>
  `);
  document.getElementById("accCloseBtn")?.addEventListener("click", closeModal);
}

function openOrderRecordModal() {
  const rows = state.orders.length
    ? state.orders
        .map(
          (o) => `
            <div style="border:1px solid #e5e7eb; border-radius:8px; padding:10px; margin-bottom:8px; background:#faf8f5;">
              <div style="font-weight:700; font-size:13px;">#${escapeHtml(o.step)} ${escapeHtml(o.itemName)}</div>
              <div style="font-size:12px; color:#4b5563;">Confirmed &bull; Commission: +৳${roundMoney(o.reward).toFixed(2)}</div>
            </div>
          `
        )
        .join("")
    : `<p style="font-size:13px; color:#6b7280;">No order records yet.</p>`;

  openModal(`
    <div style="background:#0b1628; color:#fff; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
      <h3 style="font-size:18px; font-weight:700;">Order Record</h3>
      <button type="button" id="modalCloseX" style="background:none; color:#fff; border:none; font-size:22px; cursor:pointer;">&times;</button>
    </div>
    <div style="padding:20px; max-height:360px; overflow-y:auto;">
      ${rows}
      <button type="button" class="btn btn-navy" id="recCloseBtn" style="width:100%; margin-top:10px;">Close</button>
    </div>
  `);
  document.getElementById("recCloseBtn")?.addEventListener("click", closeModal);
}

function openDrawerPopupPage(action) {
  if (action === "bind") {
    openModal(`
      <div style="background:#0b1628; color:#fff; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <h3 style="font-size:18px; font-weight:700;">Bind Payment Account</h3>
          <div style="font-size:11px; color:#e7cfa0;">bKash • Nagad • Rocket • Upay • Bank</div>
        </div>
        <button type="button" id="modalCloseX" style="background:none; color:#fff; border:none; font-size:22px; cursor:pointer;">&times;</button>
      </div>
      <div style="padding:20px;">
        <form id="popupBindForm">
          <label style="display:block; font-size:12.5px; font-weight:700; margin-bottom:6px;">Payment Method</label>
          <select id="popupBindMethod" class="input" style="margin-bottom:12px;">
            <option value="">Select Payment Method</option>
            <option value="bkash" ${state.session.bindMethod === "bkash" ? "selected" : ""}>bKash</option>
            <option value="nagad" ${state.session.bindMethod === "nagad" ? "selected" : ""}>Nagad</option>
            <option value="rocket" ${state.session.bindMethod === "rocket" ? "selected" : ""}>Rocket</option>
            <option value="upay" ${state.session.bindMethod === "upay" ? "selected" : ""}>Upay</option>
            <option value="bank" ${state.session.bindMethod === "bank" ? "selected" : ""}>Bank</option>
          </select>
          <label style="display:block; font-size:12.5px; font-weight:700; margin-bottom:6px;">Account / Wallet Number</label>
          <input type="text" id="popupBindAddress" class="input" value="${escapeHtml(state.session.bindAddress || "")}" placeholder="Enter wallet/account number" style="margin-bottom:14px;" />
          <button type="submit" class="btn btn-navy" style="width:100%; padding:12px;">Save Account</button>
        </form>
      </div>
    `);

    document.getElementById("popupBindForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const method = document.getElementById("popupBindMethod").value;
      const addr = document.getElementById("popupBindAddress").value.trim();
      if (!method) return showToast("Select a payment method first.");
      if (!addr) return showToast("Enter wallet or account number.");
      state.session.bindMethod = method;
      state.session.bindAddress = addr;
      addHistory(`Bound ${getPaymentMethodLabel(method)}: ${addr}`);
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();
      closeModal();
      showToast("Payment account saved.");
    });
    return;
  }

  if (action === "checkin") {
    openModal(`
      <div style="background:#0b1628; color:#fff; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
        <h3 style="font-size:18px; font-weight:700;">Daily Check-In</h3>
        <button type="button" id="modalCloseX" style="background:none; color:#fff; border:none; font-size:22px; cursor:pointer;">&times;</button>
      </div>
      <div style="padding:22px; text-align:center;">
        <div style="font-size:36px; margin-bottom:10px;">&#10024;</div>
        <div style="font-size:16px; font-weight:800; color:#0b1628; margin-bottom:6px;">Claim Your Daily Bonus</div>
        <p style="font-size:13px; color:#4b5563; margin-bottom:18px;">Add +৳10.00 directly to your Royal Sunstone wallet.</p>
        <button type="button" class="btn btn-gold" id="popupCheckInBtn" style="width:100%; padding:13px; font-size:14px;">Claim +৳10.00</button>
      </div>
    `);

    document.getElementById("popupCheckInBtn")?.addEventListener("click", () => {
      state.session.balance = roundMoney(Number(state.session.balance || 0) + 10);
      addHistory("Check In +৳10.00");
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();
      closeModal();
      showToast("Daily check-in claimed (+৳10.00)");
    });
    return;
  }

  if (action === "history") {
    const histHtml = state.history.length
      ? state.history
          .map(
            (h) =>
              `<div style="padding:8px 10px; border-bottom:1px solid #eceef2; font-size:13px; display:flex; justify-content:space-between; gap:10px;">
                <span>${escapeHtml(h.text)}</span>
                <span style="color:#6b7280; font-size:12px; white-space:nowrap;">${escapeHtml(h.time)}</span>
              </div>`
          )
          .join("")
      : `<p style="font-size:13px; color:#6b7280; text-align:center; padding:14px;">No activity history yet.</p>`;

    openModal(`
      <div style="background:#0b1628; color:#fff; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
        <h3 style="font-size:18px; font-weight:700;">Activity History</h3>
        <button type="button" id="modalCloseX" style="background:none; color:#fff; border:none; font-size:22px; cursor:pointer;">&times;</button>
      </div>
      <div style="padding:18px; max-height:360px; overflow-y:auto;">
        ${histHtml}
        <button type="button" class="btn btn-navy" id="popupHistClose" style="width:100%; margin-top:14px;">Close</button>
      </div>
    `);
    document.getElementById("popupHistClose")?.addEventListener("click", closeModal);
    return;
  }

  if (action === "password") {
    openModal(`
      <div style="background:#0b1628; color:#fff; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
        <h3 style="font-size:18px; font-weight:700;">Change Password</h3>
        <button type="button" id="modalCloseX" style="background:none; color:#fff; border:none; font-size:22px; cursor:pointer;">&times;</button>
      </div>
      <div style="padding:20px;">
        <form id="popupChangePassForm">
          <label style="display:block; font-size:12.5px; font-weight:700; margin-bottom:6px;">New Password</label>
          <input type="password" id="popupNewPassField" class="input" required minlength="6" placeholder="New password (6+ chars)" style="margin-bottom:14px;" />
          <button type="submit" class="btn btn-navy" style="width:100%; padding:12px;">Update Password</button>
        </form>
      </div>
    `);

    document.getElementById("popupChangePassForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const p = document.getElementById("popupNewPassField").value;
      if (state.session.fullPhone && state.userProfilesMap[state.session.fullPhone]) {
        state.userProfilesMap[state.session.fullPhone].password = p;
      }
      addHistory("Password changed");
      saveLocal();
      closeModal();
      showToast("Password updated.");
    });
  }
}

function handleLogoutAction() {
  saveLocal();
  resetGuestViewState();
  switchToMainPage();
  saveLocal();
  renderTopAndDrawer();
  showToast("Logged out.");
}

function bindEvents() {
  if (bindEvents._bound) return;
  bindEvents._bound = true;

  loadLocal();

  const drawer = document.getElementById("sideDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const openDrawer = () => {
    renderTopAndDrawer();
    drawer?.classList.add("open");
    backdrop?.classList.add("open");
  };
  const closeDrawer = () => {
    drawer?.classList.remove("open");
    backdrop?.classList.remove("open");
  };

  document.getElementById("menu3LineBtn")?.addEventListener("click", openDrawer);
  document.getElementById("snatchPageMenuBtn")?.addEventListener("click", openDrawer);
  document.getElementById("closeDrawerBtn")?.addEventListener("click", closeDrawer);
  backdrop?.addEventListener("click", closeDrawer);

  document.getElementById("backToStoreBtn")?.addEventListener("click", switchToMainPage);
  document.getElementById("brandHomeBtn")?.addEventListener("click", switchToMainPage);

  document.getElementById("heroShopNowBtn")?.addEventListener("click", () => {
    document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("heroScrollDownBtn")?.addEventListener("click", () => {
    document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll(".top-cat-nav [data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.dataset.cat || "All";
      renderMainSections();
      document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-filter-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.dataset.filterScroll || "All";
      renderMainSections();
      document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.getElementById("prevSlideBtn")?.addEventListener("click", () => {
    state.slideIndex = (state.slideIndex - 1 + EXCLUSIVE_SLIDES.length) % EXCLUSIVE_SLIDES.length;
    renderMainSections();
  });
  document.getElementById("nextSlideBtn")?.addEventListener("click", () => {
    state.slideIndex = (state.slideIndex + 1) % EXCLUSIVE_SLIDES.length;
    renderMainSections();
  });
  document.querySelectorAll(".carousel-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      state.slideIndex = Number(dot.dataset.slide || 0);
      renderMainSections();
    });
  });

  const requireLogin = (fn) => {
    if (!state.session.loggedIn) {
      openPhoneAuthModal();
      return;
    }
    fn();
  };

  document.getElementById("topAuthBtn")?.addEventListener("click", () => {
    if (state.session.loggedIn) {
      handleLogoutAction();
    } else {
      openPhoneAuthModal();
    }
  });

  document.getElementById("topSnatchBtn")?.addEventListener("click", () => requireLogin(() => switchToSnatchPage("queue")));
  document.getElementById("navSnatchOrdersBtn")?.addEventListener("click", () => requireLogin(() => switchToSnatchPage("queue")));
  document.getElementById("footerSnatchLink")?.addEventListener("click", () => requireLogin(() => switchToSnatchPage("queue")));

  document.getElementById("headerContactBtn")?.addEventListener("click", () => switchToSnatchPage("contact"));
  document.getElementById("navContactUsBtn")?.addEventListener("click", () => switchToSnatchPage("contact"));
  document.getElementById("footerContactLink")?.addEventListener("click", () => switchToSnatchPage("contact"));

  document.getElementById("drawerBuyInBtn")?.addEventListener("click", () => {
    closeDrawer();
    requireLogin(() => switchToSnatchPage("queue"));
  });
  document.getElementById("drawerPayOutTile")?.addEventListener("click", () => {
    closeDrawer();
    requireLogin(() => switchToSnatchPage("payout"));
  });
  document.getElementById("drawerContactTile")?.addEventListener("click", () => {
    closeDrawer();
    switchToSnatchPage("contact");
  });
  document.getElementById("drawerAccountTile")?.addEventListener("click", () => {
    closeDrawer();
    requireLogin(() => openAccountDetailsModal());
  });

  document.querySelectorAll(".menu-row-btn[data-popup-action]").forEach((row) => {
    row.addEventListener("click", () => {
      const action = row.dataset.popupAction;
      closeDrawer();
      requireLogin(() => openDrawerPopupPage(action));
    });
  });

  document.getElementById("drawerSignOutBtn")?.addEventListener("click", () => {
    closeDrawer();
    handleLogoutAction();
  });

  document.getElementById("newsletterForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("newsletterEmail").value.trim();
    if (!email) return;
    e.target.reset();
    showToast("Subscribed to Royal Sunstone updates.");
    push(ref(db, "newsletter"), { email, at: new Date().toISOString() }).catch(() => {});
  });

  document.getElementById("appModal")?.addEventListener("click", (e) => {
    if (e.target.id === "appModal") closeModal();
  });
}

export function renderAllViews() {
  bindEvents();
  renderTopAndDrawer();
  renderMainSections();
  if (state.pageMode === "snatch") renderSnatchDedicatedPage();
}

export function initChatListener() {}

export function initFirebaseSync() {
  try {
    onValue(ref(db, "registered_customers"), (snap) => {
      const map = {};
      if (snap.exists()) {
        Object.entries(snap.val()).forEach(([key, val]) => {
          if (!val) return;
          const pKey = normalizePhone(val.phone || key);
          if (pKey) {
            map[pKey] = {
              name: String(val.name || "").trim(),
              uid: String(val.uid || "UID:2410380").trim(),
              phone: pKey,
              fullPhone: val.fullPhone || `+${pKey}`,
              balance: roundMoney(val.balance || 0),
              completedStep: Number(val.completedStep || 0)
            };
          }
        });
      }
      state.remoteCustomersMap = map;
    });

    onValue(ref(db, "support_config"), (snap) => {
      if (!snap.exists()) return;
      const cfg = snap.val();
      state.supportConfig = {
        telegramUrl: cfg.telegramUrl || state.supportConfig.telegramUrl,
        whatsappNumber: cfg.whatsappNumber || state.supportConfig.whatsappNumber
      };
      saveLocal();
      if (state.pageMode === "snatch" && state.snatchSubMode === "contact") {
        renderSnatchDedicatedPage();
      }
    });

    onValue(ref(db, "products"), (snap) => {
      if (!snap.exists()) return;
      const raw = snap.val();
      const list = Array.isArray(raw)
        ? raw.filter(Boolean)
        : Object.entries(raw).map(([id, item]) => ({ id, ...item }));
      if (list.length > 0) {
        state.products = list;
        applyUserOrderAssignment();
        saveLocal();
        renderMainSections();
        if (state.pageMode === "snatch") renderSnatchDedicatedPage();
      }
    });

    onValue(ref(db, "user_order_assignments"), (snap) => {
      if (!snap.exists()) return;
      const raw = snap.val();
      const map = {};
      Object.entries(raw).forEach(([key, val]) => {
        if (!val) return;
        const cleanKey = normalizePhone(val.phone || key);
        if (cleanKey) {
          map[cleanKey] = {
            phone: cleanKey,
            orderCount: Math.max(1, Number(val.orderCount || DEFAULT_BATCH_COUNT)),
            totalProfit: roundMoney(val.totalProfit ?? DEFAULT_BATCH_PROFIT),
            requiredBalance: roundMoney(val.requiredBalance || 0),
            commissionRatios: Array.isArray(val.commissionRatios) ? val.commissionRatios : null,
            updatedAt: val.updatedAt || ""
          };
        }
      });
      state.assignedOrdersMap = map;
      applyUserOrderAssignment();
      saveLocal();
      renderTopAndDrawer();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();
    });

    onValue(ref(db, "user_balance_adjustments"), (snap) => {
      if (!snap.exists() || !state.session.loggedIn) return;
      const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
      if (!phoneKey) return;

      const fullPhone = state.session.fullPhone;
      const prof = state.userProfilesMap[fullPhone];
      const appliedIds = new Set(Array.isArray(prof?.appliedAdjustmentIds) ? prof.appliedAdjustmentIds : []);

      let changed = false;
      Object.entries(snap.val()).forEach(([adjId, adj]) => {
        if (!adj || appliedIds.has(adjId)) return;
        const targetPhone = normalizePhone(adj.phone);
        if (targetPhone !== phoneKey) return;

        const amt = roundMoney(adj.amount || 0);
        if (!(amt > 0)) return;

        appliedIds.add(adjId);
        if (adj.action === "deduct") {
          state.session.balance = Math.max(0, roundMoney(Number(state.session.balance || 0) - amt));
          addHistory(`Admin Deducted -৳${amt.toFixed(2)}`);
        } else {
          state.session.balance = roundMoney(Number(state.session.balance || 0) + amt);
          addHistory(`Deposit +৳${amt.toFixed(2)}`);
        }
        changed = true;
      });

      if (changed) {
        if (state.userProfilesMap[fullPhone]) {
          state.userProfilesMap[fullPhone].appliedAdjustmentIds = Array.from(appliedIds);
        }
        syncCustomerDirectoryToFirebase();
        saveLocal();
        renderTopAndDrawer();
        if (state.pageMode === "snatch") renderSnatchDedicatedPage();
      }
    });
  } catch (_) {}
}

const COUNTRY_CODES_LIST = [
  { code: "+880", label: "BAN (+880)" },
  { code: "+91", label: "IND (+91)" },
  { code: "+92", label: "PAK (+92)" },
  { code: "+966", label: "KSA (+966)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+974", label: "QAT (+974)" },
  { code: "+965", label: "KWT (+965)" },
  { code: "+968", label: "OMN (+968)" },
  { code: "+973", label: "BHR (+973)" },
  { code: "+60", label: "MYS (+60)" },
  { code: "+65", label: "SGP (+65)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+1", label: "USA/CAN (+1)" },
  { code: "+61", label: "AUS (+61)" },
  { code: "+39", label: "ITA (+39)" },
  { code: "+49", label: "DEU (+49)" },
  { code: "+33", label: "FRA (+33)" },
  { code: "+34", label: "ESP (+34)" },
  { code: "+81", label: "JPN (+81)" },
  { code: "+82", label: "KOR (+82)" },
  { code: "+90", label: "TUR (+90)" },
  { code: "+20", label: "EGY (+20)" },
  { code: "+27", label: "ZAF (+27)" },
  { code: "+62", label: "IDN (+62)" },
  { code: "+66", label: "THA (+66)" },
  { code: "+977", label: "NPL (+977)" },
  { code: "+94", label: "LKA (+94)" }
];

function populateAllCountrySelects(root = document) {
  const selects = root.querySelectorAll("select");
  selects.forEach((sel) => {
    const firstOpt = sel.options[0]?.textContent || "";
    const isPhoneCodeSelect =
      sel.dataset.countrySelect === "1" ||
      firstOpt.includes("+880") ||
      firstOpt.includes("BAN");

    if (!isPhoneCodeSelect || sel.dataset.populated === "1") return;

    const currentVal = sel.value || "+880";
    sel.innerHTML = COUNTRY_CODES_LIST.map(
      (c) => `<option value="${c.code}">${c.label}</option>`
    ).join("");
    sel.value = COUNTRY_CODES_LIST.some((c) => c.code === currentVal)
      ? currentVal
      : "+880";
    sel.dataset.populated = "1";
  });
}

const DAILY_SLIDESHOW_THEMES = [
  {
    dayName: "SUNDAY",
    slides: [
      {
        badge: "SUNDAY ROYAL OFFER",
        headline: "ROYAL SUNSTONE",
        subTop: "UP TO",
        bigText: "45% OFF*",
        bottomText: "HANDCRAFTED RINGS & NECKLACES",
        desc: "Exclusive Sunday sparkle across luminous sunstone pieces.",
        accent: "#f59e0b",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.78), rgba(107, 17, 27, 0.62))",
        bgImage: "./images/product-1.jpg"
      },
      {
        badge: "CURATED SHOWCASE",
        headline: "TIMELESS CRAFT",
        subTop: "LIMITED EDITION",
        bigText: "SUNSTONE",
        bottomText: "PRECISION CUT & RADIANT FINISH",
        desc: "Every piece is crafted to catch light from every angle.",
        accent: "#fbbf24",
        overlay: "linear-gradient(125deg, rgba(24, 16, 6, 0.8), rgba(180, 138, 59, 0.56))",
        bgImage: "./images/product-6.jpg"
      },
      {
        badge: "MEMBER PRIVILEGE",
        headline: "VIP REWARDS",
        subTop: "EARN EXTRA",
        bigText: "BONUS*",
        bottomText: "DAILY ORDER & COLLECTION PERKS",
        desc: "Unlock smooth order confirmations and curated daily privileges.",
        accent: "#38bdf8",
        overlay: "linear-gradient(125deg, rgba(15, 23, 42, 0.82), rgba(30, 58, 138, 0.58))",
        bgImage: "./images/product-14.jpg"
      }
    ]
  },
  {
    dayName: "MONDAY",
    slides: [
      {
        badge: "MONDAY FLASH DEAL",
        headline: "GOLDEN WEEK",
        subTop: "FLAT",
        bigText: "35% OFF*",
        bottomText: "FINE GOLD & SUNSTONE EDIT",
        desc: "Kick off Monday with bold brilliance and special savings.",
        accent: "#fbbf24",
        overlay: "linear-gradient(125deg, rgba(2