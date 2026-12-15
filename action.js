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
  },
activeFlipBox: null,
  claimedFlipTriggerIds: {},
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
            <span style="color:#dc2626; font-weight:800;">মোট জমা করাতে হবে:</span>
            <span style="color:#dc2626; font-weight:900;">${formatTaka(summary.depositNeeded)}</span>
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
        const triggeredFlip = consumeMatchingFlipBoxForStep(stepNow);
        if (triggeredFlip) {
          openGoldenFlipBoxModal(triggeredFlip);
        }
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
        return showToast("Your balance is 0.00 taka. You cannot pay out.");
      }
      if (amt <= 0) {
        return showToast("Enter a valid amount.");
      }
      if (amt > currentBalance) {
        return showToast(`Cannot pay out more than balance (${currentBalance.toFixed(2)} taka).`);
      }

      state.session.balance = roundMoney(currentBalance - amt);
      state.outOfFunds = roundMoney(Number(state.outOfFunds || 0) + amt);
      addHistory(`Pay Out (${getPaymentMethodLabel(state.session.bindMethod)}) ${amt.toFixed(2)} taka`);
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      renderSnatchDedicatedPage();
      showToast(`Pay Out request for ${amt.toFixed(2)} taka submitted.`);

      push(ref(db, "payouts"), {
        name: state.session.name || "",
        uid: state.session.uid || "UID:2410380",
        phone: normalizePhone(state.session.fullPhone || state.session.phone),
        fullPhone: state.session.fullPhone || "member",
        method: state.session.bindMethod,
        address: state.session.bindAddress,
        amount: amt,
        status: "Pending",
        createdAt: new Date().toISOString()
      }).catch(() => {});
    });
    return;
  }

  if (state.snatchSubMode === "contact") {
    const cleanWa = String(state.supportConfig.whatsappNumber || "").replace(/\D/g, "");
    const tgUrl = getConfiguredTelegramUrl();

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
  const visibleItems = state.activeQueue.slice(state.completedStep, state.completedStep + 5);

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
                    &#9733; ${escapeHtml(item.reviews)}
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
      Profit: <strong>${roundMoney(state.dailyProfit).toFixed(2)} / ${roundMoney(state.targetProfit).toFixed(2)} taka</strong> &bull;
      Test Credit: <strong>${roundMoney(state.testCredit).toFixed(2)} taka</strong> &bull;
      Wallet: <strong>${currentBal.toFixed(2)} taka</strong>
    </div>

    ${
      isBatchCompleted()
        ? `
          <div style="background:#f0fdf4; border:1px solid #86efac; color:#166534; border-radius:10px; padding:12px 14px; margin-top:14px; font-size:13px; font-weight:700;">
            All ${state.targetCount} orders completed! Total profit ${roundMoney(state.dailyProfit).toFixed(2)} taka added. You can now Pay Out.
          </div>
        `
        : ""
    }

    ${
      insufficientBalance
        ? `
          <div class="balance-warning-box">
            Insufficient fund to confirm Order #${nextStep}. Required: ${requiredForNext.toFixed(2)} taka, Available (Test Credit + Wallet): ${usableFunds.toFixed(2)} taka.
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
    showToast(`Assigned ${state.targetCount} orders with ${roundMoney(state.targetProfit).toFixed(2)} taka total commission.`);
  });
  document.getElementById("sAccBtn")?.addEventListener("click", openAccountDetailsModal);
  document.getElementById("sRecBtn")?.addEventListener("click", openOrderRecordModal);
  document.getElementById("sStartBtn")?.addEventListener("click", runAnimatedOrderConfirmation);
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
  const backdrop = document.getElementById("appModal");
  const box = document.getElementById("modalBox");
  if (!backdrop || !box) return;

  box.classList.add("rs-auth-modal-box");
  box.innerHTML = `
    <div class="rs-auth-header">
      <div>
        <div class="rs-auth-kicker">Royal Sunstone Jewels</div>
        <h3 id="rsAuthHeading" class="rs-auth-title">Member Access</h3>
      </div>
      <button type="button" id="modalCloseX" class="rs-auth-close" aria-label="Close">&times;</button>
    </div>

    <div class="rs-auth-body">
      <div class="rs-auth-tabs" role="tablist">
        <button type="button" id="rsTabLogin" class="rs-auth-tab-btn active">Sign In</button>
        <button type="button" id="rsTabRegister" class="rs-auth-tab-btn">Create Account</button>
      </div>

      <form id="mLoginForm">
        <div class="rs-field-group">
          <label class="rs-field-label" for="mLoginPhone">Phone Number</label>
          <div class="rs-phone-box">
            <select id="mLoginCode" class="rs-phone-select" data-country-select="1">
              <option value="+880" selected>BAN (+880)</option>
              <option value="+91">IND (+91)</option>
              <option value="+1">USA (+1)</option>
            </select>
            <input type="tel" id="mLoginPhone" class="rs-phone-input" required placeholder="017XXXXXXXX" />
          </div>
        </div>

        <div class="rs-field-group">
          <label class="rs-field-label" for="mLoginPass">Password</label>
          <div class="rs-input-wrap">
            <input type="password" id="mLoginPass" class="rs-modern-input" required placeholder="Enter your password" />
            <button type="button" class="rs-eye-btn" data-toggle-pass="mLoginPass">Show</button>
          </div>
        </div>

        <button type="submit" class="rs-submit-primary">Sign In</button>

        <div class="rs-auth-switch-note">
          New member?
          <button type="button" id="rsGoRegister" class="rs-auth-link-btn">Register now</button>
        </div>
      </form>

      <form id="mRegForm" style="display:none;">
        <div class="rs-field-group">
          <label class="rs-field-label" for="mRegName">Full Name</label>
          <input type="text" id="mRegName" class="rs-modern-input" required placeholder="Enter customer full name" />
        </div>

        <div class="rs-field-group">
          <label class="rs-field-label" for="mRegPhone">Phone Number</label>
          <div class="rs-phone-box">
            <select id="mRegCode" class="rs-phone-select" data-country-select="1">
              <option value="+880" selected>BAN (+880)</option>
              <option value="+91">IND (+91)</option>
              <option value="+1">USA (+1)</option>
            </select>
            <input type="tel" id="mRegPhone" class="rs-phone-input" required placeholder="017XXXXXXXX" />
          </div>
        </div>

        <div class="rs-field-group">
          <label class="rs-field-label" for="mRegPass">Password</label>
          <div class="rs-input-wrap">
            <input type="password" id="mRegPass" class="rs-modern-input" required minlength="6" placeholder="Create password (6+ chars)" />
            <button type="button" class="rs-eye-btn" data-toggle-pass="mRegPass">Show</button>
          </div>
        </div>

        <div class="rs-field-group">
          <label class="rs-field-label" for="mRegConfirmPass">Confirm Password</label>
          <div class="rs-input-wrap">
            <input type="password" id="mRegConfirmPass" class="rs-modern-input" required minlength="6" placeholder="Re-enter password" />
            <button type="button" class="rs-eye-btn" data-toggle-pass="mRegConfirmPass">Show</button>
          </div>
        </div>

        <button type="submit" class="rs-submit-gold">Create Account</button>

        <div class="rs-auth-switch-note">
          Already registered?
          <button type="button" id="rsGoLogin" class="rs-auth-link-btn">Sign in</button>
        </div>
      </form>
    </div>
  `;

  if (typeof populateAllCountrySelects === "function") {
    populateAllCountrySelects(box);
  }

  backdrop.classList.add("open");

  const loginForm = document.getElementById("mLoginForm");
  const regForm = document.getElementById("mRegForm");
  const tabLogin = document.getElementById("rsTabLogin");
  const tabRegister = document.getElementById("rsTabRegister");
  const heading = document.getElementById("rsAuthHeading");

  function setAuthMode(mode) {
    const isReg = mode === "register";
    loginForm.style.display = isReg ? "none" : "block";
    regForm.style.display = isReg ? "block" : "none";
    tabLogin.classList.toggle("active", !isReg);
    tabRegister.classList.toggle("active", isReg);
    if (heading) {
      heading.textContent = isReg ? "Create Account" : "Sign In";
    }
  }

  tabLogin?.addEventListener("click", () => setAuthMode("login"));
  tabRegister?.addEventListener("click", () => setAuthMode("register"));
  document.getElementById("rsGoRegister")?.addEventListener("click", () => setAuthMode("register"));
  document.getElementById("rsGoLogin")?.addEventListener("click", () => setAuthMode("login"));

  box.querySelectorAll("[data-toggle-pass]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetInput = document.getElementById(btn.dataset.togglePass);
      if (!targetInput) return;
      const show = targetInput.type === "password";
      targetInput.type = show ? "text" : "password";
      btn.textContent = show ? "Hide" : "Show";
    });
  });

  document.getElementById("modalCloseX")?.addEventListener("click", () => {
    box.classList.remove("rs-auth-modal-box");
    closeModal();
  });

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
    box.classList.remove("rs-auth-modal-box");
    closeModal();
    switchToMainPage();
    showToast(`Welcome ${state.session.name}`);
  };

  const handleRegister = (code, rawPhone, pass, confirmPass, customerName) => {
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

    if (pass !== confirmPass) {
      showToast("Password and Confirm Password do not match.");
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
    box.classList.remove("rs-auth-modal-box");
    closeModal();
    switchToMainPage();
    showToast(`Registered & welcome ${cleanName}`);
  };

  loginForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleLogin(
      document.getElementById("mLoginCode").value,
      document.getElementById("mLoginPhone").value,
      document.getElementById("mLoginPass").value
    );
  });

  regForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleRegister(
      document.getElementById("mRegCode").value,
      document.getElementById("mRegPhone").value,
      document.getElementById("mRegPass").value,
      document.getElementById("mRegConfirmPass").value,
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
    <div style="background:#cbd5e1; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
      <h3 style="font-size:19px; font-weight:700; margin:0 auto;">Account Details</h3>
      <button type="button" id="modalCloseX" style="background:none; border:none; font-size:22px; cursor:pointer;">&times;</button>
    </div>
    <div style="padding:22px;">
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:18px 24px; margin-bottom:22px;">
        <div>
          <div style="font-size:12px; color:#4b5563;">Available Balance</div>
          <div style="font-size:17px; font-weight:700;">${bal.toFixed(2)} taka</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Daily Profit</div>
          <div style="font-size:17px; font-weight:700;">${profit.toFixed(2)} taka</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Out of funds</div>
          <div style="font-size:17px; font-weight:700;">${outAmt.toFixed(2)} taka</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Current Digging Order</div>
          <div style="font-size:17px; font-weight:700;">${state.completedStep} / ${state.targetCount}</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Test Credit</div>
          <div style="font-size:17px; font-weight:700;">${creditAmt.toLocaleString("en-US", { minimumFractionDigits: 2 })} taka</div>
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
              <div style="font-size:12px; color:#4b5563;">Confirmed &bull; Commission: +${roundMoney(o.reward).toFixed(2)} taka</div>
            </div>
          `
        )
        .join("")
    : `<p style="font-size:13px; color:#6b7280;">No order records yet.</p>`;

  openModal(`
    <div style="background:#cbd5e1; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
      <h3 style="font-size:19px; font-weight:700; margin:0 auto;">Order Record</h3>
      <button type="button" id="modalCloseX" style="background:none; border:none; font-size:22px; cursor:pointer;">&times;</button>
    </div>
    <div style="padding:20px; max-height:360px; overflow-y:auto;">
      ${rows}
      <button type="button" class="btn btn-navy" id="recCloseBtn" style="width:100%; margin-top:10px;">Close</button>
    </div>
  `);
  document.getElementById("recCloseBtn")?.addEventListener("click", closeModal);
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

  document.querySelectorAll(".menu-row-btn[data-acc]").forEach((row) => {
    row.addEventListener("click", () => {
      if (row.dataset.acc === "checkin") {
        closeDrawer();
        requireLogin(() => switchToSnatchPage("checkin"));
        return;
      }
      document.getElementById(`acc-${row.dataset.acc}`)?.classList.toggle("open");
    });
  });

  document.getElementById("bindAccountForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    state.session.bindMethod = document.getElementById("bindMethod").value;
    state.session.bindAddress = document.getElementById("bindAddress").value.trim();
    addHistory(`Bound ${getPaymentMethodLabel(state.session.bindMethod)}: ${state.session.bindAddress}`);
    syncCustomerDirectoryToFirebase();
    saveLocal();
    renderTopAndDrawer();
    if (state.pageMode === "snatch") renderSnatchDedicatedPage();
    showToast("Collection address saved.");
  });

  document.getElementById("checkInBtn")?.addEventListener("click", () => {
    closeDrawer();
    requireLogin(() => switchToSnatchPage("checkin"));
  });

  document.getElementById("changePassForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.session.loggedIn || !state.session.fullPhone) {
      showToast("Please login first.");
      return;
    }

    const prof = state.userProfilesMap[state.session.fullPhone];
    const currentInput = document.getElementById("currentPassField")?.value || "";
    const newPass = document.getElementById("newPassField")?.value || "";

    if (!prof || prof.password !== currentInput) {
      showToast("Current password is incorrect.");
      return;
    }

    if (newPass.length < 6) {
      showToast("New password must be at least 6 characters.");
      return;
    }

    prof.password = newPass;
    e.target.reset();
    addHistory("Password changed");
    saveLocal();
    showToast("Password updated.");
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

function enhanceControlPanelPayoutsAndBonus() {
  const headings = Array.from(document.querySelectorAll("h1, h2, h3, h4, label, button"));

  // 1. Add Bonus button beside Add Balance button if present in control panel
  const addBalBtn = headings.find((el) => {
    if (el.tagName !== "BUTTON" && !el.classList.contains("btn")) return false;
    const t = (el.textContent || "").trim().toLowerCase();
    return t === "add balance" || t.includes("add balance");
  });

  if (addBalBtn && addBalBtn.parentElement && !document.getElementById("rsAddBonusBtn")) {
    const bonusBtn = document.createElement("button");
    bonusBtn.type = "button";
    bonusBtn.id = "rsAddBonusBtn";
    bonusBtn.className = addBalBtn.className || "btn btn-gold";
    bonusBtn.textContent = "Add Bonus";
    bonusBtn.style.marginLeft = "8px";
    bonusBtn.addEventListener("click", () => {
      const container =
        addBalBtn.closest("form, .card, .panel, section, div") || document.body;
      const phoneInput = container.querySelector(
        "input[type='tel'], input[placeholder*='phone' i], input[name*='phone' i], select[name*='user' i], select[name*='customer' i]"
      );
      const amtInput = container.querySelector(
        "input[type='number'], input[placeholder*='amount' i], input[name*='amount' i]"
      );

      const rawTarget = phoneInput ? String(phoneInput.value || "").trim() : "";
      const phoneKey = normalizePhone(rawTarget);
      const bonusAmt = roundMoney(amtInput ? amtInput.value : 0);

      if (!phoneKey) {
        return showToast("Enter or select customer phone number first.");
      }
      if (!(bonusAmt > 0)) {
        return showToast("Enter a valid bonus amount first.");
      }

      push(ref(db, "user_balance_adjustments"), {
        phone: phoneKey,
        amount: bonusAmt,
        action: "bonus",
        note: "Admin Bonus",
        createdAt: new Date().toISOString()
      })
        .then(() => {
          if (amtInput) amtInput.value = "";
          showToast(`Bonus ${formatTaka(bonusAmt)} added for ${phoneKey}`);
        })
        .catch(() => showToast("Failed to send bonus."));
    });
    addBalBtn.insertAdjacentElement("afterend", bonusBtn);
  }

  // 2. Enhance Pay Out Requests section with Paid/ওকে and Back/Refund buttons
  const payoutHeading = Array.from(document.querySelectorAll("h1, h2, h3, h4, div")).find(
    (el) =>
      el.children.length === 0 &&
      (el.textContent || "").trim().toLowerCase() === "pay out requests"
  );

  if (payoutHeading) {
    const panelContainer =
      payoutHeading.closest(".card, .panel, section") || payoutHeading.parentElement;
    if (panelContainer && !document.getElementById("rsLivePayoutRequestsList")) {
      const liveBox = document.createElement("div");
      liveBox.id = "rsLivePayoutRequestsList";
      liveBox.style.marginTop = "12px";
      payoutHeading.insertAdjacentElement("afterend", liveBox);

      onValue(ref(db, "payouts"), (snap) => {
        const listEl = document.getElementById("rsLivePayoutRequestsList");
        if (!listEl) return;

        if (!snap.exists()) {
          listEl.innerHTML = `<div style="font-size:13px; color:#6b7280; padding:8px 0;">No payout requests found.</div>`;
          return;
        }

        const items = Object.entries(snap.val())
          .map(([id, val]) => ({ id, ...(val || {}) }))
          .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));

        listEl.innerHTML = items
          .map((item) => {
            const status = String(item.status || "Pending");
            const isPending = status.toLowerCase() === "pending";
            const amt = roundMoney(item.amount || 0);
            const phoneDisplay = item.fullPhone || (item.phone ? `+${item.phone}` : "Member");
            const methodDisplay = item.method ? `${item.method}: ${item.address || ""}` : "";

            return `
              <div style="border:1px solid #e5e7eb; border-radius:12px; padding:12px 14px; margin-bottom:10px; background:#ffffff; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                <div>
                  <div style="font-size:15px; font-weight:800; color:#111827;">${formatTaka(amt)}</div>
                  <div style="font-size:12.5px; color:#4b5563; margin-top:2px;">${escapeHtml(phoneDisplay)} ${methodDisplay ? `&bull; ${escapeHtml(methodDisplay)}` : ""}</div>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                  <span style="font-size:12px; font-weight:800; padding:5px 10px; border-radius:999px; background:${
                    status.toLowerCase() === "paid"
                      ? "#dcfce7"
                      : status.toLowerCase() === "refunded"
                        ? "#fef3c7"
                        : "#f1f5f9"
                  }; color:${
                    status.toLowerCase() === "paid"
                      ? "#15803d"
                      : status.toLowerCase() === "refunded"
                        ? "#b45309"
                        : "#475569"
                  };">${escapeHtml(status)}</span>
                  ${
                    isPending
                      ? `
                        <button type="button" data-payout-paid="${escapeHtml(item.id)}" style="background:#16a34a; color:#fff; border:none; border-radius:8px; padding:7px 12px; font-size:12px; font-weight:800; cursor:pointer;">ওকে (Paid)</button>
                        <button type="button" data-payout-back="${escapeHtml(item.id)}" style="background:#0f172a; color:#fff; border:none; border-radius:8px; padding:7px 12px; font-size:12px; font-weight:800; cursor:pointer;">ব্যাক (Refund)</button>
                      `
                      : ""
                  }
                </div>
              </div>
            `;
          })
          .join("");

        listEl.querySelectorAll("[data-payout-paid]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const pid = btn.dataset.payoutPaid;
            const target = items.find((x) => x.id === pid);
            if (!target) return;
            update(ref(db, `payouts/${pid}`), {
              status: "Paid",
              paidAt: new Date().toISOString()
            }).then(() => showToast("Marked as Paid / ওকে"));
          });
        });

        listEl.querySelectorAll("[data-payout-back]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const pid = btn.dataset.payoutBack;
            const target = items.find((x) => x.id === pid);
            if (!target) return;
            const pKey = normalizePhone(target.phone || target.fullPhone);
            const refundAmt = roundMoney(target.amount || 0);

            update(ref(db, `payouts/${pid}`), {
              status: "Refunded",
              refundedAt: new Date().toISOString()
            }).then(() => {
              if (pKey && refundAmt > 0) {
                push(ref(db, "user_balance_adjustments"), {
                  phone: pKey,
                  amount: refundAmt,
                  action: "refund",
                  payoutId: pid,
                  note: "Payout Back Refund",
                  createdAt: new Date().toISOString()
                });
              }
              showToast(`Refunded ${formatTaka(refundAmt)} back to customer balance`);
            });
          });
        });
      });
    }
  }
}

function watchCustomerNotices() {
  const fullPhone = state?.session?.fullPhone || "";
  if (!state?.session?.loggedIn || !fullPhone) return;

  const rawDigits = String(fullPhone).replace(/\D/g, "");
  const normalizedKey = rawDigits.replace(/^0+/, "");
  const candidateKeys = Array.from(new Set([normalizedKey, rawDigits].filter(Boolean)));

  candidateKeys.forEach((pKey) => {
    const noticeRef = ref(db, `customer_notices/${pKey}`);
    onValue(noticeRef, (snap) => {
      if (!snap.exists()) return;
      const notice = snap.val();
      const updatedAt = notice.updatedAt || "";
      const seenKey = `rs_seen_notice_${pKey}`;
      const lastSeen = localStorage.getItem(seenKey) || "";

      if (updatedAt && updatedAt !== lastSeen) {
        localStorage.setItem(seenKey, updatedAt);

        const title = notice.title || "Admin Notice";
        const message = notice.message || "";

        if (typeof showToast === "function") {
          showToast(`${title}: ${message}`);
        }

        const backdrop = document.getElementById("appModal");
        const box = document.getElementById("modalBox");
        if (backdrop && box) {
          box.classList.remove("rs-auth-modal-box");
          box.innerHTML = `
            <div style="padding:18px;">
              <div style="font-size:11px; font-weight:800; letter-spacing:0.6px; text-transform:uppercase; color:#b88a3b; margin-bottom:4px;">Royal Sunstone Jewels</div>
              <h3 style="margin:0 0 10px; font-size:18px; color:#0c172a;">${escapeHtml(title)}</h3>
              <p style="margin:0 0 16px; font-size:14px; line-height:1.5; color:#27272a; white-space:pre-line;">${escapeHtml(message)}</p>
              <button type="button" id="rsCloseNoticeBtn" class="btn btn-navy" style="width:100%;">Got It</button>
            </div>
          `;
          backdrop.classList.add("open");
          document.getElementById("rsCloseNoticeBtn")?.addEventListener("click", () => {
            backdrop.classList.remove("open");
          });
        }

        if (typeof addHistory === "function") {
          addHistory(`Notice: ${title}`);
          if (typeof saveLocal === "function") saveLocal();
        }
      }
    });
  });
}

export function renderAllViews() {
  bindEvents();
  enhanceControlPanelPayoutsAndBonus();
  renderTopAndDrawer();
  watchCustomerNotices();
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
      const map = {};
      if (snap.exists()) {
        const raw = snap.val();
        Object.entries(raw).forEach(([key, val]) => {
          if (!val) return;
          const cleanKey = normalizePhone(val.phone || key);
          if (cleanKey) {
            const parsedSteps = parseStopOrderSteps(val.stopOrderSteps || val.stopOrders || []);
            map[cleanKey] = {
              phone: cleanKey,
              orderCount: Math.max(1, Number(val.orderCount || DEFAULT_BATCH_COUNT)),
              stopBalanceAtOrder: val.stopBalanceAtOrder ? Number(val.stopBalanceAtOrder) : null,
              totalProfit: roundMoney(val.totalProfit ?? DEFAULT_BATCH_PROFIT),
              requiredBalance: roundMoney(val.requiredBalance || 0),
              commissionRatios: Array.isArray(val.commissionRatios) ? val.commissionRatios : null,
              stepPrices: Array.isArray(val.stepPrices) ? val.stepPrices : [],
              stepCommissions: Array.isArray(val.stepCommissions) ? val.stepCommissions : [],
              stopOrderSteps: parsedSteps,
              stopOrderConfigs: normalizeStopOrderMap(
                val.stopOrderConfigs || val[STOP_ORDER_CONFIG_KEY] || {},
                parsedSteps
              ),
              resetStamp: val.resetStamp || "",
              updatedAt: val.updatedAt || ""
            };
          }
        });
      }
      state.assignedOrdersMap = map;
      applyUserOrderAssignment();
      saveLocal();
      renderTopAndDrawer();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();
    });

    const stopApprovalPhoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
    if (stopApprovalPhoneKey) {
      onValue(ref(db, `stop_order_approvals/${stopApprovalPhoneKey}`), (snap) => {
        const val = snap.exists() ? snap.val() : null;
        const stepsMap = val?.releasedSteps && typeof val.releasedSteps === "object"
          ? val.releasedSteps
          : {};
        state.releasedStopSteps = { ...stepsMap };

        if (state.session.loggedIn && state.session.fullPhone && state.userProfilesMap[state.session.fullPhone]) {
          state.userProfilesMap[state.session.fullPhone].releasedStopSteps = { ...stepsMap };
        }

        saveLocal();
        if (state.pageMode === "snatch") {
          renderSnatchDedicatedPage();
        }
      });
    }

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
          addHistory(`Admin Deducted -${amt.toFixed(2)} taka`);
        } else if (adj.action === "bonus") {
          state.session.balance = roundMoney(Number(state.session.balance || 0) + amt);
          addHistory(`Bonus +${amt.toFixed(2)} taka`);
        } else if (adj.action === "refund") {
          state.session.balance = roundMoney(Number(state.session.balance || 0) + amt);
          addHistory(`Pay Out Refund +${amt.toFixed(2)} taka`);
        } else {
          state.session.balance = roundMoney(Number(state.session.balance || 0) + amt);
          addHistory(`Deposit +${amt.toFixed(2)} taka`);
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
const flipPhoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
    if (flipPhoneKey) {
      onValue(ref(db, `golden_flip_boxes/${flipPhoneKey}`), (snap) => {
        if (!snap.exists()) {
          state.activeFlipBox = null;
          return;
        }
        const flipData = snap.val();
        if (!flipData || !flipData.active) {
          state.activeFlipBox = null;
          return;
        }
        const trigId = String(flipData.triggerId || flipData.updatedAt || "");
        if (trigId && state.claimedFlipTriggerIds?.[trigId]) {
          state.activeFlipBox = null;
          return;
        }

        const rawAmounts = Array.isArray(flipData.boxAmounts) && flipData.boxAmounts.length === 3
          ? flipData.boxAmounts
          : [flipData.prizeAmount || 25, flipData.prizeAmount || 20, flipData.prizeAmount || 13];

        state.activeFlipBox = {
          active: true,
          triggerId: trigId,
          boxAmounts: rawAmounts.map((n) => roundMoney(n)),
          triggerAtOrder: flipData.triggerAtOrder ? Number(flipData.triggerAtOrder) : null,
          updatedAt: flipData.updatedAt || ""
        };

        // যদি নির্দিষ্ট কোনো অর্ডার নম্বর ছাড়া (Any Time / Next Order) পাঠানো হয় এবং অর্ডার পেজে থাকা হয়, তবে তৎক্ষণাৎ দেখানো যায়
        if (!state.activeFlipBox.triggerAtOrder && state.pageMode === "snatch" && !state.isProcessingOrder) {
          const nextStepNow = Number(state.completedStep || 0) + 1;
          const matching = consumeMatchingFlipBoxForStep(nextStepNow);
          if (matching) openGoldenFlipBoxModal(matching);
        }
      });
    }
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

function setupRegisterFirstAuthLayout() {
  if (document.querySelector(".rs-auth-modal-box")) return;
  populateAllCountrySelects(document);

  const forms = Array.from(document.querySelectorAll("form")).filter((f) => {
    const hasPassword = Boolean(f.querySelector("input[type='password']"));
    const hasNameInput = Boolean(
      f.querySelector("input[placeholder*='name' i], input[name*='name' i], input[id*='name' i]")
    );
    return hasPassword || hasNameInput;
  });

  if (forms.length < 2) return;

  const modalBox =
    forms[0].closest(".modal, .modal-card, .modal-content, .auth-modal, .dialog, [role='dialog']") ||
    forms[0].parentElement;

  if (!modalBox || modalBox.dataset.authArranged === "1") return;

  const loginForm = forms.find((f) => !f.querySelector("input[placeholder*='name' i], input[name*='name' i], input[id*='name' i]")) || forms[0];
  const registerForm = forms.find((f) => f !== loginForm) || forms[1];

  Array.from(modalBox.children).forEach((child) => {
    const txt = (child.textContent || "").trim();
    if (
      child !== loginForm &&
      child !== registerForm &&
      !child.contains(loginForm) &&
      !child.contains(registerForm) &&
      (txt.includes("Don't have an account") || txt.includes("Already have an account"))
    ) {
      child.style.display = "none";
    }
  });

  const switchBar = document.createElement("div");
  switchBar.style.cssText =
    "margin-top: 14px; padding-top: 12px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 13.5px; color: #374151;";

  function setModalHeading(text) {
    const headings = Array.from(modalBox.querySelectorAll("h1, h2, h3, h4"));
    const mainHeading = headings.find((h) => {
      const t = (h.textContent || "").trim().toLowerCase();
      return t === "login" || t === "register" || t === "sign in";
    }) || headings[0];
    if (mainHeading) mainHeading.textContent = text;
  }

  function showRegisterView() {
    setModalHeading("Register");
    registerForm.style.display = "block";
    loginForm.style.display = "none";
    switchBar.innerHTML = `Already have an account? <button type="button" id="rsSwitchToLogin" style="background:none;border:none;color:#0f172a;font-weight:700;text-decoration:underline;cursor:pointer;padding:0 2px;">Login</button>`;
    document.getElementById("rsSwitchToLogin").onclick = showLoginView;
  }

  function showLoginView() {
    setModalHeading("Login");
    loginForm.style.display = "block";
    registerForm.style.display = "none";
    switchBar.innerHTML = `Don't have an account? <button type="button" id="rsSwitchToRegister" style="background:none;border:none;color:#0f172a;font-weight:700;text-decoration:underline;cursor:pointer;padding:0 2px;">Register</button>`;
    document.getElementById("rsSwitchToRegister").onclick = showRegisterView;
  }

  if (registerForm.parentNode === loginForm.parentNode) {
    registerForm.parentNode.insertBefore(registerForm, loginForm);
  }
  loginForm.parentNode.appendChild(switchBar);
  modalBox.dataset.authArranged = "1";

  showRegisterView();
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
      },
      {
        badge: "FINE GEMSTONES",
        headline: "PURE BRILLIANCE",
        subTop: "AUTHENTIC",
        bigText: "JEWELRY",
        bottomText: "BRACELETS, EARRINGS & PENDANTS",
        desc: "Sophisticated designs made to elevate your signature style.",
        accent: "#fda4af",
        overlay: "linear-gradient(125deg, rgba(28, 14, 24, 0.8), rgba(136, 19, 55, 0.6))",
        bgImage: "./images/product-22.jpg"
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
        overlay: "linear-gradient(125deg, rgba(24, 16, 6, 0.8), rgba(180, 138, 59, 0.6))",
        bgImage: "./images/product-12.jpg"
      },
      {
        badge: "NEW ARRIVAL SPOTLIGHT",
        headline: "ROYAL RINGS",
        subTop: "FRESH DROP",
        bigText: "200 ITEMS",
        bottomText: "SIGNATURE GEMSTONE GALLERY",
        desc: "Explore freshly curated rings and statement pieces.",
        accent: "#f59e0b",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.78), rgba(15, 118, 110, 0.58))",
        bgImage: "./images/product-18.jpg"
      },
      {
        badge: "INSTANT ACCESS",
        headline: "SNATCH READY",
        subTop: "FAST QUEUE",
        bigText: "41 ORDERS",
        bottomText: "SMOOTH & REWARDING WORKFLOW",
        desc: "Confirm orders effortlessly with real-time progress.",
        accent: "#5eead4",
        overlay: "linear-gradient(125deg, rgba(10, 15, 29, 0.82), rgba(12, 74, 110, 0.6))",
        bgImage: "./images/product-31.jpg"
      }
    ]
  },
  {
    dayName: "TUESDAY",
    slides: [
      {
        badge: "TUESDAY VIP DROP",
        headline: "LUXURY EDIT",
        subTop: "UP TO",
        bigText: "50% OFF*",
        bottomText: "EARRINGS, CHAINS & BRACELETS",
        desc: "High-impact Tuesday offers on luminous statement jewelry.",
        accent: "#38bdf8",
        overlay: "linear-gradient(125deg, rgba(15, 23, 42, 0.8), rgba(30, 58, 138, 0.62))",
        bgImage: "./images/product-25.jpg"
      },
      {
        badge: "ARTISAN CRAFTSMANSHIP",
        headline: "RADIANT GOLD",
        subTop: "HAND FINISHED",
        bigText: "ROYALTY",
        bottomText: "WARM TONES & TIMELESS CHARM",
        desc: "Crafted for unforgettable occasions and everyday elegance.",
        accent: "#facc15",
        overlay: "linear-gradient(125deg, rgba(28, 18, 8, 0.8), rgba(146, 64, 14, 0.62))",
        bgImage: "./images/product-37.jpg"
      },
      {
        badge: "EXCLUSIVE CONCIERGE",
        headline: "DIRECT SUPPORT",
        subTop: "24/7 CARE",
        bigText: "VIP HELP",
        bottomText: "INSTANT GUIDANCE & ASSISTANCE",
        desc: "Dedicated support whenever you need help with orders or account.",
        accent: "#a5f3fc",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.8), rgba(107, 17, 27, 0.6))",
        bgImage: "./images/product-45.jpg"
      }
    ]
  },
  {
    dayName: "WEDNESDAY",
    slides: [
      {
        badge: "MIDWEEK SPARKLE",
        headline: "MIDWEEK DEAL",
        subTop: "SAVE UP TO",
        bigText: "40% OFF*",
        bottomText: "NECKLACES & PENDANT SETS",
        desc: "Midweek brilliance designed to brighten your showcase.",
        accent: "#fda4af",
        overlay: "linear-gradient(125deg, rgba(20, 12, 28, 0.8), rgba(136, 19, 55, 0.62))",
        bgImage: "./images/product-40.jpg"
      },
      {
        badge: "GEMSTONE FOCUS",
        headline: "SUNSTONE GLOW",
        subTop: "LUMINOUS",
        bigText: "SHIMMER",
        bottomText: "NATURAL GOLDEN REFLECTIONS",
        desc: "Authentic sunstone beauty paired with refined settings.",
        accent: "#fcd34d",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.78), rgba(180, 138, 59, 0.58))",
        bgImage: "./images/product-52.jpg"
      },
      {
        badge: "DAILY CHECK-IN PERK",
        headline: "STAY ACTIVE",
        subTop: "CONSISTENT",
        bigText: "REWARDS",
        bottomText: "DAILY CHECK-IN & ORDER FLOW",
        desc: "Keep your streak active and enjoy steady daily benefits.",
        accent: "#86efac",
        overlay: "linear-gradient(125deg, rgba(15, 23, 42, 0.8), rgba(22, 101, 52, 0.58))",
        bgImage: "./images/product-64.jpg"
      }
    ]
  },
  {
    dayName: "THURSDAY",
    slides: [
      {
        badge: "THURSDAY SHOWCASE",
        headline: "CROWN SERIES",
        subTop: "UP TO",
        bigText: "30% OFF*",
        bottomText: "BRIDAL & GALA COLLECTIONS",
        desc: "Regal pieces crafted for grand moments and celebrations.",
        accent: "#5eead4",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.78), rgba(15, 118, 110, 0.6))",
        bgImage: "./images/product-58.jpg"
      },
      {
        badge: "HIGHLIGHT COLLECTION",
        headline: "VELVET & GOLD",
        subTop: "PRE-WEEKEND",
        bigText: "EDITION",
        bottomText: "BOLD CONTRAST & LUXURY FEEL",
        desc: "Standout designs with rich depth and polished shine.",
        accent: "#f59e0b",
        overlay: "linear-gradient(125deg, rgba(24, 16, 6, 0.8), rgba(107, 17, 27, 0.62))",
        bgImage: "./images/product-71.jpg"
      },
      {
        badge: "SMART ORDERING",
        headline: "QUICK SNATCH",
        subTop: "SEAMLESS",
        bigText: "EXPERIENCE",
        bottomText: "INSTANT BALANCE & PROFIT VIEW",
        desc: "Track completed orders and daily profit effortlessly.",
        accent: "#93c5fd",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.8), rgba(30, 58, 138, 0.58))",
        bgImage: "./images/product-82.jpg"
      }
    ]
  },
  {
    dayName: "FRIDAY",
    slides: [
      {
        badge: "FRIDAY GOLDEN EVENT",
        headline: "FRIDAY GALA",
        subTop: "UP TO",
        bigText: "55% OFF*",
        bottomText: "ALL SIGNATURE JEWELRY",
        desc: "Our biggest Friday showcase with luminous gemstone deals.",
        accent: "#fcd34d",
        overlay: "linear-gradient(125deg, rgba(28, 18, 8, 0.8), rgba(146, 64, 14, 0.65))",
        bgImage: "./images/product-75.jpg"
      },
      {
        badge: "ROYAL GALLERY",
        headline: "FINE ARTISTRY",
        subTop: "HANDPICKED",
        bigText: "200 PIECES",
        bottomText: "RINGS, NECKLACES & EARRINGS",
        desc: "Browse our full collection crafted with care.",
        accent: "#f59e0b",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.78), rgba(107, 17, 27, 0.6))",
        bgImage: "./images/product-88.jpg"
      },
      {
        badge: "WEEKEND RUSH",
        headline: "GOLD PRIVILEGE",
        subTop: "SPECIAL",
        bigText: "OFFERS*",
        bottomText: "LIMITED TIME FRIDAY HIGHLIGHT",
        desc: "Don't miss today's standout styles and offers.",
        accent: "#fde047",
        overlay: "linear-gradient(125deg, rgba(20, 12, 28, 0.8), rgba(180, 138, 59, 0.6))",
        bgImage: "./images/product-96.jpg"
      }
    ]
  },
  {
    dayName: "SATURDAY",
    slides: [
      {
        badge: "SATURDAY GRAND OFFER",
        headline: "CYBER SPARKLE",
        subTop: "UP TO",
        bigText: "50% OFF*",
        bottomText: "EXCLUSIVE WEEKEND JEWELRY",
        desc: "Eye-catching brilliance and bold offers all Saturday long.",
        accent: "#facc15",
        overlay: "linear-gradient(125deg, rgba(10, 15, 29, 0.82), rgba(184, 138, 59, 0.62))",
        bgImage: "./images/product-90.jpg"
      },
      {
        badge: "SIGNATURE EDIT",
        headline: "ROYAL SUNSTONE",
        subTop: "CRAFTED FOR",
        bigText: "PERFECTION",
        bottomText: "LUMINOUS STONE & MODERN CLASS",
        desc: "Designed for people who love bold, refined elegance.",
        accent: "#38bdf8",
        overlay: "linear-gradient(125deg, rgba(15, 23, 42, 0.8), rgba(30, 58, 138, 0.6))",
        bgImage: "./images/product-105.jpg"
      },
      {
        badge: "VIP SHOWCASE",
        headline: "WEEKEND GLAM",
        subTop: "FEATURED",
        bigText: "COLLECTION",
        bottomText: "INSTANT PREVIEW & ORDER FLOW",
        desc: "Step into the weekend with radiant gemstone pieces.",
        accent: "#fda4af",
        overlay: "linear-gradient(125deg, rgba(28, 14, 24, 0.8), rgba(136, 19, 55, 0.6))",
        bgImage: "./images/product-118.jpg"
      }
    ]
  }
];

let rsHeroTimer = null;
let rsActiveDayIndex = new Date().getDay();
let rsActiveSlideIndex = 0;
let rsIsPaused = false;
let rsIsAnimating = false;

function injectDailySlideshowStyles() {
  if (document.getElementById("rs-daily-slideshow-style")) return;
  const style = document.createElement("style");
  style.id = "rs-daily-slideshow-style";
  style.textContent = `
    .rs-carousel-viewport {
      position: relative;
      width: 100%;
      max-width: 100%;
      min-height: 480px;
      overflow: hidden;
      margin: 0;
      padding: 0;
      background: #0c172a;
    }
    .rs-carousel-track {
      display: flex;
      width: 100%;
      height: 100%;
      min-height: 480px;
      transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
      will-change: transform;
    }
    .rs-carousel-slide {
      position: relative;
      flex: 0 0 100%;
      width: 100%;
      min-height: 480px;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: #ffffff;
      background-size: cover;
      background-position: center;
      padding: 56px 24px;
      overflow: hidden;
    }
    .rs-slide-overlay {
      position: absolute;
      inset: 0;
      z-index: 1;
    }
    .rs-slide-inner {
      position: relative;
      z-index: 2;
      max-width: 1060px;
      width: 100%;
    }
    .rs-slide-badge {
      display: inline-block;
      padding: 5px 14px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 1.8px;
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 255, 255, 0.28);
      margin-bottom: 12px;
      backdrop-filter: blur(4px);
    }
    .rs-slide-headline {
      font-size: clamp(40px, 7.8vw, 88px);
      font-weight: 900;
      line-height: 0.96;
      letter-spacing: -0.02em;
      text-transform: uppercase;
      text-shadow: 0 12px 30px rgba(0, 0, 0, 0.48);
    }
    .rs-slide-offer-block {
      margin-top: 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }
    .rs-slide-subtop {
      font-size: clamp(13px, 1.9vw, 17px);
      font-weight: 800;
      letter-spacing: 3px;
      text-transform: uppercase;
    }
    .rs-slide-big {
      font-size: clamp(46px, 8.2vw, 90px);
      font-weight: 900;
      line-height: 1;
      text-shadow: 0 12px 32px rgba(0, 0, 0, 0.52);
    }
    .rs-slide-bottom {
      margin-top: 6px;
      font-size: clamp(12px, 1.7vw, 15.5px);
      font-weight: 800;
      letter-spacing: 2.2px;
      text-transform: uppercase;
    }
    .rs-slide-desc {
      max-width: 620px;
      margin: 14px auto 22px;
      font-size: 15px;
      color: rgba(255, 255, 255, 0.92);
    }
    .rs-slide-cta-row {
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .rs-slide-btn-gold {
      background: #d4a349;
      color: #ffffff;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 14px;
      cursor: pointer;
    }
    .rs-slide-btn-white {
      background: #ffffff;
      color: #0f172a;
      border: none;
      padding: 12px 22px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 14px;
      cursor: pointer;
    }
    .rs-carousel-dots {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 18px;
      z-index: 5;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
    }
    .rs-slide-dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      border: none;
      background: rgba(255, 255, 255, 0.45);
      cursor: pointer;
      padding: 0;
      transition: all 0.25s ease;
    }
    .rs-slide-dot.active {
      width: 26px;
      background: #ffffff;
    }
  `;
  document.head.appendChild(style);
}

function findFullHeroSection() {
  const headings = Array.from(document.querySelectorAll("h1, h2"));
  const heroHeading = headings.find((h) =>
    (h.textContent || "").toLowerCase().includes("sunstone jewelry")
  );
  if (heroHeading) {
    let el = heroHeading.parentElement;
    while (el && el !== document.body) {
      const rect = el.getBoundingClientRect();
      if (rect.width >= window.innerWidth * 0.85 && rect.height >= 260) {
        return el;
      }
      el = el.parentElement;
    }
    return heroHeading.closest("section") || heroHeading.parentElement;
  }

  const blocks = Array.from(document.querySelectorAll("section, div"));
  return blocks.find((el) => {
    const rect = el.getBoundingClientRect();
    return (
      !el.closest("header, nav") &&
      rect.width >= window.innerWidth * 0.85 &&
      rect.top >= 40 &&
      rect.top < 240 &&
      rect.height >= 260
    );
  });
}

function updateDotsOnly() {
  const dots = document.querySelectorAll("#rsCarouselDots [data-slide-idx]");
  dots.forEach((dot) => {
    const idx = Number(dot.dataset.slideIdx);
    dot.classList.toggle("active", idx === rsActiveSlideIndex);
  });
}

function buildSlideshowTrack() {
  injectDailySlideshowStyles();
  const target = findFullHeroSection();
  if (!target) return;

  const dayTheme = DAILY_SLIDESHOW_THEMES[rsActiveDayIndex % DAILY_SLIDESHOW_THEMES.length];
  const slides = dayTheme.slides;

  let viewport = document.getElementById("rsCarouselViewport");
  if (!viewport) {
    viewport = document.createElement("div");
    viewport.id = "rsCarouselViewport";
    viewport.className = "rs-carousel-viewport";
    target.innerHTML = "";
    target.style.padding = "0";
    target.style.margin = "0";
    target.style.maxWidth = "100%";
    target.style.width = "100%";
    target.appendChild(viewport);

    viewport.addEventListener("mouseenter", () => {
      rsIsPaused = true;
    });
    viewport.addEventListener("mouseleave", () => {
      rsIsPaused = false;
    });
  }

  const renderSlides = [...slides, slides[0]];

  viewport.innerHTML = `
    <div id="rsCarouselTrack" class="rs-carousel-track" style="transform: translateX(-${rsActiveSlideIndex * 100}%);">
      ${renderSlides
        .map(
          (slide) => `
            <div class="rs-carousel-slide" style="background-image: url('${slide.bgImage}');">
              <div class="rs-slide-overlay" style="background: ${slide.overlay};"></div>
              <div class="rs-slide-inner">
                <div class="rs-slide-badge">${slide.badge}</div>
                <div class="rs-slide-headline">${slide.headline}</div>
                <div class="rs-slide-offer-block">
                  <span class="rs-slide-subtop">${slide.subTop}</span>
                  <span class="rs-slide-big" style="color: ${slide.accent};">${slide.bigText}</span>
                  <span class="rs-slide-bottom">${slide.bottomText}</span>
                </div>
                <p class="rs-slide-desc">${slide.desc}</p>
                <div class="rs-slide-cta-row">
                  <button type="button" class="rs-slide-btn-gold rs-shop-trigger">Shop Collection</button>
                  <button type="button" class="rs-slide-btn-white rs-gallery-trigger">Explore Gallery &darr;</button>
                </div>
              </div>
            </div>
          `
        )
        .join("")}
    </div>
    <div id="rsCarouselDots" class="rs-carousel-dots">
      ${slides
        .map(
          (_, i) =>
            `<button type="button" class="rs-slide-dot ${i === rsActiveSlideIndex ? "active" : ""}" data-slide-idx="${i}" aria-label="Slide ${i + 1}"></button>`
        )
        .join("")}
    </div>
  `;

  viewport.querySelectorAll(".rs-shop-trigger").forEach((btn) => {
    btn.onclick = () => {
      const el = document.querySelector("[class*='showcase'], main, #products") || document.body;
      el.scrollIntoView({ behavior: "smooth" });
    };
  });

  viewport.querySelectorAll(".rs-gallery-trigger").forEach((btn) => {
    btn.onclick = () => {
      const el = document.querySelector("[class*='gallery'], [class*='showcase']") || document.body;
      el.scrollIntoView({ behavior: "smooth" });
    };
  });

  viewport.querySelectorAll("[data-slide-idx]").forEach((dot) => {
    dot.addEventListener("click", () => {
      if (rsIsAnimating) return;
      rsActiveSlideIndex = Number(dot.dataset.slideIdx);
      const track = document.getElementById("rsCarouselTrack");
      if (track) {
        track.style.transition = "transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)";
        track.style.transform = `translateX(-${rsActiveSlideIndex * 100}%)`;
      }
      updateDotsOnly();
    });
  });
}

function advanceSlideHorizontal() {
  if (rsIsPaused || rsIsAnimating) return;
  const target = findFullHeroSection();
  if (!target) return;

  const todayIndex = new Date().getDay();
  if (todayIndex !== rsActiveDayIndex) {
    rsActiveDayIndex = todayIndex;
    rsActiveSlideIndex = 0;
    buildSlideshowTrack();
    return;
  }

  let track = document.getElementById("rsCarouselTrack");
  if (!track) {
    buildSlideshowTrack();
    track = document.getElementById("rsCarouselTrack");
    if (!track) return;
  }

  const totalSlides = DAILY_SLIDESHOW_THEMES[rsActiveDayIndex].slides.length;
  const nextIndex = rsActiveSlideIndex + 1;
  rsIsAnimating = true;

  track.style.transition = "transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)";
  track.style.transform = `translateX(-${nextIndex * 100}%)`;

  if (nextIndex >= totalSlides) {
    rsActiveSlideIndex = 0;
    updateDotsOnly();
    setTimeout(() => {
      track.style.transition = "none";
      track.style.transform = "translateX(0%)";
      void track.offsetWidth;
      track.style.transition = "transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)";
      rsIsAnimating = false;
    }, 770);
  } else {
    rsActiveSlideIndex = nextIndex;
    updateDotsOnly();
    setTimeout(() => {
      rsIsAnimating = false;
    }, 770);
  }
}

function startDailyBannerSlideshow(intervalMs = 5000) {
  rsActiveDayIndex = new Date().getDay();
  rsActiveSlideIndex = 0;
  buildSlideshowTrack();

  if (rsHeroTimer) clearInterval(rsHeroTimer);
  rsHeroTimer = setInterval(advanceSlideHorizontal, intervalMs);
}

document.addEventListener("DOMContentLoaded", () => {
  setupRegisterFirstAuthLayout();
  startDailyBannerSlideshow(5000);
});
window.addEventListener("load", () => startDailyBannerSlideshow(5000));
setTimeout(() => startDailyBannerSlideshow(5000), 250);

function consumeMatchingFlipBoxForStep(stepNumber) {
  const flip = state.activeFlipBox;
  if (!flip || !flip.active) return null;

  const trigId = String(flip.triggerId || flip.updatedAt || "");
  if (trigId && state.claimedFlipTriggerIds?.[trigId]) return null;

  if (flip.triggerAtOrder !== null && flip.triggerAtOrder !== undefined) {
    if (Number(flip.triggerAtOrder) !== Number(stepNumber)) {
      return null;
    }
  }

  return { ...flip };
}

function openGoldenFlipBoxModal(flipConfig) {
  const overlay = document.getElementById("goldenFlipBoxOverlay");
  const boxesRow = document.getElementById("rsFlipBoxesRow");
  const titleEl = document.getElementById("rsFlipTitle");
  const subEl = document.getElementById("rsFlipSubtitle");
  const hintEl = document.getElementById("rsFlipPickHint");
  const prizeSheet = document.getElementById("rsFlipPrizeSheet");
  const prizeValEl = document.getElementById("rsFlipPrizeValue");
  const closeBtn = document.getElementById("rsFlipCloseBtn");
  const continueBtn = document.getElementById("rsFlipContinueBtn");

  if (!overlay || !boxesRow || !flipConfig) return;

  const amounts = Array.isArray(flipConfig.boxAmounts) && flipConfig.boxAmounts.length === 3
    ? flipConfig.boxAmounts.map((v) => roundMoney(v))
    : [25, 20, 13];

  const sortedAmounts = [...amounts].sort((a, b) => a - b);
  const lowestAmount = roundMoney(sortedAmounts[0] ?? 0);
  const higherAmounts = sortedAmounts.slice(1);

  let hasPicked = false;

  const formatAmountLabel = (amt) =>
    `৳${Number.isInteger(amt) ? amt : amt.toFixed(2)}`;

  if (titleEl) titleEl.textContent = "Golden Flip Box!";
  if (subEl) subEl.textContent = "Choose Your Golden Flip Box";
  if (hintEl) {
    hintEl.style.display = "block";
    hintEl.textContent = "Pick a box to reveal your reward!";
  }
  if (prizeSheet) prizeSheet.classList.remove("open");

  boxesRow.innerHTML = amounts
    .map(
      (amt, idx) => `
        <button type="button" class="rs-chest-btn" data-flip-idx="${idx}" aria-label="Gift Box ${idx + 1}">
          <div class="rs-chest-visual">
            <span class="rs-chest-glow"></span>
            <span class="rs-chest-coins">🪙✨</span>
            <span class="rs-chest-emoji">🧰</span>
          </div>
          <div class="rs-chest-amount-badge">${formatAmountLabel(amt)}</div>
        </button>
      `
    )
    .join("");

  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");

  const closeFlipOverlay = () => {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
  };

  if (closeBtn) closeBtn.onclick = closeFlipOverlay;
  if (continueBtn) continueBtn.onclick = closeFlipOverlay;

  boxesRow.querySelectorAll("[data-flip-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (hasPicked) return;
      hasPicked = true;

      const pickedIdx = Number(btn.dataset.flipIdx || 0);
      const wonAmount = lowestAmount;

      let higherIdx = 0;
      const displayedAmounts = amounts.map((_, i) => {
        if (i === pickedIdx) return lowestAmount;
        const val = roundMoney(higherAmounts[higherIdx] ?? lowestAmount);
        higherIdx += 1;
        return val;
      });

      const trigId = String(flipConfig.triggerId || flipConfig.updatedAt || "");
      if (trigId) {
        state.claimedFlipTriggerIds[trigId] = true;
      }
      state.activeFlipBox = null;

      const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
      if (phoneKey) {
        update(ref(db, `golden_flip_boxes/${phoneKey}`), {
          active: false,
          claimedAt: new Date().toISOString(),
          claimedAmount: wonAmount,
          claimedBoxIndex: pickedIdx + 1
        }).catch(() => {});
      }

      state.session.balance = roundMoney(Number(state.session.balance || 0) + wonAmount);
      state.dailyProfit = roundMoney(Number(state.dailyProfit || 0) + wonAmount);
      addHistory(`Golden Flip Box (Box #${pickedIdx + 1}): +৳${wonAmount.toFixed(2)}`);

      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();

      boxesRow.querySelectorAll("[data-flip-idx]").forEach((cardBtn, i) => {
        const badgeEl = cardBtn.querySelector(".rs-chest-amount-badge");
        if (badgeEl) {
          badgeEl.textContent = formatAmountLabel(displayedAmounts[i]);
        }
        cardBtn.disabled = true;
        cardBtn.classList.add("reveal-all");
        if (i === pickedIdx) {
          cardBtn.classList.add("opening", "opened", "picked");
        } else {
          cardBtn.classList.add("opened");
          cardBtn.style.opacity = "0.78";
        }
      });

      if (titleEl) titleEl.textContent = "Golden Flip Box!";
      if (subEl) subEl.textContent = "Congratulations!";
      if (hintEl) hintEl.style.display = "none";

      setTimeout(() => {
        if (prizeValEl) {
          prizeValEl.textContent = formatAmountLabel(wonAmount);
        }
        if (prizeSheet) prizeSheet.classList.add("open");
      }, 520);
    });
  });
}