import { db } from "./firebase-config.js";
import {
  ref,
  set,
  push,
  update,
  onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const DEFAULT_BATCH_COUNT = 25;
const DEFAULT_BATCH_PROFIT = 500;
const DEFAULT_TEST_CREDIT = 10000;
const NEW_USER_STARTING_BALANCE = 0;
const STOP_ORDER_CONFIG_KEY = "stopOrderConfigs";
const STORAGE_KEY = "royal_sunstone_per_user_v5";

const CHECKIN_UNLOCK_ORDER_TARGET = 41;
const DAILY_CHECKIN_REWARDS = [
  { day: 1, label: "Day 1", amount: 300 },
  { day: 2, label: "Day 2", amount: 700 },
  { day: 3, label: "Day 3", amount: 1500 },
  { day: 4, label: "Day 4", amount: 3400 },
  { day: 5, label: "Day 5", amount: 6000 },
  { day: 6, label: "Day 6", amount: 12000 },
  { day: 7, label: "Day 7", amount: 15000 }
];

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
  "Sovereign Sunstone Signet Ring",
  "Whispering Sunstone Y-Drop Necklace",
  "Saffron Sunstone Link Bracelet",
  "Starlight Sunstone Stud Earrings",
  "Majestic Sunstone Marquise Ring",
  "Solstice Sunstone Medallion Necklace",
  "Opulent Sunstone Bangle Bracelet",
  "Serenity Sunstone Huggie Earrings",
  "Monarch Sunstone Band Ring",
  "Amber Sunstone Collar Necklace",
  "Gilded Sunstone Charm Bracelet",
  "Cascade Sunstone Climber Earrings",
  "Regal Sunstone Cushion Ring",
  "Elysian Sunstone Choker Necklace",
  "Luminary Sunstone Chain Bracelet",
  "Prism Sunstone Tear-Drop Earrings",
  "Heritage Sunstone Eternity Ring",
  "Dawn Sunstone Solitaire Necklace",
  "Radiance Sunstone Hinged Bangle",
  "Solitaire Sunstone Ear Cuffs",
  "Crown Sunstone Twin-Stone Ring",
  "Ember Sunstone Lariat Necklace",
  "Prestige Sunstone Tennis Bangle",
  "Halo Sunstone Cluster Earrings",
  "Velour Sunstone Pavé Band",
  "Mirabelle Sunstone Pendant",
  "Lustre Sunstone Bead Bracelet",
  "Aura Sunstone Hoop Earrings",
  "Opulence Sunstone Dome Ring",
  "Vesper Sunstone Bar Necklace",
  "Sovereignty Sunstone Flex Bracelet",
  "Celestia Sunstone Drop Studs",
  "Aristocrat Sunstone Split-Shank Ring",
  "Golden Dew Sunstone Charm Necklace",
  "Mirage Sunstone Woven Bracelet",
  "Twilight Sunstone Tassel Earrings",
  "Empress Sunstone Oval Ring",
  "Solis Sunstone Station Necklace",
  "Harmony Sunstone Slip-On Bangle",
  "Glimmer Sunstone Threader Earrings",
  "Noble Sunstone Bypass Ring",
  "Lumina Sunstone Teardrop Pendant",
  "Dazzle Sunstone Cable Bracelet",
  "Seraphina Sunstone Floral Earrings",
  "Grandeur Sunstone Emerald-Cut Ring",
  "Sunbeam Sunstone Lock Necklace",
  "Cadenza Sunstone Beaded Bracelet",
  "Zara Sunstone Marquise Drop Earrings",
  "Valiant Sunstone Cluster Ring",
  "Opaline Sunstone Heart Pendant",
  "Satin Sunstone Link Bangle",
  "Stella Sunstone Starburst Earrings",
  "Aristotle Sunstone Cathedral Ring",
  "Aurora Glow Sunstone Chain",
  "Brilliance Sunstone Cuff Bangle",
  "Marigold Sunstone Solitaire Studs",
  "Regent Sunstone Pear-Cut Ring",
  "Honeydew Sunstone Key Pendant",
  "Verve Sunstone Mesh Bracelet",
  "Cleo Sunstone Linear Drop Earrings",
  "Dynasty Sunstone Three-Stone Ring",
  "Golden Mist Sunstone Cross Necklace",
  "Allure Sunstone Sliding Bracelet",
  "Nadia Sunstone Halo Stud Earrings",
  "Vanguard Sunstone Twist Ring",
  "Sorrento Sunstone Circle Pendant",
  "Prism Glow Sunstone Cuff",
  "Flora Sunstone Vine Drop Earrings",
  "Aurelia Sunstone Baguette Ring",
  "Celeste Sunstone Infinity Necklace",
  "Sienna Sunstone Curb Bracelet",
  "Dahlia Sunstone Swirl Earrings",
  "Magnate Sunstone Bezel Ring",
  "Solitude Sunstone Disc Pendant",
  "Harmony Sunstone Cuff Bracelet",
  "Iris Sunstone Bell Drop Earrings",
  "Kensington Sunstone Princess Ring",
  "Golden Crest Sunstone Pendant",
  "Mirage Sunstone Link Chain",
  "Paloma Sunstone Vintage Earrings",
  "Windsor Sunstone Filigree Ring",
  "Sunset Sunstone Layered Pendant",
  "Talia Sunstone Beaded Cuff",
  "Rhea Sunstone Crescent Earrings",
  "Sterling Sunstone Heritage Ring",
  "Saffron Glow Sunstone Necklace",
  "Verona Sunstone Oval Bracelet",
  "Clover Sunstone Lucky Studs",
  "Imperial Sunstone Band Ring",
  "Solstice Sunstone Star Pendant",
  "Luxe Sunstone Diamond-Cut Bracelet",
  "Camellia Sunstone Chandelier Drops",
  "Bellagio Sunstone Solitaire Ring",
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
  "Monarch Sunstone Pavé Ring",
  "Suncrest Sunstone Medallion",
  "Amara Sunstone Wave Bracelet",
  "Giselle Sunstone Cluster Studs",
  "Florentine Sunstone Scroll Ring",
  "Aurelia Sunstone Lariat Chain",
  "Kira Sunstone Tennis Bracelet",
  "Solitaire Sunstone Swing Earrings",
  "Valen Sunstone Geometric Ring",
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

function formatTaka(num) {
  return `৳ ${roundMoney(num).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function getConfiguredTelegramUrl() {
  const raw = String(state.supportConfig?.telegramUrl || "").trim();
  if (!raw) return "https://t.me/royalsunstone_support";
  if (/^https?:\/\//i.test(raw)) return raw;
  const cleanHandle = raw.replace(/^@+/, "").replace(/^t\.me\//i, "");
  return `https://t.me/${cleanHandle}`;
}

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getPreviousDateKey(date = new Date()) {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateKey(prev);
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

function createDefaultCheckInState() {
  return {
    unlockedAt41Orders: false,
    unlockedAtDate: "",
    lastWorkedDate: "",
    claimedDays: [],
    lastClaimedDate: ""
  };
}

function normalizeCheckInState(raw) {
  const base = createDefaultCheckInState();
  if (!raw || typeof raw !== "object") return base;
  return {
    unlockedAt41Orders: Boolean(raw.unlockedAt41Orders),
    unlockedAtDate: String(raw.unlockedAtDate || ""),
    lastWorkedDate: String(raw.lastWorkedDate || ""),
    claimedDays: Array.isArray(raw.claimedDays)
      ? Array.from(new Set(raw.claimedDays.map((d) => Number(d)).filter((d) => d >= 1 && d <= 7))).sort((a, b) => a - b)
      : [],
    lastClaimedDate: String(raw.lastClaimedDate || "")
  };
}

function syncCheckInProgressWithOrders() {
  const ci = normalizeCheckInState(state.checkInState);
  const todayKey = getLocalDateKey();

  if (Number(state.completedStep || 0) >= CHECKIN_UNLOCK_ORDER_TARGET) {
    if (!ci.unlockedAt41Orders) {
      ci.unlockedAt41Orders = true;
      ci.unlockedAtDate = todayKey;
    }
    ci.lastWorkedDate = todayKey;
  }

  state.checkInState = ci;
}

function getDailyCheckInSlotStatus(dayNum) {
  syncCheckInProgressWithOrders();
  const ci = normalizeCheckInState(state.checkInState);
  const todayKey = getLocalDateKey();
  const yesterdayKey = getPreviousDateKey();
  const ordersDone = Number(state.completedStep || 0);
  const isClaimed = ci.claimedDays.includes(dayNum);

  if (isClaimed) {
    return {
      status: "claimed",
      label: "Claimed",
      reason: "Already claimed"
    };
  }

  if (ordersDone < CHECKIN_UNLOCK_ORDER_TARGET || !ci.unlockedAt41Orders) {
    return {
      status: "locked",
      label: "Locked",
      reason: `Complete ${CHECKIN_UNLOCK_ORDER_TARGET} orders first (${ordersDone}/${CHECKIN_UNLOCK_ORDER_TARGET})`
    };
  }

  if (ci.lastClaimedDate === todayKey) {
    return {
      status: "locked",
      label: "Locked",
      reason: "Today's check-in already claimed. Come back tomorrow after working."
    };
  }

  const nextAvailableDay = ci.claimedDays.length + 1;
  if (dayNum !== nextAvailableDay) {
    return {
      status: "locked",
      label: "Locked",
      reason: `Complete Day ${nextAvailableDay} first`
    };
  }

  if (dayNum === 1) {
    const workedDay1 = ci.lastWorkedDate === todayKey || ci.unlockedAtDate === todayKey;
    if (!workedDay1) {
      return {
        status: "locked",
        label: "Locked",
        reason: "Work today (confirm orders) to unlock Day 1"
      };
    }
    return {
      status: "available",
      label: "Claim Now",
      reason: "Unlocked! Tap to claim bonus"
    };
  }

  const workedTodayOrYesterday =
    ci.lastWorkedDate === todayKey || ci.lastWorkedDate === yesterdayKey;

  if (!workedTodayOrYesterday) {
    return {
      status: "locked",
      label: "Locked",
      reason: "No work done recently. Confirm orders to unlock next day."
    };
  }

  if (ci.lastClaimedDate && ci.lastClaimedDate >= todayKey) {
    return {
      status: "locked",
      label: "Locked",
      reason: "Next day unlocks tomorrow"
    };
  }

  return {
    status: "available",
    label: "Claim Now",
    reason: "Unlocked for today! Tap to claim bonus"
  };
}

const state = {
  selectedCategory: "All",
  slideIndex: 0,
  pageMode: "main",
  snatchSubMode: "queue",
  snatchTab: "collection",
  isProcessingOrder: false,
  paymentPickerOpen: false,
  unreadAdminAlerts: 0,
  products: [...DEFAULT_PRODUCTS],
  assignedOrdersMap: {},
  remoteCustomersMap: {},
  stopOrderSteps: [],
  [STOP_ORDER_CONFIG_KEY]: {},
  unlockedStopSteps: {},
  releasedStopSteps: {},
  activeStopOrder: null,
  activeFlipBox: null,
  checkInState: createDefaultCheckInState(),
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
    const panelPrice = roundMoney(
      Number(entry.orderAmount ?? entry.price ?? entry.depositRequired ?? entry.deposit ?? 0)
    );
    const panelDeposit = roundMoney(
      Number(entry.depositRequired ?? entry.deposit ?? entry.orderAmount ?? entry.price ?? 0)
    );
    map[String(stepNum)] = {
      orderAmount: panelPrice,
      depositRequired: panelDeposit,
      commissionReward: roundMoney(Number(entry.commissionReward ?? entry.commission ?? 0))
    };
  });

  stopSteps.forEach((stepNum) => {
    const key = String(stepNum);
    if (!map[key]) {
      map[key] = {
        orderAmount: 0,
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
  const entry = configMap[String(stepInt)] || {
    orderAmount: 0,
    depositRequired: 0,
    commissionReward: 0
  };
  const orderAmount = roundMoney(entry.orderAmount || entry.depositRequired || 0);
  const depositRequired = roundMoney(entry.depositRequired || entry.orderAmount || 0);
  return {
    step: stepInt,
    orderAmount,
    depositRequired,
    commissionReward: roundMoney(entry.commissionReward || 0)
  };
}

function buildStopBreakdownSummary(options = {}) {
  const currentBalance = roundMoney(state.session.balance || 0);
  const panelPrice = roundMoney(
    options.orderAmount !== undefined ? options.orderAmount : (options.depositRequired || 0)
  );
  const commissionAmount = roundMoney(options.commissionReward || 0);

  const depositNeeded = roundMoney(Math.max(0, panelPrice - currentBalance));
  const totalBalanceAfter = roundMoney(currentBalance + depositNeeded + commissionAmount);

  return {
    orderAmount: panelPrice,
    commissionAmount,
    currentBalance,
    depositNeeded,
    totalBalanceAfter
  };
}

function showStopOrderModal(stopConfig, queueItem = null) {
  const summary = buildStopBreakdownSummary({
    orderAmount:
      stopConfig.orderAmount && stopConfig.orderAmount > 0
        ? stopConfig.orderAmount
        : stopConfig.depositRequired,
    depositRequired: stopConfig.depositRequired,
    commissionReward: stopConfig.commissionReward
  });

  const telegramLink = getConfiguredTelegramUrl();
  const box = document.getElementById("modalBox");
  if (box) box.classList.remove("rs-auth-modal-box");

  openModal(`
    <div style="background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 20px 45px rgba(15,23,42,0.22); color:#111827;">
      <div style="padding:18px 20px; background:#0c172a; color:#ffffff; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-size:11px; font-weight:800; letter-spacing:1.1px; text-transform:uppercase; color:#facc15;">Order #${stopConfig.step}</div>
          <h3 style="margin:2px 0 0; font-size:18px; font-weight:800; color:#ffffff;">অপর্যাপ্ত ব্যালেন্স</h3>
        </div>
        <button type="button" id="stopModalCloseX" style="background:rgba(255,255,255,0.14); color:#ffffff; border:none; width:32px; height:32px; border-radius:8px; cursor:pointer; font-size:18px;">&times;</button>
      </div>

      <div style="padding:20px 20px 14px; text-align:center;">
        <p style="margin:0 0 16px; font-size:13.5px; line-height:1.55; color:#6b7280; font-weight:600;">
          এই অর্ডার সম্পন্ন করা সম্ভব নয়<br/>
          আপনার বর্তমান অ্যাকাউন্ট ব্যালেন্স অপর্যাপ্ত।<br/>
          অনুগ্রহ করে ব্যালেন্স রিচার্জ করে অর্ডার সম্পন্ন করুন!
        </p>

        <div style="background:#f8fafc; border:1px solid #e5e7eb; border-radius:14px; padding:12px 14px; margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 2px; border-bottom:1px dashed #e5e7eb; font-size:14px;">
            <span style="color:#4b5563; font-weight:700;">অর্ডারের পরিমাণ:</span>
            <span style="color:#1d4ed8; font-weight:800;">${formatTaka(summary.orderAmount)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 2px; border-bottom:1px dashed #e5e7eb; font-size:14px;">
            <span style="color:#4b5563; font-weight:700;">অর্ডারের কমিশন:</span>
            <span style="color:#1d4ed8; font-weight:800;">${formatTaka(summary.commissionAmount)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 2px; border-bottom:1px dashed #e5e7eb; font-size:14px;">
            <span style="color:#4b5563; font-weight:700;">বর্তমান ব্যালেন্স:</span>
            <span style="color:${summary.currentBalance < 0 ? "#dc2626" : "#1d4ed8"}; font-weight:800;">${formatTaka(summary.currentBalance)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 2px; border-bottom:1px dashed #e5e7eb; font-size:14px;">
            <span style="color:#4b5563; font-weight:700;">মোট জমা করাতে হবে:</span>
            <span style="color:#1d4ed8; font-weight:800;">${formatTaka(summary.depositNeeded)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 2px 2px; font-size:14.5px;">
            <span style="color:#111827; font-weight:800;">মোট ব্যালেন্স হবে:</span>
            <span style="color:#1d4ed8; font-weight:900;">${formatTaka(summary.totalBalanceAfter)}</span>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <button
            type="button"
            id="stopModalCancelBtn"
            style="background:#f1f5f9; color:#64748b; border:none; border-radius:999px; padding:13px 14px; font-size:15px; font-weight:800; cursor:pointer;"
          >
            বাতিল
          </button>
          <a
            href="${escapeHtml(telegramLink)}"
            target="_blank"
            rel="noopener noreferrer"
            id="stopModalDepositBtn"
            style="display:flex; align-items:center; justify-content:center; text-decoration:none; background:linear-gradient(90deg,#6366f1 0%,#8b5cf6 52%,#f59e0b 100%); color:#ffffff; border-radius:999px; padding:13px 14px; font-size:15px; font-weight:800; box-shadow:0 8px 20px rgba(99,102,241,0.28);"
          >
            ডিপোজিট
          </a>
        </div>
      </div>
    </div>
  `);

  document.getElementById("stopModalCloseX")?.addEventListener("click", closeModal);
  document.getElementById("stopModalCancelBtn")?.addEventListener("click", closeModal);
}

function showInsufficientBalanceModal(nextStep, item, requiredAmount) {
  const panelPrice = roundMoney(
    state.requiredBalancePerOrder > 0 ? state.requiredBalancePerOrder : requiredAmount
  );
  const summary = buildStopBreakdownSummary({
    orderAmount: panelPrice,
    depositRequired: Math.max(0, roundMoney(panelPrice - roundMoney(state.session.balance || 0))),
    commissionReward: roundMoney(item?.reward || 0)
  });

  const telegramLink = getConfiguredTelegramUrl();
  const box = document.getElementById("modalBox");
  if (box) box.classList.remove("rs-auth-modal-box");

  openModal(`
    <div style="background:#ffffff; border-radius:20px; overflow:hidden; box-shadow:0 20px 45px rgba(15,23,42,0.22); color:#111827;">
      <div style="padding:18px 20px; background:#0c172a; color:#ffffff; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-size:11px; font-weight:800; letter-spacing:1.1px; text-transform:uppercase; color:#facc15;">Order #${nextStep}</div>
          <h3 style="margin:2px 0 0; font-size:18px; font-weight:800; color:#ffffff;">অপর্যাপ্ত ব্যালেন্স</h3>
        </div>
        <button type="button" id="insufCloseX" style="background:rgba(255,255,255,0.14); color:#ffffff; border:none; width:32px; height:32px; border-radius:8px; cursor:pointer; font-size:18px;">&times;</button>
      </div>

      <div style="padding:20px 20px 14px; text-align:center;">
        <p style="margin:0 0 16px; font-size:13.5px; line-height:1.55; color:#6b7280; font-weight:600;">
          এই অর্ডার সম্পন্ন করা সম্ভব নয়<br/>
          আপনার বর্তমান অ্যাকাউন্ট ব্যালেন্স অপর্যাপ্ত।<br/>
          অনুগ্রহ করে ব্যালেন্স রিচার্জ করে অর্ডার সম্পন্ন করুন!
        </p>

        <div style="background:#f8fafc; border:1px solid #e5e7eb; border-radius:14px; padding:12px 14px; margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 2px; border-bottom:1px dashed #e5e7eb; font-size:14px;">
            <span style="color:#4b5563; font-weight:700;">অর্ডারের পরিমাণ:</span>
            <span style="color:#1d4ed8; font-weight:800;">${formatTaka(summary.orderAmount)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 2px; border-bottom:1px dashed #e5e7eb; font-size:14px;">
            <span style="color:#4b5563; font-weight:700;">অর্ডারের কমিশন:</span>
            <span style="color:#1d4ed8; font-weight:800;">${formatTaka(summary.commissionAmount)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 2px; border-bottom:1px dashed #e5e7eb; font-size:14px;">
            <span style="color:#4b5563; font-weight:700;">বর্তমান ব্যালেন্স:</span>
            <span style="color:${summary.currentBalance < 0 ? "#dc2626" : "#1d4ed8"}; font-weight:800;">${formatTaka(summary.currentBalance)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 2px; border-bottom:1px dashed #e5e7eb; font-size:14px;">
            <span style="color:#4b5563; font-weight:700;">মোট জমা করাতে হবে:</span>
            <span style="color:#1d4ed8; font-weight:800;">${formatTaka(summary.depositNeeded)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 2px 2px; font-size:14.5px;">
            <span style="color:#111827; font-weight:800;">মোট ব্যালেন্স হবে:</span>
            <span style="color:#1d4ed8; font-weight:900;">${formatTaka(summary.totalBalanceAfter)}</span>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <button
            type="button"
            id="insufCancelBtn"
            style="background:#f1f5f9; color:#64748b; border:none; border-radius:999px; padding:13px 14px; font-size:15px; font-weight:800; cursor:pointer;"
          >
            বাতিল
          </button>
          <a
            href="${escapeHtml(telegramLink)}"
            target="_blank"
            rel="noopener noreferrer"
            style="display:flex; align-items:center; justify-content:center; text-decoration:none; background:linear-gradient(90deg,#6366f1 0%,#8b5cf6 52%,#f59e0b 100%); color:#ffffff; border-radius:999px; padding:13px 14px; font-size:15px; font-weight:800; box-shadow:0 8px 20px rgba(99,102,241,0.28);"
          >
            ডিপোজিট
          </a>
        </div>
      </div>
    </div>
  `);

  document.getElementById("insufCloseX")?.addEventListener("click", closeModal);
  document.getElementById("insufCancelBtn")?.addEventListener("click", closeModal);
}

function injectGoldenFlipBoxStyles() {
  if (document.getElementById("rs-golden-flip-style")) return;
  const style = document.createElement("style");
  style.id = "rs-golden-flip-style";
  style.textContent = `
    #rsGoldenFlipOverlay {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: rgba(8, 10, 16, 0.88);
      backdrop-filter: blur(4px);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px 16px;
      color: #ffffff;
      animation: rsFlipFadeIn 0.28s ease-out;
    }
    @keyframes rsFlipFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .rs-flip-close-x {
      position: absolute;
      top: 18px;
      right: 18px;
      width: 36px;
      height: 36px;
      border: none;
      background: transparent;
      color: rgba(255, 255, 255, 0.65);
      font-size: 28px;
      line-height: 1;
      cursor: pointer;
    }
    .rs-flip-title {
      font-size: clamp(30px, 7.5vw, 42px);
      font-weight: 900;
      color: #ffffff;
      text-align: center;
      letter-spacing: 0.3px;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.6);
      margin-bottom: 6px;
    }
    .rs-flip-subtitle {
      font-size: 17px;
      font-weight: 500;
      color: #f3f4f6;
      text-align: center;
      margin-bottom: 34px;
    }
    .rs-flip-chests-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      width: 100%;
      max-width: 430px;
      align-items: center;
      justify-items: center;
      margin-bottom: 28px;
    }
    .rs-chest-card {
      position: relative;
      width: 100%;
      max-width: 130px;
      height: 124px;
      background: transparent;
      border: none;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 0;
      transition: transform 0.22s ease;
    }
    .rs-chest-card:not(.opened):hover {
      transform: translateY(-6px) scale(1.05);
    }
    .rs-chest-card.shaking {
      animation: rsChestShake 0.52s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
    }
    @keyframes rsChestShake {
      0%, 100% { transform: scale(1) rotate(0deg); }
      20% { transform: scale(1.08) rotate(-7deg); }
      40% { transform: scale(1.12) rotate(7deg); }
      60% { transform: scale(1.1) rotate(-5deg); }
      80% { transform: scale(1.06) rotate(5deg); }
    }
    .rs-chest-glow {
      position: absolute;
      inset: 6px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(250, 204, 21, 0.72) 0%, rgba(245, 158, 11, 0.15) 58%, transparent 75%);
      opacity: 0;
      transform: scale(0.6);
      transition: opacity 0.35s ease, transform 0.45s ease;
      pointer-events: none;
    }
    .rs-chest-card.opened .rs-chest-glow {
      opacity: 1;
      transform: scale(1.22);
    }
    .rs-chest-card.winner .rs-chest-glow {
      background: radial-gradient(circle, rgba(253, 224, 71, 0.92) 0%, rgba(245, 158, 11, 0.32) 60%, transparent 78%);
      transform: scale(1.36);
    }
    .rs-chest-svg {
      width: 112px;
      height: 98px;
      overflow: visible;
      filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.65));
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .rs-chest-card.winner .rs-chest-svg {
      transform: scale(1.08);
    }
    .rs-chest-lid {
      transform-origin: 60px 44px;
      transition: transform 0.48s cubic-bezier(0.2, 1.35, 0.4, 1);
    }
    .rs-chest-card.opened .rs-chest-lid {
      transform: translateY(-13px) rotateX(38deg) scaleY(0.76);
    }
    .rs-chest-coins {
      opacity: 0;
      transform: translateY(8px) scale(0.8);
      transition: opacity 0.32s ease 0.12s, transform 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0.12s;
    }
    .rs-chest-card.opened .rs-chest-coins {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    .rs-chest-amount-tag {
      position: absolute;
      top: 38%;
      left: 50%;
      transform: translate(-50%, -50%) scale(0.4);
      opacity: 0;
      font-size: 23px;
      font-weight: 900;
      color: #ffffff;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.95), 0 0 14px rgba(250, 204, 21, 0.8);
      pointer-events: none;
      white-space: nowrap;
      transition: opacity 0.28s ease 0.16s, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1) 0.16s;
    }
    .rs-chest-card.winner .rs-chest-amount-tag {
      color: #facc15;
      font-size: 26px;
    }
    .rs-chest-card.opened .rs-chest-amount-tag {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }
    .rs-chest-win-badge {
      position: absolute;
      bottom: 2px;
      left: 50%;
      transform: translateX(-50%) scale(0.5);
      opacity: 0;
      font-size: 13px;
      font-weight: 900;
      letter-spacing: 0.8px;
      color: #facc15;
      text-shadow: 0 2px 6px rgba(0, 0, 0, 0.95);
      pointer-events: none;
      transition: opacity 0.28s ease 0.2s, transform 0.35s ease 0.2s;
    }
    .rs-chest-card.winner .rs-chest-win-badge {
      opacity: 1;
      transform: translateX(-50%) scale(1);
    }
    .rs-flip-footer-hint {
      font-size: 15px;
      font-weight: 600;
      color: #f3f4f6;
      text-align: center;
      margin-top: 4px;
    }
    .rs-flip-result-card {
      width: 100%;
      max-width: 390px;
      background: #000000;
      border-radius: 16px;
      padding: 26px 20px 24px;
      text-align: center;
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.65);
      margin-bottom: 18px;
      animation: rsResultPop 0.32s cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes rsResultPop {
      from { opacity: 0; transform: translateY(14px) scale(0.94); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .rs-flip-prize-label {
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 10px;
    }
    .rs-flip-prize-value {
      font-size: 40px;
      font-weight: 900;
      color: #facc15;
      line-height: 1.1;
    }
    .rs-flip-continue-btn {
      width: 100%;
      max-width: 390px;
      background: linear-gradient(180deg, #fbbf24 0%, #f59e0b 100%);
      color: #ffffff;
      border: none;
      border-radius: 14px;
      padding: 15px 20px;
      font-size: 18px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 8px 22px rgba(245, 158, 11, 0.35);
    }
  `;
  document.head.appendChild(style);
}

function renderTreasureChestSvg(idx) {
  return `
    <svg class="rs-chest-svg" viewBox="0 0 120 105" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="woodBody_${idx}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6e2c44"/>
          <stop offset="100%" stop-color="#3b1524"/>
        </linearGradient>
        <linearGradient id="woodLid_${idx}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8b3a57"/>
          <stop offset="100%" stop-color="#4e1c30"/>
        </linearGradient>
        <linearGradient id="ironTrim_${idx}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#b4bcc8"/>
          <stop offset="50%" stop-color="#6b7280"/>
          <stop offset="100%" stop-color="#374151"/>
        </linearGradient>
        <linearGradient id="goldCoin_${idx}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="55%" stop-color="#facc15"/>
          <stop offset="100%" stop-color="#ca8a04"/>
        </linearGradient>
      </defs>

      <!-- Inside dark cavity -->
      <rect x="20" y="42" width="80" height="22" rx="4" fill="#180a10"/>

      <!-- Coins inside & overflowing on open -->
      <g class="rs-chest-coins">
        <ellipse cx="60" cy="48" rx="34" ry="11" fill="url(#goldCoin_${idx})"/>
        <circle cx="34" cy="48" r="5" fill="url(#goldCoin_${idx})" stroke="#a16207" stroke-width="1"/>
        <circle cx="46" cy="45" r="5.5" fill="url(#goldCoin_${idx})" stroke="#a16207" stroke-width="1"/>
        <circle cx="60" cy="44" r="6" fill="url(#goldCoin_${idx})" stroke="#a16207" stroke-width="1"/>
        <circle cx="74" cy="45" r="5.5" fill="url(#goldCoin_${idx})" stroke="#a16207" stroke-width="1"/>
        <circle cx="85" cy="48" r="5" fill="url(#goldCoin_${idx})" stroke="#a16207" stroke-width="1"/>

        <!-- Bottom overflowing gold pile -->
        <ellipse cx="60" cy="87" rx="42" ry="8" fill="#ca8a04"/>
        <circle cx="24" cy="85" r="5" fill="url(#goldCoin_${idx})" stroke="#854d0e" stroke-width="1"/>
        <circle cx="35" cy="87" r="5.5" fill="url(#goldCoin_${idx})" stroke="#854d0e" stroke-width="1"/>
        <circle cx="48" cy="88" r="6" fill="url(#goldCoin_${idx})" stroke="#854d0e" stroke-width="1"/>
        <circle cx="61" cy="88" r="6" fill="url(#goldCoin_${idx})" stroke="#854d0e" stroke-width="1"/>
        <circle cx="74" cy="87" r="5.5" fill="url(#goldCoin_${idx})" stroke="#854d0e" stroke-width="1"/>
        <circle cx="87" cy="86" r="5" fill="url(#goldCoin_${idx})" stroke="#854d0e" stroke-width="1"/>
        <circle cx="96" cy="84" r="4.5" fill="url(#goldCoin_${idx})" stroke="#854d0e" stroke-width="1"/>
      </g>

      <!-- Chest Base -->
      <rect x="18" y="46" width="84" height="40" rx="6" fill="url(#woodBody_${idx})" stroke="url(#ironTrim_${idx})" stroke-width="4"/>
      <line x1="18" y1="60" x2="102" y2="60" stroke="#280d17" stroke-width="2"/>
      <line x1="18" y1="73" x2="102" y2="73" stroke="#280d17" stroke-width="2"/>
      <!-- Vertical metal straps -->
      <rect x="33" y="46" width="6" height="40" fill="url(#ironTrim_${idx})"/>
      <rect x="81" y="46" width="6" height="40" fill="url(#ironTrim_${idx})"/>

      <!-- Chest Lid -->
      <g class="rs-chest-lid">
        <path d="M16 46 C16 24, 104 24, 104 46 Z" fill="url(#woodLid_${idx})" stroke="url(#ironTrim_${idx})" stroke-width="4"/>
        <rect x="33" y="29" width="6" height="17" fill="url(#ironTrim_${idx})"/>
        <rect x="81" y="29" width="6" height="17" fill="url(#ironTrim_${idx})"/>
        <rect x="15" y="42" width="90" height="6" rx="2" fill="url(#ironTrim_${idx})"/>
        <!-- Center Skull/Lock Emblem -->
        <rect x="52" y="39" width="16" height="16" rx="4" fill="#d1d5db" stroke="#374151" stroke-width="2"/>
        <circle cx="57" cy="46" r="1.7" fill="#1f2937"/>
        <circle cx="63" cy="46" r="1.7" fill="#1f2937"/>
        <rect x="58" y="50" width="4" height="2.5" rx="1" fill="#1f2937"/>
      </g>
    </svg>
  `;
}

function formatFlipAmount(val) {
  const num = roundMoney(val);
  return Number.isInteger(num) ? `৳${num}` : `৳${num.toFixed(2)}`;
}

function openGoldenFlipBoxPopup(flipConfig) {
  if (!flipConfig || !flipConfig.active) return;
  const triggerId = String(flipConfig.triggerId || flipConfig.updatedAt || "");
  if (!triggerId) return;

  const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
  const seenKey = `rs_claimed_flip_${phoneKey}_${triggerId}`;
  if (localStorage.getItem(seenKey) === "1") return;
  if (document.getElementById("rsGoldenFlipOverlay")) return;

  injectGoldenFlipBoxStyles();

  const b1 = roundMoney(
    Array.isArray(flipConfig.boxAmounts) && flipConfig.boxAmounts[0] !== undefined
      ? flipConfig.boxAmounts[0]
      : (flipConfig.box1Amount ?? 25)
  );
  const b2 = roundMoney(
    Array.isArray(flipConfig.boxAmounts) && flipConfig.boxAmounts[1] !== undefined
      ? flipConfig.boxAmounts[1]
      : (flipConfig.box2Amount ?? flipConfig.prizeAmount ?? 20)
  );
  const b3 = roundMoney(
    Array.isArray(flipConfig.boxAmounts) && flipConfig.boxAmounts[2] !== undefined
      ? flipConfig.boxAmounts[2]
      : (flipConfig.box3Amount ?? 13)
  );
  const boxValues = [b1, b2, b3];

  const overlay = document.createElement("div");
  overlay.id = "rsGoldenFlipOverlay";
  overlay.innerHTML = `
    <button type="button" class="rs-flip-close-x" id="rsFlipCloseX" aria-label="Close">&times;</button>
    <div class="rs-flip-title">Golden Flip Box!</div>
    <div class="rs-flip-subtitle" id="rsFlipSubtitle">Choose Your Golden Flip Box</div>

    <div class="rs-flip-chests-row" id="rsFlipChestsRow">
      ${[0, 1, 2]
        .map(
          (i) => `
            <button type="button" class="rs-chest-card" data-chest-idx="${i}">
              <div class="rs-chest-glow"></div>
              ${renderTreasureChestSvg(i)}
              <div class="rs-chest-amount-tag" id="rsChestAmt_${i}"></div>
              <div class="rs-chest-win-badge">WIN!</div>
            </button>
          `
        )
        .join("")}
    </div>

    <div id="rsFlipBottomArea" style="width:100%; display:flex; flex-direction:column; align-items:center;">
      <div class="rs-flip-footer-hint">Pick a box to reveal your reward!</div>
    </div>
  `;

  document.body.appendChild(overlay);

  let chosen = false;

  const closeOverlay = () => {
    overlay.remove();
  };

  document.getElementById("rsFlipCloseX")?.addEventListener("click", closeOverlay);

  overlay.querySelectorAll("[data-chest-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (chosen) return;
      chosen = true;

      const pickedIdx = Number(btn.dataset.chestIdx);
      const wonAmount = roundMoney(boxValues[pickedIdx] ?? 0);

      localStorage.setItem(seenKey, "1");

      btn.classList.add("shaking");

      setTimeout(() => {
        btn.classList.remove("shaking");

        [0, 1, 2].forEach((idx) => {
          const cardEl = overlay.querySelector(`[data-chest-idx="${idx}"]`);
          const amtEl = document.getElementById(`rsChestAmt_${idx}`);
          if (amtEl) amtEl.textContent = formatFlipAmount(boxValues[idx]);
          if (cardEl) {
            cardEl.classList.add("opened");
            if (idx === pickedIdx) {
              cardEl.classList.add("winner");
            }
          }
        });

        const subEl = document.getElementById("rsFlipSubtitle");
        if (subEl) subEl.textContent = "Congratulations!";

        const bottomEl = document.getElementById("rsFlipBottomArea");
        if (bottomEl) {
          bottomEl.innerHTML = `
            <div class="rs-flip-result-card">
              <div class="rs-flip-prize-label">Your Prize</div>
              <div class="rs-flip-prize-value">${formatFlipAmount(wonAmount)}</div>
            </div>
            <button type="button" class="rs-flip-continue-btn" id="rsFlipContinueBtn">Continue</button>
          `;
          document.getElementById("rsFlipContinueBtn")?.addEventListener("click", closeOverlay);
        }

        if (wonAmount > 0) {
          state.session.balance = roundMoney(Number(state.session.balance || 0) + wonAmount);
          addHistory(`Golden Flip Box Reward: +${wonAmount.toFixed(2)} taka`);
          syncCustomerDirectoryToFirebase();
          saveLocal();
          renderTopAndDrawer();
          if (state.pageMode === "snatch") renderSnatchDedicatedPage();
          showToast(`Congratulations! ${formatFlipAmount(wonAmount)} added to your balance!`);
        }

        if (phoneKey) {
          update(ref(db, `golden_flip_boxes/${phoneKey}`), {
            active: false,
            claimedAmount: wonAmount,
            claimedBoxIndex: pickedIdx + 1,
            claimedAt: new Date().toISOString()
          }).catch(() => {});
        }
      }, 460);
    });
  });
}

function checkAndTriggerGoldenFlipBox(justCompletedStep = null) {
  if (!state.session.loggedIn) return;
  const flip = state.activeFlipBox;
  if (!flip || !flip.active) return;

  const targetStep = flip.triggerAtOrder ? Number(flip.triggerAtOrder) : null;
  if (targetStep && targetStep > 0) {
    if (Number(justCompletedStep) === targetStep || Number(state.completedStep) === targetStep) {
      openGoldenFlipBoxPopup(flip);
    }
  } else {
    openGoldenFlipBoxPopup(flip);
  }
}

function applyUserOrderAssignment() {
  const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
  const custom = phoneKey ? state.assignedOrdersMap[phoneKey] : null;
  const fullPhone = state.session.fullPhone;

  if (custom) {
    state.targetCount = Math.max(1, Number(custom.orderCount || DEFAULT_BATCH_COUNT));
    state.targetProfit = roundMoney(custom.totalProfit ?? DEFAULT_BATCH_PROFIT);
    state.requiredBalancePerOrder = roundMoney(custom.requiredBalance || 0);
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
    state.requiredBalancePerOrder = 0;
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
    const breakdown = buildStopBreakdownSummary({
      orderAmount:
        stopConfig.orderAmount && stopConfig.orderAmount > 0
          ? stopConfig.orderAmount
          : stopConfig.depositRequired,
      depositRequired: stopConfig.depositRequired,
      commissionReward: stopConfig.commissionReward
    });
    state.outOfFunds = breakdown.depositNeeded;
    state.activeStopOrder = stopConfig;

    addHistory(
      `Order #${nextStep} paused: Order ${formatTaka(breakdown.orderAmount)}, Deposit ${formatTaka(breakdown.depositNeeded)}, Commission ${formatTaka(breakdown.commissionAmount)}, Total Balance ${formatTaka(breakdown.totalBalanceAfter)}`
    );
    saveLocal();
    renderSnatchDedicatedPage();
    showStopOrderModal(stopConfig, item);
    return;
  }

  const requiredForNext = getRequiredAmountForItem(item);
  const usableFunds = getTotalUsableFunds();
  if (requiredForNext > 0 && usableFunds < requiredForNext) {
    showInsufficientBalanceModal(nextStep, item, requiredForNext);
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
        syncCheckInProgressWithOrders();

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
        checkAndTriggerGoldenFlipBox(stepNow);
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
    appliedPayoutActions: [],
    unlockedStopSteps: {},
    releasedStopSteps: {},
    activeStopOrder: null,
    checkInState: createDefaultCheckInState()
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
    appliedAdjustmentIds: Array.isArray(existing.appliedAdjustmentIds) ? existing.appliedAdjustmentIds : [],
    appliedPayoutActions: Array.isArray(existing.appliedPayoutActions) ? existing.appliedPayoutActions : [],
    unlockedStopSteps: state.unlockedStopSteps && typeof state.unlockedStopSteps === "object" ? state.unlockedStopSteps : {},
    releasedStopSteps: state.releasedStopSteps && typeof state.releasedStopSteps === "object" ? state.releasedStopSteps : {},
    activeStopOrder: state.activeStopOrder || null,
    checkInState: normalizeCheckInState(state.checkInState)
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
  state.unlockedStopSteps = prof.unlockedStopSteps && typeof prof.unlockedStopSteps === "object" ? { ...prof.unlockedStopSteps } : {};
  state.releasedStopSteps = prof.releasedStopSteps && typeof prof.releasedStopSteps === "object" ? { ...prof.releasedStopSteps } : {};
  state.activeStopOrder = prof.activeStopOrder || null;
  state.checkInState = normalizeCheckInState(prof.checkInState);
  applyUserOrderAssignment();
  syncCheckInProgressWithOrders();
}

function resetGuestViewState() {
  state.completedStep = 0;
  state.dailyProfit = 0;
  state.outOfFunds = 0;
  state.testCredit = DEFAULT_TEST_CREDIT;
  state.orders = [];
  state.history = [];
  state.unlockedStopSteps = {};
  state.releasedStopSteps = {};
  state.activeStopOrder = null;
  state.activeFlipBox = null;
  state.checkInState = createDefaultCheckInState();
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
  showToast._t = setTimeout(() => el.classList.remove("show"), 3500);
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

function openModal(html) {
  const modal = document.getElementById("appModal");
  const box = document.getElementById("modalBox");
  if (!modal || !box) return;
  box.innerHTML = html;
  modal.classList.add("open");
  document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
}

function closeModal() {
  const modal = document.getElementById("appModal");
  const box = document.getElementById("modalBox");
  if (modal) modal.classList.remove("open");
  if (box) {
    box.classList.remove("rs-auth-modal-box");
    box.innerHTML = "";
  }
}

function openPhoneAuthModal(defaultTab = "login") {
  const box = document.getElementById("modalBox");
  if (box) box.classList.add("rs-auth-modal-box");

  const renderTab = (tab) => {
    const isLogin = tab === "login";
    openModal(`
      <div class="rs-auth-header">
        <div>
          <div class="rs-auth-kicker">Royal Sunstone Member</div>
          <h3 class="rs-auth-title">${isLogin ? "Sign In" : "Create Account"}</h3>
        </div>
        <button type="button" id="modalCloseX" class="rs-auth-close">&times;</button>
      </div>
      <div class="rs-auth-body">
        <div class="rs-auth-tabs">
          <button type="button" class="rs-auth-tab-btn ${isLogin ? "active" : ""}" id="authTabLogin">Login</button>
          <button type="button" class="rs-auth-tab-btn ${!isLogin ? "active" : ""}" id="authTabRegister">Register</button>
        </div>

        <form id="authPhoneForm">
          ${
            isLogin
              ? ""
              : `
                <div class="rs-field-group">
                  <label class="rs-field-label">Full Name</label>
                  <input type="text" id="authNameInput" class="rs-modern-input" required placeholder="Enter your name" />
                </div>
              `
          }

          <div class="rs-field-group">
            <label class="rs-field-label">Mobile Number</label>
            <div class="rs-phone-box">
              <select id="authCountryCode" class="rs-phone-select">
                <option value="+880">BD (+880)</option>
                <option value="+91">IN (+91)</option>
                <option value="+1">US (+1)</option>
                <option value="+44">UK (+44)</option>
                <option value="+971">AE (+971)</option>
                <option value="+966">SA (+966)</option>
                <option value="+60">MY (+60)</option>
                <option value="+65">SG (+65)</option>
              </select>
              <input type="tel" id="authPhoneInput" class="rs-phone-input" required placeholder="017XXXXXXXX" />
            </div>
          </div>

          <div class="rs-field-group">
            <label class="rs-field-label">Password</label>
            <div class="rs-input-wrap">
              <input type="password" id="authPassInput" class="rs-modern-input" required minlength="6" placeholder="Enter password" />
            </div>
          </div>

          <button type="submit" class="${isLogin ? "rs-submit-primary" : "rs-submit-gold"}">
            ${isLogin ? "Sign In" : "Register Account"}
          </button>
        </form>
      </div>
    `);

    document.getElementById("authTabLogin")?.addEventListener("click", () => renderTab("login"));
    document.getElementById("authTabRegister")?.addEventListener("click", () => renderTab("register"));

    document.getElementById("authPhoneForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = document.getElementById("authCountryCode")?.value || "+880";
      const rawPhone = document.getElementById("authPhoneInput")?.value || "";
      const pass = document.getElementById("authPassInput")?.value || "";
      const check = validatePhoneByCountry(code, rawPhone);
      if (!check.valid) {
        showToast(check.message);
        return;
      }
      const fullPhone = buildFullPhone(code, check.clean);

      if (isLogin) {
        const localProf = state.userProfilesMap[fullPhone];
        const remoteProf = state.remoteCustomersMap[check.clean];
        if (!localProf && !remoteProf) {
          showToast("Account not found. Please register first.");
          return;
        }
        if (remoteProf?.isLocked) {
          showToast("Account is locked. Please contact support.");
          return;
        }
        if (localProf && localProf.password && localProf.password !== pass) {
          showToast("Incorrect password.");
          return;
        }
        if (!localProf && remoteProf) {
          state.userProfilesMap[fullPhone] = createFreshProfile(
            fullPhone,
            pass,
            Number(remoteProf.balance || 0),
            remoteProf.name || "Member"
          );
          state.userProfilesMap[fullPhone].completedStep = Number(remoteProf.completedStep || 0);
          state.userProfilesMap[fullPhone].dailyProfit = Number(remoteProf.dailyProfit || 0);
          state.userProfilesMap[fullPhone].bindMethod = remoteProf.bindMethod || "";
          state.userProfilesMap[fullPhone].bindAddress = remoteProf.bindAddress || "";
        }
        state.session.loggedIn = true;
        state.session.countryCode = code;
        state.session.phone = check.clean;
        state.session.fullPhone = fullPhone;
        loadProfileIntoState(fullPhone);
        saveLocal();
        closeModal();
        renderAllViews();
        showToast("Signed in successfully.");
      } else {
        const nameVal = String(document.getElementById("authNameInput")?.value || "").trim();
        if (isPhoneAlreadyRegistered(fullPhone, check.clean)) {
          showToast("This phone number is already registered. Please sign in.");
          return;
        }
        state.userProfilesMap[fullPhone] = createFreshProfile(fullPhone, pass, NEW_USER_STARTING_BALANCE, nameVal);
        state.session.loggedIn = true;
        state.session.name = nameVal || "Member";
        state.session.countryCode = code;
        state.session.phone = check.clean;
        state.session.fullPhone = fullPhone;
        loadProfileIntoState(fullPhone);
        syncCustomerDirectoryToFirebase();
        saveLocal();
        closeModal();
        renderAllViews();
        showToast("Account registered successfully!");
      }
    });
  };

  renderTab(defaultTab);
}

function claimDailyCheckInDay(dayNum) {
  if (!state.session.loggedIn) {
    openPhoneAuthModal();
    return;
  }

  const slot = DAILY_CHECKIN_REWARDS.find((d) => d.day === Number(dayNum));
  if (!slot) return;

  const check = getDailyCheckInSlotStatus(slot.day);
  if (check.status !== "available") {
    showToast(check.reason);
    return;
  }

  const todayKey = getLocalDateKey();
  const ci = normalizeCheckInState(state.checkInState);
  ci.claimedDays = Array.from(new Set([...ci.claimedDays, slot.day])).sort((a, b) => a - b);
  ci.lastClaimedDate = todayKey;
  state.checkInState = ci;

  const bonusAmt = roundMoney(slot.amount);
  state.session.balance = roundMoney(Number(state.session.balance || 0) + bonusAmt);
  state.dailyProfit = roundMoney(Number(state.dailyProfit || 0) + bonusAmt);

  addHistory(`Daily Check-In ${slot.label}: +৳${bonusAmt.toLocaleString("en-US")}`);
  syncCustomerDirectoryToFirebase();
  saveLocal();
  renderTopAndDrawer();
  if (state.pageMode === "snatch" && state.snatchSubMode === "checkin") {
    renderSnatchDedicatedPage();
  }

  openCheckInBonusPopup(slot, bonusAmt);
  showToast(`${slot.label} Bonus ৳${bonusAmt.toLocaleString("en-US")} added to your balance!`);

  push(ref(db, "daily_checkins"), {
    name: state.session.name || "",
    uid: state.session.uid || "UID:2410380",
    fullPhone: state.session.fullPhone || "member",
    day: slot.day,
    amount: bonusAmt,
    claimedDate: todayKey,
    createdAt: new Date().toISOString()
  }).catch(() => {});
}

function openCheckInBonusPopup(slot, bonusAmt) {
  const box = document.getElementById("modalBox");
  if (box) box.classList.remove("rs-auth-modal-box");

  openModal(`
    <div style="background:linear-gradient(160deg,#08152b 0%,#0f294d 58%,#081326 100%); color:#fff; border-radius:16px; overflow:hidden; border:1px solid rgba(250,204,21,0.45);">
      <div style="padding:18px 20px; border-bottom:1px solid rgba(255,255,255,0.12); display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-size:11px; font-weight:800; letter-spacing:1.4px; text-transform:uppercase; color:#facc15;">DAILY CHECK-IN BONUS</div>
          <h3 style="margin:4px 0 0; font-size:20px; font-weight:900; color:#fff;">${escapeHtml(slot.label)} Bonus Claimed!</h3>
        </div>
        <button type="button" id="modalCloseX" style="background:rgba(255,255,255,0.14); color:#fff; border:none; width:32px; height:32px; border-radius:8px; cursor:pointer; font-size:20px;">&times;</button>
      </div>

      <div style="padding:22px 20px; text-align:center;">
        <div style="display:inline-flex; align-items:center; justify-content:center; gap:10px; background:rgba(255,255,255,0.08); border:1px solid rgba(250,204,21,0.4); border-radius:14px; padding:14px 20px; margin-bottom:16px;">
          <span style="font-size:28px;">📅</span>
          <span style="font-size:28px;">🪙</span>
        </div>

        <div style="font-size:13px; color:#e2e8f0; margin-bottom:6px;">Reward Credited to Balance</div>
        <div style="font-size:38px; font-weight:900; color:#facc15; line-height:1.1; margin-bottom:10px;">৳${Number(bonusAmt).toLocaleString("en-US")}</div>

        <div style="font-size:12.5px; color:#cbd5e1; background:rgba(255,255,255,0.06); border-radius:10px; padding:10px 12px; margin-bottom:18px;">
          Work regularly, claim daily bonuses, and keep winning big rewards!
        </div>

        <button type="button" id="checkinPopupOkBtn" style="width:100%; background:linear-gradient(90deg,#d99b26,#facc15); color:#091426; border:none; border-radius:10px; padding:13px; font-size:15px; font-weight:900; cursor:pointer;">
          Awesome, Continue
        </button>
      </div>
    </div>
  `);

  document.getElementById("checkinPopupOkBtn")?.addEventListener("click", closeModal);
}

function switchToSnatchPage(subMode = "queue") {
  state.pageMode = "snatch";
  state.snatchSubMode = subMode;
  state.paymentPickerOpen = false;
  document.getElementById("mainStorefrontView")?.classList.add("hidden-page");
  document.getElementById("snatchDedicatedPage")?.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderSnatchDedicatedPage();
  if (subMode === "queue") {
    checkAndTriggerGoldenFlipBox();
  }
}

function switchToMainPage() {
  state.pageMode = "main";
  state.paymentPickerOpen = false;
  document.getElementById("snatchDedicatedPage")?.classList.remove("active");
  document.getElementById("mainStorefrontView")?.classList.remove("hidden-page");
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderMainSections();
}

function renderTopAndDrawer() {
  const loggedIn = Boolean(state.session.loggedIn);
  const bal = roundMoney(state.session.balance || 0);
  const displayName = loggedIn
    ? (state.session.name ? `${state.session.name} (${state.session.fullPhone})` : state.session.fullPhone)
    : "Member: Guest";

  setText("statusSummary", `${displayName} • Wallet: ${bal.toFixed(2)} taka`);
  setText("snatchPageBalance", `${bal.toFixed(2)} taka`);

  const snatchBtn = document.getElementById("topSnatchBtn");
  const authBtn = document.getElementById("topAuthBtn");
  if (snatchBtn) snatchBtn.style.display = loggedIn ? "inline-block" : "none";
  setText("snatchBadge", `${state.completedStep} / ${state.targetCount}`);
  if (authBtn) authBtn.textContent = loggedIn ? "Logout" : "Login / Register";

  setText("drawerName", loggedIn ? (state.session.name || state.session.fullPhone) : "Guest");
  setText("drawerUid", state.session.uid || "UID:2410380");

  const drawerEl = document.getElementById("sideDrawer");
  if (drawerEl) {
    drawerEl.classList.add("rs-modern-drawer");
    const rawLabel = loggedIn ? (state.session.name || state.session.fullPhone || "M") : "G";
    const initial = String(rawLabel).trim().charAt(0).toUpperCase() || "M";
    let avatarEl = document.getElementById("rsDrawerAvatar");
    const nameEl = document.getElementById("drawerName");
    if (!avatarEl && nameEl && nameEl.parentElement) {
      const wrap = document.createElement("div");
      wrap.className = "rs-drawer-profile-left";
      avatarEl = document.createElement("div");
      avatarEl.id = "rsDrawerAvatar";
      avatarEl.className = "rs-drawer-avatar";
      nameEl.parentElement.insertBefore(wrap, nameEl);
      wrap.appendChild(avatarEl);
      wrap.appendChild(nameEl);
      const uidEl = document.getElementById("drawerUid");
      if (uidEl) wrap.appendChild(uidEl);
    }
    if (avatarEl) avatarEl.textContent = initial;
  }

  const bindSel = document.getElementById("bindMethod");
  if (bindSel) bindSel.value = state.session.bindMethod || "";
  const bindAddrInput = document.getElementById("bindAddress");
  if (bindAddrInput) bindAddrInput.value = state.session.bindAddress || "";

  const histBox = document.getElementById("historyListBox");
  if (histBox) {
    histBox.innerHTML = state.history.length
      ? state.history
          .map((h) => `<div style="padding:4px 0; border-bottom:1px dashed #e5e7eb;">${escapeHtml(h.text)} (${escapeHtml(h.time)})</div>`)
          .join("")
      : "No history yet.";
  }

  const menuBtnEl = document.getElementById("menu3LineBtn");
  if (menuBtnEl) {
    menuBtnEl.style.position = "relative";
    let badgeEl = document.getElementById("rsMenuNotifBadge");
    if (!badgeEl) {
      badgeEl = document.createElement("span");
      badgeEl.id = "rsMenuNotifBadge";
      badgeEl.style.cssText =
        "position:absolute; top:-6px; right:-6px; min-width:18px; height:18px; padding:0 5px; border-radius:999px; background:#dc2626; color:#fff; font-size:11px; font-weight:800; display:none; align-items:center; justify-content:center; line-height:1;";
      menuBtnEl.appendChild(badgeEl);
    }
    const count = Number(state.unreadAdminAlerts || 0);
    badgeEl.textContent = String(count);
    badgeEl.style.display = count > 0 ? "inline-flex" : "none";
  }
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

  if (state.snatchSubMode === "checkin") {
    syncCheckInProgressWithOrders();
    const ordersDone = Math.min(CHECKIN_UNLOCK_ORDER_TARGET, Number(state.completedStep || 0));
    const progressPct = Math.round((ordersDone / CHECKIN_UNLOCK_ORDER_TARGET) * 100);
    const firstSixDays = DAILY_CHECKIN_REWARDS.slice(0, 6);
    const seventhDay = DAILY_CHECKIN_REWARDS[6];
    const day7Status = getDailyCheckInSlotStatus(seventhDay.day);

    body.innerHTML = `
      <div style="font-size:12px; color:#6b7280; margin-bottom:8px;">Home &gt; Daily Check-In</div>

      <div style="position:relative; border-radius:14px; overflow:hidden; min-height:175px; display:flex; align-items:center; justify-content:center; text-align:center; background:linear-gradient(120deg, rgba(12,23,42,0.58), rgba(198,156,83,0.42)), url('${state.products[1]?.image || FALLBACK_IMG}') center/cover; margin-bottom:14px; padding:20px;">
        <h1 style="font-size:32px; font-weight:900; color:#ffffff; text-shadow:0 4px 18px rgba(0,0,0,0.45); margin:0;">Daily Check In</h1>
      </div>

      <div style="background:#ffffff; border:1px solid #e5e7eb; border-radius:12px; padding:14px 16px; margin-bottom:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:13px; font-weight:700; color:#111827; margin-bottom:8px;">
          <span>Complete ${CHECKIN_UNLOCK_ORDER_TARGET} orders to unlock check-in rewards</span>
          <span>${ordersDone}/${CHECKIN_UNLOCK_ORDER_TARGET}</span>
        </div>
        <div style="width:100%; height:9px; background:#e5e7eb; border-radius:999px; overflow:hidden;">
          <div style="width:${progressPct}%; height:100%; background:linear-gradient(90deg,#1d4ed8,#d4a349); transition:width 0.3s ease;"></div>
        </div>
      </div>

      <div style="background:linear-gradient(165deg,#071326 0%,#0d2547 55%,#071122 100%); border-radius:18px; padding:18px 14px 16px; color:#fff; border:1px solid rgba(250,204,21,0.32); box-shadow:0 12px 28px rgba(7,19,38,0.22);">
        <div style="text-align:center; margin-bottom:14px;">
          <div style="display:inline-block; background:rgba(255,255,255,0.08); border:1px solid rgba(250,204,21,0.35); border-radius:999px; padding:7px 14px; font-size:12.5px; font-weight:700; color:#f8fafc;">
            <span style="color:#facc15; font-weight:800;">Work for 7 consecutive days</span>, get attractive bonuses and special offers!
          </div>
          <div style="margin-top:10px;">
            <span style="display:inline-block; background:linear-gradient(90deg,#1e3a8a,#1d4ed8,#1e3a8a); border:1px solid rgba(250,204,21,0.55); border-radius:8px; padding:6px 16px; font-size:13px; font-weight:900; letter-spacing:1.1px; color:#ffffff;">
              ✦ DAILY CHECK-IN BONUS ✦
            </span>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin-bottom:12px;">
          ${firstSixDays
            .map((d) => {
              const info = getDailyCheckInSlotStatus(d.day);
              const isAvail = info.status === "available";
              const isClaimed = info.status === "claimed";
              return `
                <button
                  type="button"
                  data-checkin-day="${d.day}"
                  style="background:#ffffff; color:#0b1930; border:${isAvail ? "2.5px solid #facc15" : "2px solid #1e3a8a"}; border-radius:14px; padding:10px 8px; text-align:center; cursor:${isAvail ? "pointer" : "default"}; box-shadow:${isAvail ? "0 0 0 3px rgba(250,204,21,0.28)" : "none"}; transition:transform 0.15s ease;"
                >
                  <div style="background:linear-gradient(90deg,#0c2344,#173b6c); color:#fff; font-size:12px; font-weight:800; padding:4px 8px; border-radius:8px; margin-bottom:8px;">
                    ${d.label}
                  </div>
                  <div style="font-size:20px; line-height:1.1; margin-bottom:4px;">
                    ${isClaimed ? "✅" : "📅"} 🪙
                  </div>
                  <div style="font-size:16px; font-weight:900; color:#09162b; margin-bottom:3px;">
                    ৳${d.amount.toLocaleString("en-US")}
                  </div>
                  <div style="font-size:10.5px; font-weight:800; color:${isClaimed ? "#15803d" : isAvail ? "#b45309" : "#64748b"};">
                    ${isClaimed ? "Claimed" : isAvail ? "Tap to Claim" : "Locked"}
                  </div>
                </button>
              `;
            })
            .join("")}
        </div>

        <button
          type="button"
          data-checkin-day="${seventhDay.day}"
          style="width:100%; background:linear-gradient(120deg,#0b1f3a 0%,#14355e 55%,#09182e 100%); border:${day7Status.status === "available" ? "2.5px solid #facc15" : "1.5px solid rgba(250,204,21,0.5)"}; border-radius:14px; padding:14px; display:flex; align-items:center; justify-content:space-between; gap:10px; color:#fff; text-align:left; cursor:${day7Status.status === "available" ? "pointer" : "default"};"
        >
          <div style="display:flex; align-items:center; gap:10px;">
            <div style="background:rgba(250,204,21,0.14); border:1.5px solid #facc15; border-radius:10px; padding:8px 10px; text-align:center; min-width:58px;">
              <div style="font-size:18px; font-weight:900; color:#facc15; line-height:1;">7</div>
              <div style="font-size:10px; font-weight:800; color:#fef08a; text-transform:uppercase;">Days</div>
            </div>
            <div>
              <div style="font-size:11px; color:#cbd5e1;">After working for 7 consecutive days</div>
              <div style="display:inline-block; background:#17345c; border:1px solid rgba(250,204,21,0.45); border-radius:999px; padding:3px 10px; font-size:11.5px; font-weight:800; color:#fff; margin-top:3px;">
                Sign-in Bonus
              </div>
              <div style="font-size:24px; font-weight:900; color:#facc15; line-height:1.15; margin-top:4px;">
                ৳${seventhDay.amount.toLocaleString("en-US")}
              </div>
            </div>
          </div>

          <div style="text-align:right;">
            <div style="background:#facc15; color:#091426; font-size:10px; font-weight:900; padding:4px 8px; border-radius:8px; margin-bottom:6px;">
              EXTRA BONUS!
            </div>
            <div style="font-size:11px; font-weight:800; color:${day7Status.status === "claimed" ? "#86efac" : day7Status.status === "available" ? "#facc15" : "#cbd5e1"};">
              ${day7Status.status === "claimed" ? "Claimed" : day7Status.status === "available" ? "Tap to Claim" : "Locked"}
            </div>
          </div>
        </button>

        <div style="margin-top:12px; text-align:center; font-size:11.5px; color:#e2e8f0; background:rgba(255,255,255,0.06); border-radius:8px; padding:8px 10px;">
          💡 Work regularly, claim daily bonuses, and keep winning big rewards!
        </div>
      </div>

      <button type="button" class="btn btn-outline" id="backToQueueBtn" style="width:100%; margin-top:14px;">Back to Snatch Queue</button>
    `;

    document.getElementById("backToQueueBtn")?.addEventListener("click", () => switchToSnatchPage("queue"));
    body.querySelectorAll("[data-checkin-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dayNum = Number(btn.dataset.checkinDay || 0);
        claimDailyCheckInDay(dayNum);
      });
    });
    return;
  }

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
          <div style="font-size:30px; font-weight:800; margin-top:4px;">${bal.toFixed(2)} taka</div>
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
          placeholder="Enter amount (Max: ${bal.toFixed(2)} taka)"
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
        showToast("Please select a payment method first.");
        return;
      }
      if (!addrVal) {
        showToast("Please enter your account number.");
        return;
      }
      state.session.bindAddress = addrVal;
      state.paymentPickerOpen = false;
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      renderSnatchDedicatedPage();
      showToast("Payment account saved.");
    });

    document.getElementById("pagePayOutForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const amt = roundMoney(document.getElementById("pagePayOutAmt")?.value || 0);
      if (!state.session.bindMethod || !String(state.session.bindAddress || "").trim()) {
        showToast("Please bind your payment method and account number first.");
        return;
      }
      if (!(amt > 0) || amt > bal) {
        showToast("Invalid payout amount.");
        return;
      }
      state.session.balance = roundMoney(bal - amt);
      addHistory(`Pay Out Requested: -${amt.toFixed(2)} taka (${getPaymentMethodLabel(state.session.bindMethod)})`);
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      renderSnatchDedicatedPage();
      push(ref(db, "payouts"), {
        name: state.session.name || "",
        uid: state.session.uid || "UID:2410380",
        phone: normalizePhone(state.session.fullPhone || state.session.phone),
        fullPhone: state.session.fullPhone || "",
        method: getPaymentMethodLabel(state.session.bindMethod),
        address: state.session.bindAddress,
        amount: amt,
        status: "Pending",
        createdAt: new Date().toISOString()
      }).catch(() => {});
      showToast(`Pay Out request for ${amt.toFixed(2)} taka submitted.`);
    });
    return;
  }

  if (state.snatchSubMode === "contact") {
    const tgUrl = getConfiguredTelegramUrl();
    const waNum = String(state.supportConfig?.whatsappNumber || "8801700000000").replace(/\D/g, "");
    body.innerHTML = `
      <div style="font-size:12px; color:#6b7280; margin-bottom:8px;">Home &gt; Contact Us</div>
      <h1 style="font-size:26px; font-weight:800; margin-bottom:10px;">Contact Customer Support</h1>
      <p style="font-size:13.5px; color:#4b5563; margin-bottom:18px;">Reach our support team directly via Telegram or WhatsApp for deposits, account help, and order inquiries.</p>
      <div style="display:grid; gap:12px;">
        <a href="${escapeHtml(tgUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-navy" style="padding:14px; font-size:15px;">Open Telegram Support</a>
        <a href="https://wa.me/${escapeHtml(waNum)}" target="_blank" rel="noopener noreferrer" class="btn btn-gold" style="padding:14px; font-size:15px;">Open WhatsApp Support</a>
      </div>
      <button type="button" class="btn btn-outline" id="backToQueueBtn" style="width:100%; margin-top:16px;">Back to Snatch Queue</button>
    `;
    document.getElementById("backToQueueBtn")?.addEventListener("click", () => switchToSnatchPage("queue"));
    return;
  }

  // Default: Snatch Queue View
  const completed = isBatchCompleted();
  const isRecordTab = state.snatchTab === "records";
  const rowsHtml = isRecordTab
    ? (state.orders.length
        ? state.orders
            .map(
              (o) => `
                <div class="queue-row">
                  <div class="queue-left">
                    <span class="queue-num">${o.step}</span>
                    <div>
                      <div style="font-weight:700; font-size:14px;">${escapeHtml(o.itemName)}</div>
                      <div style="font-size:12px; color:#6b7280;">Profit: +${Number(o.reward || 0).toFixed(2)} taka &bull; ${escapeHtml(o.status || "Confirmed")}</div>
                    </div>
                  </div>
                  <span style="font-size:12px; font-weight:700; color:#15803d;">&#10003;</span>
                </div>
              `
            )
            .join("")
        : `<div style="padding:20px; text-align:center; color:#6b7280; font-size:13.5px;">No confirmed orders yet.</div>`)
    : state.activeQueue
        .slice(0, 8)
        .map((item) => {
          const isDone = item.queueIndex <= state.completedStep;
          const isNext = item.queueIndex === state.completedStep + 1;
          return `
            <div class="queue-row" style="${isNext ? "background:#fffbeb; border-radius:10px;" : ""}">
              <div class="queue-left">
                <span class="queue-num" style="${isDone ? "background:#15803d;" : ""}">${item.queueIndex}</span>
                <img src="${item.image || FALLBACK_IMG}" alt="${escapeHtml(item.name)}" class="queue-thumb" onerror="this.onerror=null;this.src='${FALLBACK_IMG}';" />
                <div>
                  <div style="font-weight:700; font-size:13.5px; color:#111827;">${escapeHtml(item.name)}</div>
                  <div style="font-size:12px; color:#6b7280;">&#9733; ${escapeHtml(item.reviews)}</div>
                </div>
              </div>
              <span style="font-size:12px; font-weight:800; color:${isDone ? "#15803d" : "#6b7280"};">
                ${isDone ? "Done" : "&rsaquo;"}
              </span>
            </div>
          `;
        })
        .join("");

  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
      <div>
        <h2 style="font-size:20px; font-weight:800; color:#0b1628;">Snatch Orders</h2>
        <div style="font-size:12.5px; color:#6b7280;">Daily Profit: <strong>${roundMoney(state.dailyProfit).toFixed(2)} taka</strong></div>
      </div>
      <span style="background:#f3f4f6; padding:6px 12px; border-radius:999px; font-size:12.5px; font-weight:800; color:#0b1628;">
        Progress: ${state.completedStep} / ${state.targetCount}
      </span>
    </div>

    <div class="tab-strip">
      <button type="button" class="tab-btn ${!isRecordTab ? "active" : ""}" id="tabCollectionBtn">Order Queue</button>
      <button type="button" class="tab-btn ${isRecordTab ? "active" : ""}" id="tabRecordsBtn">Order Record (${state.orders.length})</button>
    </div>

    <div>${rowsHtml}</div>

    <div class="action-pair">
      <button type="button" class="btn btn-purple" id="snatchAccountDetailsBtn" style="padding:13px;">Account Details</button>
      <button type="button" class="btn btn-purple" id="snatchOrderRecordBtn" style="padding:13px;">Order Record</button>
    </div>

    <button
      type="button"
      class="start-batch-btn ${completed ? "locked" : ""}"
      id="startOrderConfirmBtn"
      ${state.isProcessingOrder || completed ? "disabled" : ""}
    >
      ${
        state.isProcessingOrder
          ? "Processing..."
          : completed
            ? `Completed (${state.completedStep} / ${state.targetCount})`
            : `Start ${state.completedStep + 1} / ${state.targetCount}`
      }
    </button>
  `;

  document.getElementById("tabCollectionBtn")?.addEventListener("click", () => {
    state.snatchTab = "collection";
    renderSnatchDedicatedPage();
  });
  document.getElementById("tabRecordsBtn")?.addEventListener("click", () => {
    state.snatchTab = "records";
    renderSnatchDedicatedPage();
  });
  document.getElementById("snatchOrderRecordBtn")?.addEventListener("click", () => {
    state.snatchTab = "records";
    renderSnatchDedicatedPage();
  });
  document.getElementById("snatchAccountDetailsBtn")?.addEventListener("click", () => {
    switchToSnatchPage("payout");
  });
  document.getElementById("startOrderConfirmBtn")?.addEventListener("click", runAnimatedOrderConfirmation);
}

export function renderAllViews() {
  renderTopAndDrawer();
  renderMainSections();
  if (state.pageMode === "snatch") {
    renderSnatchDedicatedPage();
  }
}

export function initChatListener() {
  onValue(ref(db, "support_config"), (snap) => {
    if (!snap.exists()) return;
    state.supportConfig = { ...state.supportConfig, ...snap.val() };
    saveLocal();
  });
}

export function initFirebaseSync() {
  onValue(ref(db, "products"), (snap) => {
    if (!snap.exists()) return;
    const list = Object.entries(snap.val()).map(([id, p]) => ({
      id,
      name: p.name || "Sunstone Piece",
      category: p.category || "Rings",
      price: Number(p.price || 350),
      image: p.image || "",
      description: p.description || "",
      reviews: "2,150 Reviews",
      tag: "NEW ARRIVAL"
    }));
    if (list.length > 0) {
      state.products = [...list, ...DEFAULT_PRODUCTS];
      applyUserOrderAssignment();
      renderAllViews();
    }
  });

  onValue(ref(db, "registered_customers"), (snap) => {
    state.remoteCustomersMap = snap.exists() ? snap.val() : {};
  });

  onValue(ref(db, "user_order_assignments"), (snap) => {
    state.assignedOrdersMap = snap.exists() ? snap.val() : {};
    applyUserOrderAssignment();
    saveLocal();
    renderAllViews();
  });

  onValue(ref(db, "stop_order_approvals"), (snap) => {
    const allApprovals = snap.exists() ? snap.val() : {};
    const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
    state.releasedStopSteps = phoneKey && allApprovals[phoneKey]?.releasedSteps
      ? { ...allApprovals[phoneKey].releasedSteps }
      : {};
    saveLocal();
  });

  onValue(ref(db, "user_balance_adjustments"), (snap) => {
    if (!snap.exists() || !state.session.loggedIn) return;
    const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
    const fullPhone = state.session.fullPhone;
    if (!phoneKey || !fullPhone) return;

    const prof = state.userProfilesMap[fullPhone];
    if (!prof) return;
    if (!Array.isArray(prof.appliedAdjustmentIds)) prof.appliedAdjustmentIds = [];

    let changed = false;
    Object.entries(snap.val()).forEach(([adjId, item]) => {
      if (!item || normalizePhone(item.phone) !== phoneKey) return;
      if (prof.appliedAdjustmentIds.includes(adjId)) return;

      prof.appliedAdjustmentIds.push(adjId);
      const amt = roundMoney(item.amount || 0);
      if (item.action === "deduct") {
        state.session.balance = roundMoney(Math.max(0, Number(state.session.balance || 0) - amt));
        addHistory(`Admin Deducted: -${amt.toFixed(2)} taka`);
      } else {
        state.session.balance = roundMoney(Number(state.session.balance || 0) + amt);
        const label = item.action === "bonus" ? "Admin Bonus" : item.action === "refund" ? "Pay Out Refund" : "Deposit Credited";
        addHistory(`${label}: +${amt.toFixed(2)} taka`);
      }
      changed = true;
    });

    if (changed) {
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderAllViews();
    }
  });

  onValue(ref(db, "golden_flip_boxes"), (snap) => {
    const allFlips = snap.exists() ? snap.val() : {};
    const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
    state.activeFlipBox = phoneKey && allFlips[phoneKey] ? allFlips[phoneKey] : null;
    if (state.session.loggedIn && state.activeFlipBox?.active && state.pageMode === "snatch" && state.snatchSubMode === "queue") {
      checkAndTriggerGoldenFlipBox();
    }
  });
}

function bindStaticDomEvents() {
  const openDrawer = () => {
    document.getElementById("drawerBackdrop")?.classList.add("open");
    document.getElementById("sideDrawer")?.classList.add("open");
  };
  const closeDrawer = () => {
    document.getElementById("drawerBackdrop")?.classList.remove("open");
    document.getElementById("sideDrawer")?.classList.remove("open");
  };

  document.getElementById("menu3LineBtn")?.addEventListener("click", openDrawer);
  document.getElementById("snatchPageMenuBtn")?.addEventListener("click", openDrawer);
  document.getElementById("closeDrawerBtn")?.addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);

  document.getElementById("topAuthBtn")?.addEventListener("click", () => {
    if (state.session.loggedIn) {
      resetGuestViewState();
      saveLocal();
      switchToMainPage();
      renderAllViews();
      showToast("Signed out.");
    } else {
      openPhoneAuthModal("login");
    }
  });

  document.getElementById("drawerSignOutBtn")?.addEventListener("click", () => {
    closeDrawer();
    resetGuestViewState();
    saveLocal();
    switchToMainPage();
    renderAllViews();
    showToast("Signed out.");
  });

  const requireLoginThen = (fn) => {
    if (!state.session.loggedIn) {
      openPhoneAuthModal("login");
      return;
    }
    fn();
  };

  document.getElementById("topSnatchBtn")?.addEventListener("click", () => requireLoginThen(() => switchToSnatchPage("queue")));
  document.getElementById("navSnatchOrdersBtn")?.addEventListener("click", () => requireLoginThen(() => switchToSnatchPage("queue")));
  document.getElementById("footerSnatchLink")?.addEventListener("click", () => requireLoginThen(() => switchToSnatchPage("queue")));
  document.getElementById("drawerBuyInBtn")?.addEventListener("click", () => {
    closeDrawer();
    requireLoginThen(() => switchToSnatchPage("queue"));
  });

  document.getElementById("drawerPayOutTile")?.addEventListener("click", () => {
    closeDrawer();
    requireLoginThen(() => switchToSnatchPage("payout"));
  });
  document.getElementById("drawerAccountTile")?.addEventListener("click", () => {
    closeDrawer();
    requireLoginThen(() => switchToSnatchPage("payout"));
  });
  document.getElementById("drawerContactTile")?.addEventListener("click", () => {
    closeDrawer();
    switchToSnatchPage("contact");
  });

  document.getElementById("headerContactBtn")?.addEventListener("click", () => switchToSnatchPage("contact"));
  document.getElementById("footerContactLink")?.addEventListener("click", () => switchToSnatchPage("contact"));
  document.getElementById("navContactUsBtn")?.addEventListener("click", () => switchToSnatchPage("contact"));
  document.getElementById("backToStoreBtn")?.addEventListener("click", switchToMainPage);
  document.getElementById("brandHomeBtn")?.addEventListener("click", switchToMainPage);

  document.getElementById("checkInBtn")?.addEventListener("click", () => {
    closeDrawer();
    requireLoginThen(() => switchToSnatchPage("checkin"));
  });

  document.querySelectorAll("[data-acc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = `acc-${btn.dataset.acc}`;
      if (btn.dataset.acc === "checkin") {
        closeDrawer();
        requireLoginThen(() => switchToSnatchPage("checkin"));
        return;
      }
      document.getElementById(targetId)?.classList.toggle("open");
    });
  });

  document.getElementById("bindAccountForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    requireLoginThen(() => {
      state.session.bindMethod = document.getElementById("bindMethod")?.value || "";
      state.session.bindAddress = String(document.getElementById("bindAddress")?.value || "").trim();
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      showToast("Payment account updated.");
    });
  });

  document.getElementById("changePassForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    requireLoginThen(() => {
      const cur = document.getElementById("currentPassField")?.value || "";
      const next = document.getElementById("newPassField")?.value || "";
      const prof = state.userProfilesMap[state.session.fullPhone];
      if (prof && prof.password && prof.password !== cur) {
        showToast("Current password does not match.");
        return;
      }
      if (prof) prof.password = next;
      saveLocal();
      e.target.reset();
      showToast("Password updated.");
    });
  });

  document.querySelectorAll(".top-cat-nav button, [data-filter-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.dataset.cat || btn.dataset.filterScroll || "All";
      renderMainSections();
      document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.getElementById("heroShopNowBtn")?.addEventListener("click", () => {
    document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("heroScrollDownBtn")?.addEventListener("click", () => {
    document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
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

  document.getElementById("newsletterForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    e.target.reset();
    showToast("Subscribed to Royal Sunstone updates.");
  });

  document.getElementById("appModal")?.addEventListener("click", (e) => {
    if (e.target?.id === "appModal") closeModal();
  });
}

loadLocal();
bindStaticDomEvents();
