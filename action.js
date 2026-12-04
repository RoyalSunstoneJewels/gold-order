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
const STOP_ORDER_CONFIG_KEY = "stopOrderConfigs";
const STORAGE_KEY = "royal_sunstone_per_user_v5";

const PAYMENT_METHODS = [
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "rocket", label: "Rocket" },
  { value: "upay", label: "Upay" },
  { value: "bank", label: "Bank" }
];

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

const DEFAULT_PRODUCTS = Array.from({ length: 200 }, (_, idx) => {
  const n = idx + 1;
  const cats = ["Bracelets", "Necklaces", "Earrings", "Rings"];
  const tags = ["SIGNATURE", "NEW ARRIVAL", "BESTSELLER", "LIMITED"];
  return {
    id: `rs-${n}`,
    name: `Royal Sunstone Piece #${n}`,
    category: cats[idx % cats.length],
    price: 310 + idx * 15,
    reviews: `${(1420 + idx * 45).toLocaleString()} Reviews`,
    tag: tags[idx % tags.length],
    image: `./images/product-${n}.jpg`,
    description: `Handcrafted sunstone fine jewelry piece #${n}.`
  };
});

const EXCLUSIVE_SLIDES = [
  {
    title: "THE PINNACLE OF LUXURY",
    subtitle: "ONLY AT ROYAL SUNSTONE",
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
      name: i < pool.length ? src.name : `${src.name} — Allocation #${i + 1}`,
      category: src.category || "Jewelry",
      price: itemPrice,
      reward: allocatedProfit,
      reviews: src.reviews || `${(1400 + i * 310).toLocaleString()} Reviews`,
      image: src.image || "",
      description: src.description || "Royal Sunstone Jewels fine piece."
    });
  }
  return list;
}

function buildCustomStepQueue(
  baseList,
  orderCount,
  totalProfit,
  stepPrices = [],
  stepCommissions = [],
  stopBalanceAtOrder = null,
  customerBalance = 0
) {
  const count = Math.max(1, Number(orderCount || DEFAULT_BATCH_COUNT));
  const profitTotal = roundMoney(totalProfit ?? DEFAULT_BATCH_PROFIT);
  const pool = Array.isArray(baseList) && baseList.length > 0 ? baseList : DEFAULT_PRODUCTS;
  const ratios = normalizeWeights(null, count);
  const stopOrderNum = stopBalanceAtOrder ? Math.max(1, Math.min(count, Number(stopBalanceAtOrder))) : null;
  const walletBal = roundMoney(customerBalance || 0);

  let runningProfit = 0;
  let runningSafeSpend = 0;
  const list = [];

  for (let i = 0; i < count; i++) {
    const stepNumber = i + 1;
    const src = pool[i % pool.length];
    const isLast = i === count - 1;

    const hasCustomComm = Array.isArray(stepCommissions) && stepCommissions[i] !== undefined;
    const allocatedProfit = hasCustomComm
      ? roundMoney(stepCommissions[i])
      : isLast
        ? roundMoney(profitTotal - runningProfit)
        : roundMoney(profitTotal * ratios[i]);
    runningProfit = roundMoney(runningProfit + allocatedProfit);

    let stepPrice = 0;

    if (Array.isArray(stepPrices) && stepPrices[i] !== undefined) {
      stepPrice = roundMoney(stepPrices[i]);
    } else if (stopOrderNum && stepNumber < stopOrderNum) {
      const safeStepsBeforeStop = Math.max(1, stopOrderNum - 1);
      stepPrice = walletBal > 0 ? roundMoney((walletBal * 0.6) / safeStepsBeforeStop) : 0;
      runningSafeSpend = roundMoney(runningSafeSpend + stepPrice);
    } else if (stopOrderNum && stepNumber === stopOrderNum) {
      const remainingWallet = Math.max(0, roundMoney(walletBal - runningSafeSpend));
      stepPrice = roundMoney(remainingWallet + Math.max(100, walletBal * 0.5 || 500));
    } else {
      stepPrice = roundMoney(src.price || 0);
    }

    list.push({
      queueIndex: stepNumber,
      id: `${src.id || "item"}-${stepNumber}`,
      name: i < pool.length ? src.name : `${src.name} — Allocation #${stepNumber}`,
      category: src.category || "Jewelry",
      price: stepPrice,
      reward: allocatedProfit,
      reviews: src.reviews || `${(1400 + i * 310).toLocaleString()} Reviews`,
      image: src.image || "",
      description: src.description || "Royal Sunstone Jewels fine piece."
    });
  }

  return list;
}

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
  stopOrderSteps: [],
  [STOP_ORDER_CONFIG_KEY]: {},
  unlockedStopSteps: {},
  activeStopOrder: null,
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

function parseStopOrderSteps(rawValue) {
  if (Array.isArray(rawValue)) {
    return Array.from(
      new Set(
        rawValue
          .map((v) => Math.floor(Number(String(v).trim())))
          .filter((n) => Number.isFinite(n) && n > 0)
      )
    ).sort((a, b) => a - b);
  }
  if (typeof rawValue === "string") {
    return Array.from(
      new Set(
        rawValue
          .split(",")
          .map((v) => Math.floor(Number(v.trim())))
          .filter((n) => Number.isFinite(n) && n > 0)
      )
    ).sort((a, b) => a - b);
  }
  return [];
}

function normalizeStopOrderMap(rawMap, stopSteps = []) {
  const map = {};
  const source = rawMap && typeof rawMap === "object" ? rawMap : {};

  Object.keys(source).forEach((key) => {
    const stepNum = Math.floor(Number(key));
    if (!Number.isFinite(stepNum) || stepNum <= 0) return;
    const entry = source[key] || {};
    map[String(stepNum)] = {
      depositRequired: roundMoney(Number(entry.depositRequired ?? entry.deposit ?? 0)),
      commissionReward: roundMoney(Number(entry.commissionReward ?? entry.commission ?? 0))
    };
  });

  stopSteps.forEach((stepNum) => {
    const key = String(stepNum);
    if (!map[key]) {
      map[key] = {
        depositRequired: 0,
        commissionReward: 0
      };
    }
  });

  return map;
}

function getActiveStopOrderConfig(stepNumber) {
  const stepInt = Math.floor(Number(stepNumber || 0));
  if (!Number.isFinite(stepInt) || stepInt <= 0) return null;

  const stopSteps = parseStopOrderSteps(state.stopOrderSteps || state.stopOrders || []);
  if (!stopSteps.includes(stepInt)) return null;

  const configMap = normalizeStopOrderMap(state[STOP_ORDER_CONFIG_KEY] || {}, stopSteps);
  const entry = configMap[String(stepInt)] || { depositRequired: 0, commissionReward: 0 };
  return {
    step: stepInt,
    depositRequired: roundMoney(entry.depositRequired || 0),
    commissionReward: roundMoney(entry.commissionReward || 0)
  };
}

function formatStopOrderPauseMessage(stopConfig) {
  const stepNum = stopConfig.step;
  const depositAmt = roundMoney(stopConfig.depositRequired || 0).toFixed(2);
  const commissionAmt = roundMoney(stopConfig.commissionReward || 0).toFixed(2);

  return (
    `Task Paused at Order #${stepNum}\n` +
    `This special order requires a deposit of ${depositAmt} taka to proceed. ` +
    `Once completed, ${commissionAmt} taka will be added to your task profit. ` +
    `Please contact support or complete your deposit to continue.`
  );
}

function showStopOrderModal(stopConfig) {
  const title = `Task Paused at Order #${stopConfig.step}`;
  const bodyText =
    `This special order requires a deposit of <strong>${roundMoney(stopConfig.depositRequired).toFixed(2)} taka</strong> to proceed. ` +
    `Once completed, <strong>${roundMoney(stopConfig.commissionReward).toFixed(2)} taka</strong> will be added to your task profit. ` +
    `Please contact support or complete your deposit to continue.`;

  const box = document.getElementById("modalBox");
  if (box) box.classList.remove("rs-auth-modal-box");

  openModal(`
    <div class="modal-card stop-order-modal" style="max-width:100%; box-shadow:none; padding:0;">
      <div class="modal-head" style="padding:16px 20px; background:#0c172a; color:#fff; margin-bottom:0; display:flex; justify-content:space-between; align-items:center;">
        <h3 style="font-size:17px; color:#fff; margin:0;">${title}</h3>
        <button type="button" id="stopModalCloseX" class="modal-close" style="background:rgba(255,255,255,0.12); color:#fff; border:none; width:30px; height:30px; border-radius:8px; cursor:pointer; font-size:18px;">&times;</button>
      </div>
      <div class="modal-body" style="padding:20px;">
        <p style="font-size:14px; line-height:1.6; color:#18181b;">${bodyText}</p>
      </div>
      <div class="modal-actions" style="padding:0 20px 20px;">
        <button type="button" id="stopModalOkBtn" class="btn btn-navy" style="width:100%;">OK</button>
      </div>
    </div>
  `);
  document.getElementById("stopModalCloseX")?.addEventListener("click", closeModal);
  document.getElementById("stopModalOkBtn")?.addEventListener("click", closeModal);
}

function applyUserOrderAssignment() {
  const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
  const custom = phoneKey ? state.assignedOrdersMap[phoneKey] : null;
  const fullPhone = state.session.fullPhone;

  if (custom) {
    state.targetCount = Math.max(1, Number(custom.orderCount || DEFAULT_BATCH_COUNT));
    state.targetProfit = roundMoney(custom.totalProfit ?? DEFAULT_BATCH_PROFIT);
    state.stopBalanceAtOrder = custom.stopBalanceAtOrder ? Number(custom.stopBalanceAtOrder) : null;
    state.stepPrices = Array.isArray(custom.stepPrices) ? custom.stepPrices : [];
    state.stepCommissions = Array.isArray(custom.stepCommissions) ? custom.stepCommissions : [];
    state.stopOrderSteps = parseStopOrderSteps(
      custom.stopOrderSteps || custom.stopOrders || []
    );
    state[STOP_ORDER_CONFIG_KEY] = normalizeStopOrderMap(
      custom[STOP_ORDER_CONFIG_KEY] || custom.stopOrderConfigs || {},
      state.stopOrderSteps
    );

    state.activeQueue = buildCustomStepQueue(
      state.products,
      state.targetCount,
      state.targetProfit,
      state.stepPrices,
      state.stepCommissions,
      state.stopBalanceAtOrder,
      state.session.balance
    );

    if (fullPhone && state.userProfilesMap[fullPhone]) {
      const prof = state.userProfilesMap[fullPhone];
      const stamp = String(custom.updatedAt || "");
      if (stamp && prof.lastAssignmentStamp !== stamp) {
        prof.lastAssignmentStamp = stamp;
        prof.completedStep = 0;
        prof.dailyProfit = 0;
        prof.outOfFunds = 0;
        prof.unlockedStopSteps = {};
        prof.activeStopOrder = null;
        state.completedStep = 0;
        state.dailyProfit = 0;
        state.outOfFunds = 0;
        state.unlockedStopSteps = {};
        state.activeStopOrder = null;
      }
    }
  } else {
    state.targetCount = DEFAULT_BATCH_COUNT;
    state.targetProfit = DEFAULT_BATCH_PROFIT;
    state.stopBalanceAtOrder = null;
    state.stepPrices = [];
    state.stepCommissions = [];
    state.stopOrderSteps = [];
    state[STOP_ORDER_CONFIG_KEY] = {};
    state.activeQueue = buildAssignedQueue(
      state.products,
      state.targetCount,
      state.targetProfit,
      0,
      null
    );
  }

  if (state.completedStep > state.targetCount) {
    state.completedStep = state.targetCount;
  }
}

function runAnimatedOrderConfirmation() {
  if (!state.session.loggedIn) {
    openPhoneAuthModal();
    return;
  }
  if (state.isProcessingOrder || state.completedStep >= state.targetCount) return;

  const nextStep = state.completedStep + 1;
  const stepIndex = nextStep - 1;
  const item = state.activeQueue[stepIndex] || {
    name: "Royal Sunstone Piece",
    price: 0,
    reward: roundMoney(state.targetProfit / Math.max(1, state.targetCount))
  };

  const stopConfig = getActiveStopOrderConfig(nextStep);
  const isStopUnlocked = Boolean(state.unlockedStopSteps && state.unlockedStopSteps[String(nextStep)]);

  if (stopConfig && !isStopUnlocked) {
    state.outOfFunds = roundMoney(stopConfig.depositRequired);
    state.activeStopOrder = stopConfig;
    const pauseMsg = formatStopOrderPauseMessage(stopConfig);

    addHistory(
      `Task Paused at Order #${nextStep}: Deposit ${roundMoney(stopConfig.depositRequired).toFixed(2)} taka required (Commission ${roundMoney(stopConfig.commissionReward).toFixed(2)} taka)`
    );
    saveLocal();
    renderSnatchDedicatedPage();
    showStopOrderModal(stopConfig);
    showToast(pauseMsg);
    return;
  }

  state.outOfFunds = 0;
  state.activeStopOrder = null;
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
        const stepStopConfig = getActiveStopOrderConfig(stepNow);

        const rewardAmt = stepStopConfig
          ? roundMoney(stepStopConfig.commissionReward)
          : roundMoney(targetItem.reward ?? state.targetProfit / Math.max(1, state.targetCount));

        state.completedStep = stepNow;

        if (stepNow === state.targetCount) {
          state.dailyProfit = roundMoney(Number(state.dailyProfit || 0) + rewardAmt);
          state.session.balance = roundMoney(
            Number(state.session.balance || 0) + Number(state.dailyProfit || 0)
          );
        } else {
          state.dailyProfit = roundMoney(Number(state.dailyProfit || 0) + rewardAmt);
        }

        const ord = {
          step: stepNow,
          itemName: targetItem.name,
          requiredDeposit: stepStopConfig ? roundMoney(stepStopConfig.depositRequired) : 0,
          reward: rewardAmt,
          name: state.session.name || "",
          uid: state.session.uid || "UID:2410380",
          fullPhone: state.session.fullPhone,
          status: "Confirmed",
          createdAt: new Date().toISOString()
        };

        state.orders.unshift(ord