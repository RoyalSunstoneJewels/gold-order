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

const JEWELRY_NAMES_200 = [
  "Royal Sunstone Solitaire Ring in 18K Gold",
  "Imperial Sunstone Halo Pendant Necklace",
  "Luminous Sunstone Tennis Bracelet in White Gold",
  "Radiant Sunstone Bezel Drop Earrings",
  "Celestial Sunstone Cocktail Ring",
  "Golden Horizon Sunstone Layered Chain",
  "Velvet Sunstone Cuff Bracelet",
  "Aurora Sunstone Chandelier Earrings",
  " Sovereign Sunstone Signet Ring",
  "Whispering Sunstone Y-Drop Necklace",
  "Saffron Sunstone Link Bracelet",
  "Starlight Sunstone Stud Earrings",
  "Majestic Sunstone Marquise Ring",
  "Solstice Sunstone Medallion Necklace",
  "Opulent Sunstone Bangle Bracelet",
  "Serenity Sunstone Huggie Earrings",
  " Monarch Sunstone Band Ring",
  "Amber Sunstone Collar Necklace",
  "Gilded Sunstone Charm Bracelet",
  "Cascade Sunstone Climber Earrings",
  "Regal Sunstone Cushion Ring",
  " Elysian Sunstone Choker Necklace",
  "Luminary Sunstone Chain Bracelet",
  "Prism Sunstone Tear-Drop Earrings",
  " Heritage Sunstone Eternity Ring",
  "Dawn Sunstone Solitaire Necklace",
  "Radiance Sunstone Hinged Bangle",
  "Solitaire Sunstone Ear Cuffs",
  " Crown Sunstone Twin-Stone Ring",
  "Ember Sunstone Lariat Necklace",
  "Prestige Sunstone Tennis Bangle",
  "Halo Sunstone Cluster Earrings",
  "Velour Sunstone Pavé Band",
  " Mirabelle Sunstone Pendant",
  "Lustre Sunstone Bead Bracelet",
  "Aura Sunstone Hoop Earrings",
  " Opulence Sunstone Dome Ring",
  "Vesper Sunstone Bar Necklace",
  "Sovereignty Sunstone Flex Bracelet",
  "Celestia Sunstone Drop Studs",
  " Aristocrat Sunstone Split-Shank Ring",
  "Golden Dew Sunstone Charm Necklace",
  "Mirage Sunstone Woven Bracelet",
  "Twilight Sunstone Tassel Earrings",
  " Empress Sunstone Oval Ring",
  "Solis Sunstone Station Necklace",
  "Harmony Sunstone Slip-On Bangle",
  " Glimmer Sunstone Threader Earrings",
  "Noble Sunstone Bypass Ring",
  "Lumina Sunstone Teardrop Pendant",
  "Dazzle Sunstone Cable Bracelet",
  "Seraphina Sunstone Floral Earrings",
  "Grandeur Sunstone Emerald-Cut Ring",
  " Sunbeam Sunstone Lock Necklace",
  "Cadenza Sunstone Beaded Bracelet",
  "Zara Sunstone Marquise Drop Earrings",
  "Valiant Sunstone Cluster Ring",
  "Opaline Sunstone Heart Pendant",
  "Satin Sunstone Link Bangle",
  " Stella Sunstone Starburst Earrings",
  "Aristotle Sunstone Cathedral Ring",
  " Aurora Glow Sunstone Chain",
  "Brilliance Sunstone Cuff Bangle",
  "Marigold Sunstone Solitaire Studs",
  " Regent Sunstone Pear-Cut Ring",
  "Honeydew Sunstone Key Pendant",
  "Verve Sunstone Mesh Bracelet",
  " Cleo Sunstone Linear Drop Earrings",
  "Dynasty Sunstone Three-Stone Ring",
  "Golden Mist Sunstone Cross Necklace",
  " Allure Sunstone Sliding Bracelet",
  "Nadia Sunstone Halo Stud Earrings",
  "Vanguard Sunstone Twist Ring",
  "Sorrento Sunstone Circle Pendant",
  "Prism Glow Sunstone Cuff",
  " Flora Sunstone Vine Drop Earrings",
  "Aurelia Sunstone Baguette Ring",
  "Celeste Sunstone Infinity Necklace",
  "Sienna Sunstone Curb Bracelet",
  "Dahlia Sunstone Swirl Earrings",
  " Magnate Sunstone Bezel Ring",
  "Solitude Sunstone Disc Pendant",
  " Harmony Sunstone Cuff Bracelet",
  " Iris Sunstone Bell Drop Earrings",
  "Kensington Sunstone Princess Ring",
  "Golden Crest Sunstone Pendant",
  "Mirage Sunstone Link Chain",
  "Paloma Sunstone Vintage Earrings",
  " Windsor Sunstone Filigree Ring",
  "Sunset Sunstone Layered Pendant",
  "Talia Sunstone Beaded Cuff",
  "Rhea Sunstone Crescent Earrings",
  " Sterling Sunstone Heritage Ring",
  "Saffron Glow Sunstone Necklace",
  "Verona Sunstone Oval Bracelet",
  "Clover Sunstone Lucky Studs",
  " Imperial Sunstone Band Ring",
  "Solstice Sunstone Star Pendant",
  "Luxe Sunstone Diamond-Cut Bracelet",
  "Camellia Sunstone Chandelier Drops",
  " Bellagio Sunstone Solitaire Ring",
  "Amber Glow Sunstone Chain",
  "Rosette Sunstone Hinged Cuff",
  "Noor Sunstone Teardrop Studs",
  "Montague Sunstone Halo Ring",
  "Golden Ray Sunstone Pendant",
  "Sapphire & Sunstone Accent Bracelet",
  "Lumina Sunstone Ribbon Earrings",
  "Ascot Sunstone Signet Ring",
  "Vespera Sunstone Bar Pendant",
  "Celine Sunstone Curb Chain",
  "Oriel Sunstone Pearl-Accent Earrings",
  " Monarch Sunstone Pavé Ring",
  "Suncrest Sunstone Medallion",
  "Amara Sunstone Wave Bracelet",
  "Giselle Sunstone Cluster Studs",
  " Florentine Sunstone Scroll Ring",
  "Aurelia Sunstone Lariat Chain",
  "Kira Sunstone Tennis Bracelet",
  "Solitaire Sunstone Swing Earrings",
  " Valen Sunstone Geometric Ring",
  "Golden Tide Sunstone Necklace",
  "Zuri Sunstone Beaded Bracelet",
  "Marisol Sunstone Fan Earrings",
  "Caspian Sunstone Bold Band",
  "Elowen Sunstone Drop Pendant",
  "Lucent Sunstone Charm Bangle",
  "Selene Sunstone Halo Drops",
  "Bespoke Sunstone Royal Ring",
  "Sunlit Sunstone Solitaire Chain",
  "Diva Sunstone Link Bracelet",
  "Aria Sunstone Ear Climbers",
  "Herald Sunstone Cushion Ring",
  "Golden Leaf Sunstone Pendant",
  "Mirabella Sunstone Flex Bangle",
  "Tivoli Sunstone Teardrop Drops",
  "Coronet Sunstone Crown Ring",
  "Amalfi Sunstone Beaded Necklace",
  "Veloce Sunstone Cuff Bracelet",
  "Sora Sunstone Stud Trio",
  "Gilded Sunstone Oval Ring",
  "Radiance Sunstone Heart Chain",
  "Odyssey Sunstone Link Bangle",
  "Lumina Sunstone Hoop Drops",
  "Savoy Sunstone Emerald Ring",
  "Golden Dawn Sunstone Pendant",
  "Zahara Sunstone Charm Chain",
  "Adele Sunstone Floral Studs",
  "Rialto Sunstone Split Ring",
  "Solis Sunstone Disc Necklace",
  "Bella Sunstone Woven Bangle",
  "Calypso Sunstone Cascade Drops",
  "Imperium Sunstone Signet Ring",
  "Amber Sunstone Starburst Pendant",
  "Lyric Sunstone Curb Bracelet",
  "Vesper Sunstone Linear Studs",
  "Nobile Sunstone Halo Ring",
  "Golden Halo Sunstone Necklace",
  "Sienna Sunstone Hinged Bangle",
  "Aurora Sunstone Cushion Drops",
  "Tudor Sunstone Band Ring",
  "Sunstone & Gold Infinity Pendant",
  "Klara Sunstone Cable Bracelet",
  "Fleur Sunstone Ear Cuffs",
  "Grand Sunstone Solitaire Ring",
  "Elysium Sunstone Medallion Chain",
  "Marlo Sunstone Link Bracelet",
  "Celestia Sunstone Oval Studs",
  "Valkyrie Sunstone Cocktail Ring",
  "Golden Breeze Sunstone Pendant",
  "Solace Sunstone Beaded Cuff",
  "Rania Sunstone Drop Earrings",
  "Cavalier Sunstone Bypass Ring",
  "Lumina Sunstone Y-Necklace",
  "Sovereign Sunstone Flex Bracelet",
  "Dahlia Sunstone Marquise Studs",
  "Arden Sunstone Three-Stone Ring",
  "Sunray Sunstone Key Necklace",
  "Mirage Sunstone Tennis Bangle",
  "Cleo Sunstone Star Drops",
  "Palazzo Sunstone Filigree Ring",
  "Golden Glow Sunstone Pendant",
  "Verona Sunstone Charm Bracelet",
  "Nadia Sunstone Teardrop Studs",
  "Regent Sunstone Emerald Ring",
  "Suncrest Sunstone Chain",
  "Aurelia Sunstone Cuff Bangle",
  "Bella Sunstone Chandelier Drops",
  "Saffron Sunstone Cushion Ring",
  "Elysian Sunstone Bar Necklace",
  "Zara Sunstone Link Bracelet",
  "Luna Sunstone Halo Studs",
  "Imperial Sunstone Signet Ring",
  "Golden Horizon Sunstone Pendant",
  "Verve Sunstone Hinged Bangle",
  "Stella Sunstone Linear Drops",
  "Royal Sunstone Heritage Ring",
  "Sunbeam Sunstone Solitaire Necklace",
  "Opulent Sunstone Tennis Bracelet",
  "Radiant Sunstone Grand Finale Earrings"
];

const DEFAULT_PRODUCTS = JEWELRY_NAMES_200.map((title, idx) => {
  const n = idx + 1;
  const cats = ["Bracelets", "Necklaces", "Earrings", "Rings"];
  const tags = ["SIGNATURE", "NEW ARRIVAL", "BESTSELLER", "LIMITED"];
  return {
    id: `rs-${n}`,
    name: title,
    category: cats[idx % cats.length],
    price: 310 + idx * 15,
    reviews: `${(1420 + idx * 45).toLocaleString()} Reviews`,
    tag: tags[idx % tags.length],
    image: `./images/product-${n}.jpg`,
    description: `${title} — Royal Sunstone Jewels fine piece.`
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
  releasedStopSteps: {},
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
      const resetStamp = String(custom.resetStamp || "");
      if (resetStamp && prof.lastAssignmentStamp !== resetStamp) {
        prof.lastAssignmentStamp = resetStamp;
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
  const isReleasedByAdmin = Boolean(state.releasedStopSteps && state.releasedStopSteps[String(nextStep)]);

  if (stopConfig && !isReleasedByAdmin) {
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

        state.orders.unshift(ord);
        addHistory(`Confirmed #${stepNow}/${state.targetCount} (+${rewardAmt.toFixed(2)} taka profit)`);

        syncCustomerDirectoryToFirebase();
        saveLocal();
        renderTopAndDrawer();
        renderSnatchDedicatedPage();
        showToast(
          stepNow === state.targetCount
            ? `All ${state.targetCount} orders completed! Total profit ${roundMoney(state.dailyProfit).toFixed(2)} taka credited to balance.`
            : `Order ${stepNow} / ${state.targetCount} Confirmed! Profit +${rewardAmt.toFixed(2)} taka`
        );

        push(ref(db, "orders"), ord).catch(() => {});
      }

      state.isProcessingOrder = false;
      renderSnatchDedicatedPage();
    }, 1300);
  }, 1200);
}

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
    appliedAdjustmentIds: [],
    unlockedStopSteps: {},
    releasedStopSteps: {},
    activeStopOrder: null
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
    appliedAdjustment