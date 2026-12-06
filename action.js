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
  flipBoxesMap: {},
  claimedFlipTriggerIds: [],
  pendingFlipTrigger: null,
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
  }
};

function render3DChestSvg() {
  return `
    <svg class="rs-3d-chest-svg" viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rsWoodBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8b265e" />
          <stop offset="55%" stop-color="#5d143d" />
          <stop offset="100%" stop-color="#360922" />
        </linearGradient>
        <linearGradient id="rsWoodLid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#a83275" />
          <stop offset="60%" stop-color="#6b1747" />
          <stop offset="100%" stop-color="#3f0b28" />
        </linearGradient>
        <linearGradient id="rsMetalBand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e5e7eb" />
          <stop offset="45%" stop-color="#9ca3af" />
          <stop offset="100%" stop-color="#4b5563" />
        </linearGradient>
        <linearGradient id="rsGoldLock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fde047" />
          <stop offset="50%" stop-color="#eab308" />
          <stop offset="100%" stop-color="#a16207" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="90" rx="44" ry="8" fill="rgba(0,0,0,0.45)" />
      <rect x="16" y="46" width="88" height="38" rx="6" fill="url(#rsWoodBody)" stroke="#290518" stroke-width="2.5" />
      <path d="M16 48 Q60 12 104 48 L104 52 L16 52 Z" fill="url(#rsWoodLid)" stroke="#290518" stroke-width="2.5" />
      <rect x="24" y="34" width="10" height="50" fill="url(#rsMetalBand)" />
      <rect x="86" y="34" width="10" height="50" fill="url(#rsMetalBand)" />
      <rect x="16" y="47" width="88" height="7" fill="url(#rsMetalBand)" />
      <circle cx="29" cy="40" r="2.2" fill="#1f2937" />
      <circle cx="91" cy="40" r="2.2" fill="#1f2937" />
      <circle cx="29" cy="76" r="2.2" fill="#1f2937" />
      <circle cx="91" cy="76" r="2.2" fill="#1f2937" />
      <rect x="49" y="42" width="22" height="24" rx="4" fill="url(#rsGoldLock)" stroke="#713f12" stroke-width="2" />
      <circle cx="60" cy="52" r="3.2" fill="#422006" />
      <path d="M58.5 54 L61.5 54 L62.2 60 L57.8 60 Z" fill="#422006" />
    </svg>
  `;
}

function getFlipBoxAmounts(flipConfig) {
  if (Array.isArray(flipConfig?.boxAmounts) && flipConfig.boxAmounts.length === 3) {
    return [
      roundMoney(flipConfig.boxAmounts[0] || 20),
      roundMoney(flipConfig.boxAmounts[1] || 20),
      roundMoney(flipConfig.boxAmounts[2] || 20)
    ];
  }
  const base = Math.max(1, roundMoney(flipConfig?.prizeAmount || 20));
  return [
    roundMoney(base + 5),
    base,
    Math.max(1, roundMoney(base - 7))
  ];
}

function closeGoldenFlipBoxOverlay(markClaimed = false) {
  const overlay = document.getElementById("goldenFlipBoxOverlay");
  if (overlay) {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = "";
  }
  if (markClaimed && state.pendingFlipTrigger?.triggerId) {
    const tId = state.pendingFlipTrigger.triggerId;
    if (!state.claimedFlipTriggerIds.includes(tId)) {
      state.claimedFlipTriggerIds.push(tId);
    }
  }
  state.pendingFlipTrigger = null;
  saveLocal();
}

function showGoldenFlipBoxOverlay(flipConfig, afterOrderStep = null) {
  if (!state.session.loggedIn || !flipConfig || !flipConfig.active) return;
  const triggerId = String(flipConfig.triggerId || `flip_${afterOrderStep || state.completedStep}`);
  if (state.claimedFlipTriggerIds.includes(triggerId)) return;

  const overlay = document.getElementById("goldenFlipBoxOverlay");
  if (!overlay) return;

  const boxAmounts = getFlipBoxAmounts(flipConfig);
  state.pendingFlipTrigger = {
    triggerId,
    boxAmounts,
    afterOrderStep
  };

  overlay.innerHTML = `
    <button type="button" id="rsFlipCloseBtn" class="rs-flip-close-x" aria-label="Close">&times;</button>
    <div class="rs-flip-heading">Golden Flip Box!</div>
    <div id="rsFlipSubText" class="rs-flip-sub">Choose Your Golden Flip Box</div>

    <div id="rs3dBoxesGrid" class="rs-3d-boxes-row">
      ${boxAmounts
        .map(
          (_, idx) => `
            <button type="button" class="rs-3d-chest-btn" data-flip-box-idx="${idx}" aria-label="Gift Box ${idx + 1}">
              <div class="rs-3d-chest-stage">
                ${render3DChestSvg()}
              </div>
              <span class="rs-3d-amount-tag" data-chest-tag="${idx}" style="display:none;"></span>
            </button>
          `
        )
        .join("")}
    </div>

    <div id="rsFlipPickerHint" style="font-size:14px; font-weight:700; color:#f3f4f6;">
      Pick a box to reveal your reward!
    </div>
    <div id="rsFlipResultArea"></div>
  `;

  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");

  document.getElementById("rsFlipCloseBtn")?.addEventListener("click", () => {
    closeGoldenFlipBoxOverlay(false);
  });

  overlay.querySelectorAll("[data-flip-box-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pickedIdx = Number(btn.dataset.flipBoxIdx);
      if (!Number.isFinite(pickedIdx) || pickedIdx < 0 || pickedIdx > 2) return;

      const wonAmount = roundMoney(boxAmounts[pickedIdx] || 0);
      state.session.balance = roundMoney(Number(state.session.balance || 0) + wonAmount);
      state.dailyProfit = roundMoney(Number(state.dailyProfit || 0) + wonAmount);

      if (!state.claimedFlipTriggerIds.includes(triggerId)) {
        state.claimedFlipTriggerIds.push(triggerId);
      }
      state.pendingFlipTrigger = null;

      addHistory(`3D Golden Flip Box Reward: +${formatTaka(wonAmount)}`);
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();

      const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
      if (phoneKey) {
        update(ref(db, `golden_flip_boxes/${phoneKey}`), {
          active: false,
          claimedAt: new Date().toISOString(),
          claimedAmount: wonAmount,
          pickedBoxIndex: pickedIdx + 1
        }).catch(() => {});
      }

      push(ref(db, "golden_flip_claims"), {
        name: state.session.name || "",
        uid: state.session.uid || "UID:2410380",
        fullPhone: state.session.fullPhone || "member",
        pickedBoxIndex: pickedIdx + 1,
        boxAmounts,
        wonAmount,
        afterOrderStep: afterOrderStep || state.completedStep,
        createdAt: new Date().toISOString()
      }).catch(() => {});

      const subEl = document.getElementById("rsFlipSubText");
      if (subEl) subEl.textContent = "Congratulations!";

      const hintEl = document.getElementById("rsFlipPickerHint");
      if (hintEl) hintEl.textContent = "YOU WIN!";

      overlay.querySelectorAll("[data-flip-box-idx]").forEach((cBtn) => {
        const idx = Number(cBtn.dataset.flipBoxIdx);
        cBtn.disabled = true;
        if (idx === pickedIdx) {
          cBtn.classList.add("picked");
        }
        const tag = cBtn.querySelector(`[data-chest-tag="${idx}"]`);
        if (tag) {
          tag.textContent = `৳${Number(boxAmounts[idx] || 0).toLocaleString("en-US")}`;
          tag.classList.toggle("dimmed", idx !== pickedIdx);
          tag.style.display = "inline-block";
        }
      });

      const resultArea = document.getElementById("rsFlipResultArea");
      if (resultArea) {
        resultArea.innerHTML = `
          <div class="rs-flip-result-card">
            <div style="font-size:15px; font-weight:700; color:#e5e7eb; margin-bottom:6px;">Your Prize</div>
            <div style="font-size:34px; font-weight:900; color:#fbbf24; line-height:1.15;">
              ৳${Number(wonAmount).toLocaleString("en-US")}
            </div>
            <button type="button" id="rsFlipContinueBtn" class="rs-flip-continue-btn">Continue</button>
          </div>
        `;
        document.getElementById("rsFlipContinueBtn")?.addEventListener("click", () => {
          closeGoldenFlipBoxOverlay(true);
          showToast(`Golden Flip Box reward ${formatTaka(wonAmount)} added to wallet!`);
        });
      }
    });
  });
}

function maybeTriggerGoldenFlipBoxAfterOrder(completedOrderNum) {
  if (!state.session.loggedIn) return false;
  const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
  if (!phoneKey) return false;

  const flipConfig = state.flipBoxesMap?.[phoneKey];
  if (!flipConfig || !flipConfig.active) return false;

  const triggerId = String(flipConfig.triggerId || "");
  if (triggerId && state.claimedFlipTriggerIds.includes(triggerId)) return false;

  const targetOrder = flipConfig.triggerAtOrder ? Number(flipConfig.triggerAtOrder) : null;
  if (targetOrder && Number(completedOrderNum) !== targetOrder) {
    return false;
  }

  showGoldenFlipBoxOverlay(flipConfig, completedOrderNum);
  return true;
}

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

        const openedFlip = maybeTriggerGoldenFlipBoxAfterOrder(stepNow);
        if (!openedFlip) {
          showToast(
            stepNow === state.targetCount
              ? `All ${state.targetCount} orders completed! Total profit ${roundMoney(state.dailyProfit).toFixed(2)} taka credited to balance.`
              : `Order ${stepNow} / ${state.targetCount} Confirmed! Profit +${rewardAmt.toFixed(2)} taka`
          );
        }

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
    claimedFlipTriggerIds: [],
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
    claimedFlipTriggerIds: Array.isArray(state.claimedFlipTriggerIds) ? state.claimedFlipTriggerIds : [],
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
  state.claimedFlipTriggerIds = Array.isArray(prof.claimedFlipTriggerIds) ? [...prof.claimedFlipTriggerIds] : [];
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
  state.claimedFlipTriggerIds = [];
  state.pendingFlipTrigger = null;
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
  closeGoldenFlipBoxOverlay(false);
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
          <label class="rs-field-label" for="mRegPass">Create Password</label>
          <div class="rs-input-wrap">
            <input type="password" id="mRegPass" class="rs-modern-input" required minlength="6" placeholder="At least 6 characters" />
            <button type="button" class="rs-eye-btn" data-toggle-pass="mRegPass">Show</button>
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

  backdrop.classList.add("open");

  const tabLogin = document.getElementById("rsTabLogin");
  const tabRegister = document.getElementById("rsTabRegister");
  const loginForm = document.getElementById("mLoginForm");
  const regForm = document.getElementById("mRegForm");
  const heading = document.getElementById("rsAuthHeading");

  const activateLoginTab = () => {
    tabLogin?.classList.add("active");
    tabRegister?.classList.remove("active");
    if (loginForm) loginForm.style.display = "block";
    if (regForm) regForm.style.display = "none";
    if (heading) heading.textContent = "Member Sign In";
  };

  const activateRegisterTab = () => {
    tabRegister?.classList.add("active");
    tabLogin?.classList.remove("active");
    if (regForm) regForm.style.display = "block";
    if (loginForm) loginForm.style.display = "none";
    if (heading) heading.textContent = "Create Account";
  };

  document.getElementById("modalCloseX")?.addEventListener("click", () => {
    box.classList.remove("rs-auth-modal-box");
    closeModal();
  });

  tabLogin?.addEventListener("click", activateLoginTab);
  tabRegister?.addEventListener("click", activateRegisterTab);
  document.getElementById("rsGoRegister")?.addEventListener("click", activateRegisterTab);
  document.getElementById("rsGoLogin")?.addEventListener("click", activateLoginTab);

  box.querySelectorAll("[data-toggle-pass]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.togglePass;
      const inp = document.getElementById(targetId);
      if (!inp) return;
      const isHidden = inp.type === "password";
      inp.type = isHidden ? "text" : "password";
      btn.textContent = isHidden ? "Hide" : "Show";
    });
  });

  loginForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = document.getElementById("mLoginCode").value;
    const rawPhone = document.getElementById("mLoginPhone").value;
    const pass = document.getElementById("mLoginPass").value;
    const check = validatePhoneByCountry(code, rawPhone);

    if (!check.valid) {
      return showToast(check.message);
    }

    const fullPhone = buildFullPhone(code, check.clean);
    const existing = state.userProfilesMap[fullPhone];

    if (!existing) {
      return showToast("Account not found. Please register first.");
    }
    if (existing.password && existing.password !== pass) {
      return showToast("Incorrect password.");
    }

    state.session.loggedIn = true;
    state.session.countryCode = code;
    state.session.phone = check.clean;
    state.session.fullPhone = fullPhone;
    state.session.name = existing.name || "Member";

    loadProfileIntoState(fullPhone);
    addHistory("Signed in to account");
    syncCustomerDirectoryToFirebase();
    saveLocal();
    box.classList.remove("rs-auth-modal-box");
    closeModal();
    renderAllViews();
    showToast(`Welcome back, ${state.session.name}!`);
  });

  regForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fullName = String(document.getElementById("mRegName").value || "").trim();
    const code = document.getElementById("mRegCode").value;
    const rawPhone = document.getElementById("mRegPhone").value;
    const pass = document.getElementById("mRegPass").value;
    const check = validatePhoneByCountry(code, rawPhone);

    if (!fullName) {
      return showToast("Please enter your full name.");
    }
    if (!check.valid) {
      return showToast(check.message);
    }

    const fullPhone = buildFullPhone(code, check.clean);

    if (isPhoneAlreadyRegistered(fullPhone, check.clean)) {
      return showToast("This phone number is already registered. Please sign in.");
    }

    state.userProfilesMap[fullPhone] = createFreshProfile(
      fullPhone,
      pass,
      NEW_USER_STARTING_BALANCE,
      fullName
    );
    state.session.loggedIn = true;
    state.session.name = fullName;
    state.session.countryCode = code;
    state.session.phone = check.clean;
    state.session.fullPhone = fullPhone;

    loadProfileIntoState(fullPhone);
    addHistory("Created new member account");
    syncCustomerDirectoryToFirebase();
    saveLocal();
    box.classList.remove("rs-auth-modal-box");
    closeModal();
    renderAllViews();
    showToast(`Account created for ${fullName}!`);
  });
}

function openAccountDetailsModal() {
  const box = document.getElementById("modalBox");
  if (box) box.classList.remove("rs-auth-modal-box");
  openModal(`
    <div style="padding:18px 20px; border-bottom:1px solid #e5e7eb; display:flex; justify-content:space-between; align-items:center;">
      <h3 style="font-size:17px;">Account Details</h3>
      <button type="button" id="modalCloseX" style="background:none; border:none; font-size:22px; cursor:pointer;">&times;</button>
    </div>
    <div style="padding:18px 20px; font-size:14px; line-height:1.7;">
      <div><strong>Member:</strong> ${escapeHtml(state.session.name || state.session.fullPhone || "Guest")}</div>
      <div><strong>UID:</strong> ${escapeHtml(state.session.uid)}</div>
      <div><strong>Phone:</strong> ${escapeHtml(state.session.fullPhone || "Not set")}</div>
      <div><strong>Wallet Balance:</strong> ${roundMoney(state.session.balance).toFixed(2)} taka</div>
      <div><strong>Assigned Orders:</strong> ${state.completedStep} / ${state.targetCount}</div>
      <div><strong>Total Profit:</strong> ${roundMoney(state.dailyProfit).toFixed(2)} / ${roundMoney(state.targetProfit).toFixed(2)} taka</div>
    </div>
  `);
}

function openOrderRecordModal() {
  const box = document.getElementById("modalBox");
  if (box) box.classList.remove("rs-auth-modal-box");
  const rows = state.orders.length
    ? state.orders
        .map(
          (o) => `
            <div style="padding:10px 0; border-bottom:1px solid #eceef2; display:flex; justify-content:space-between; gap:10px;">
              <div>
                <div style="font-weight:700; font-size:13px;">#${o.step} — ${escapeHtml(o.itemName)}</div>
                <div style="font-size:11.5px; color:#6b7280;">${escapeHtml(o.status)}</div>
              </div>
              <div style="font-weight:800; color:#15803d; font-size:13px;">+${Number(o.reward || 0).toFixed(2)} taka</div>
            </div>
          `
        )
        .join("")
    : `<div style="color:#6b7280; font-size:13px;">No confirmed orders yet.</div>`;

  openModal(`
    <div style="padding:18px 20px; border-bottom:1px solid #e5e7eb; display:flex; justify-content:space-between; align-items:center;">
      <h3 style="font-size:17px;">Order Record (${state.orders.length})</h3>
      <button type="button" id="modalCloseX" style="background:none; border:none; font-size:22px; cursor:pointer;">&times;</button>
    </div>
    <div style="padding:16px 20px; max-height:65vh; overflow-y:auto;">${rows}</div>
  `);
}

function openDrawer() {
  if (!state.session.loggedIn) {
    openPhoneAuthModal();
    return;
  }
  state.unreadAdminAlerts = 0;
  renderTopAndDrawer();
  document.getElementById("drawerBackdrop")?.classList.add("open");
  document.getElementById("sideDrawer")?.classList.add("open");
}

function closeDrawer() {
  document.getElementById("drawerBackdrop")?.classList.remove("open");
  document.getElementById("sideDrawer")?.classList.remove("open");
}

function signOutUser() {
  saveLocal();
  resetGuestViewState();
  saveLocal();
  closeDrawer();
  switchToMainPage();
  renderAllViews();
  showToast("Signed out.");
}

export function renderAllViews() {
  loadLocal();
  renderTopAndDrawer();
  renderMainSections();
  if (state.pageMode === "snatch") {
    renderSnatchDedicatedPage();
  }
}

export function initChatListener() {
  document.getElementById("menu3LineBtn")?.addEventListener("click", openDrawer);
  document.getElementById("snatchPageMenuBtn")?.addEventListener("click", openDrawer);
  document.getElementById("closeDrawerBtn")?.addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);

  document.getElementById("topAuthBtn")?.addEventListener("click", () => {
    if (state.session.loggedIn) signOutUser();
    else openPhoneAuthModal();
  });
  document.getElementById("drawerSignOutBtn")?.addEventListener("click", signOutUser);

  document.getElementById("brandHomeBtn")?.addEventListener("click", switchToMainPage);
  document.getElementById("backToStoreBtn")?.addEventListener("click", switchToMainPage);

  const openSnatchQueue = () => {
    if (!state.session.loggedIn) return openPhoneAuthModal();
    closeDrawer();
    switchToSnatchPage("queue");
  };

  document.getElementById("topSnatchBtn")?.addEventListener("click", openSnatchQueue);
  document.getElementById("navSnatchOrdersBtn")?.addEventListener("click", openSnatchQueue);
  document.getElementById("drawerBuyInBtn")?.addEventListener("click", openSnatchQueue);
  document.getElementById("footerSnatchLink")?.addEventListener("click", openSnatchQueue);
  document.getElementById("heroShopNowBtn")?.addEventListener("click", openSnatchQueue);

  document.getElementById("heroScrollDownBtn")?.addEventListener("click", () => {
    document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("drawerPayOutTile")?.addEventListener("click", () => {
    if (!state.session.loggedIn) return openPhoneAuthModal();
    closeDrawer();
    switchToSnatchPage("payout");
  });

  const openContactPage = () => {
    closeDrawer();
    switchToSnatchPage("contact");
  };
  document.getElementById("headerContactBtn")?.addEventListener("click", openContactPage);
  document.getElementById("drawerContactTile")?.addEventListener("click", openContactPage);
  document.getElementById("footerContactLink")?.addEventListener("click", openContactPage);
  document.getElementById("navContactUsBtn")?.addEventListener("click", openContactPage);

  document.getElementById("drawerAccountTile")?.addEventListener("click", () => {
    if (!state.session.loggedIn) return openPhoneAuthModal();
    closeDrawer();
    openAccountDetailsModal();
  });

  document.querySelectorAll(".top-cat-nav button[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.dataset.cat || "All";
      switchToMainPage();
      document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-filter-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.dataset.filterScroll || "All";
      switchToMainPage();
      document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll(".carousel-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      state.slideIndex = Number(dot.dataset.slide || 0);
      renderMainSections();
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

  document.querySelectorAll(".menu-row-btn[data-acc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.acc;
      if (key === "checkin") {
        closeDrawer();
        switchToSnatchPage("checkin");
        return;
      }
      document.getElementById(`acc-${key}`)?.classList.toggle("open");
    });
  });

  document.getElementById("bindAccountForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.session.loggedIn) return openPhoneAuthModal();
    const method = document.getElementById("bindMethod").value;
    const address = document.getElementById("bindAddress").value.trim();
    if (!method || !address) return showToast("Select method and enter account number.");
    state.session.bindMethod = method;
    state.session.bindAddress = address;
    addHistory(`Bound ${getPaymentMethodLabel(method)}: ${address}`);
    syncCustomerDirectoryToFirebase();
    saveLocal();
    renderTopAndDrawer();
    showToast("Payment account bound.");
  });

  document.getElementById("checkInBtn")?.addEventListener("click", () => {
    if (!state.session.loggedIn) return openPhoneAuthModal();
    closeDrawer();
    switchToSnatchPage("checkin");
  });

  document.getElementById("changePassForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.session.loggedIn) return openPhoneAuthModal();
    const fullPhone = state.session.fullPhone;
    const prof = state.userProfilesMap[fullPhone];
    const curVal = document.getElementById("currentPassField").value;
    const newVal = document.getElementById("newPassField").value;
    if (prof?.password && prof.password !== curVal) {
      return showToast("Current password is incorrect.");
    }
    if (prof) prof.password = newVal;
    addHistory("Changed account password");
    saveLocal();
    e.target.reset();
    showToast("Password updated.");
  });

  document.getElementById("newsletterForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("newsletterEmail").value.trim();
    if (!email) return;
    push(ref(db, "newsletter_subscribers"), { email, createdAt: new Date().toISOString() }).catch(() => {});
    e.target.reset();
    showToast("Subscribed to Royal Sunstone updates.");
  });

  document.getElementById("appModal")?.addEventListener("click", (e) => {
    if (e.target.id === "appModal") {
      document.getElementById("modalBox")?.classList.remove("rs-auth-modal-box");
      closeModal();
    }
  });
}

export function initFirebaseSync() {
  onValue(ref(db, "registered_customers"), (snap) => {
    const map = {};
    if (snap.exists()) {
      Object.entries(snap.val()).forEach(([key, val]) => {
        if (!val) return;
        const pKey = normalizePhone(val.phone || key);
        if (pKey) {
          map[pKey] = {
            ...val,
            phone: pKey
          };
        }
      });
    }
    state.remoteCustomersMap = map;
  });

  onValue(ref(db, "golden_flip_boxes"), (snap) => {
    const map = {};
    if (snap.exists()) {
      Object.entries(snap.val()).forEach(([key, val]) => {
        if (!val) return;
        const pKey = normalizePhone(val.phone || key);
        if (pKey) {
          map[pKey] = {
            ...val,
            phone: pKey
          };
        }
      });
    }
    state.flipBoxesMap = map;

    if (state.session.loggedIn) {
      const myPhone = normalizePhone(state.session.fullPhone || state.session.phone);
      const myFlip = myPhone ? map[myPhone] : null;
      if (myFlip && myFlip.active && !myFlip.triggerAtOrder) {
        showGoldenFlipBoxOverlay(myFlip, state.completedStep);
      }
    }
  });

  onValue(ref(db, "products"), (snap) => {
    if (!snap.exists()) return;
    const remoteItems = Object.entries(snap.val()).map(([id, p]) => ({
      id,
      name: p.name || "Royal Sunstone Piece",
      category: p.category || "Rings",
      price: Number(p.price || 0),
      reviews: p.reviews || "1,850 Reviews",
      tag: "NEW",
      image: p.image || FALLBACK_IMG,
      description: p.description || ""
    }));
    if (remoteItems.length) {
      state.products = [...remoteItems, ...DEFAULT_PRODUCTS];
      applyUserOrderAssignment();
      saveLocal();
      renderMainSections();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();
    }
  });

  onValue(ref(db, "support_config"), (snap) => {
    if (!snap.exists()) return;
    const c = snap.val();
    state.supportConfig = {
      telegramUrl: c.telegramUrl || state.supportConfig.telegramUrl,
      whatsappNumber: c.whatsappNumber || state.supportConfig.whatsappNumber
    };
    saveLocal();
    if (state.pageMode === "snatch" && state.snatchSubMode === "contact") {
      renderSnatchDedicatedPage();
    }
  });

  onValue(ref(db, "user_order_assignments"), (snap) => {
    const map = {};
    if (snap.exists()) {
      Object.entries(snap.val()).forEach(([k, v]) => {
        const cleanKey = normalizePhone(k);
        if (cleanKey) map[cleanKey] = v;
      });
    }
    state.assignedOrdersMap = map;
    applyUserOrderAssignment();
    saveLocal();
    renderTopAndDrawer();
    if (state.pageMode === "snatch") renderSnatchDedicatedPage();
  });

  onValue(ref(db, "stop_order_approvals"), (snap) => {
    if (!state.session.loggedIn) return;
    const myPhone = normalizePhone(state.session.fullPhone || state.session.phone);
    if (!myPhone || !snap.exists()) return;

    const data = snap.val();
    const entry = data[myPhone];
    if (entry && entry.releasedSteps && typeof entry.releasedSteps === "object") {
      state.releasedStopSteps = { ...entry.releasedSteps };
      saveLocal();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();
    }
  });

  onValue(ref(db, "user_balance_adjustments"), (snap) => {
    if (!state.session.loggedIn || !snap.exists()) return;
    const myPhone = normalizePhone(state.session.fullPhone || state.session.phone);
    const fullPhone = state.session.fullPhone;
    const prof = fullPhone ? state.userProfilesMap[fullPhone] : null;
    if (!prof) return;

    prof.appliedAdjustmentIds = Array.isArray(prof.appliedAdjustmentIds) ? prof.appliedAdjustmentIds : [];
    let changed = false;

    Object.entries(snap.val()).forEach(([adjId, adj]) => {
      if (!adj || prof.appliedAdjustmentIds.includes(adjId)) return;
      if (normalizePhone(adj.phone) !== myPhone) return;

      const amt = roundMoney(adj.amount || 0);
      if (!(amt > 0)) return;

      if (adj.action === "deduct") {
        state.session.balance = roundMoney(Number(state.session.balance || 0) - amt);
        addHistory(`Admin deducted ${amt.toFixed(2)} taka`);
        showToast(`Admin deducted ${amt.toFixed(2)} taka from balance.`);
      } else if (adj.action === "bonus") {
        state.session.balance = roundMoney(Number(state.session.balance || 0) + amt);
        state.dailyProfit = roundMoney(Number(state.dailyProfit || 0) + amt);
        addHistory(`Admin bonus +${amt.toFixed(2)} taka`);
        showToast(`Bonus +${amt.toFixed(2)} taka added to balance.`);
      } else if (adj.action === "refund") {
        state.session.balance = roundMoney(Number(state.session.balance || 0) + amt);
        addHistory(`Pay Out refunded +${amt.toFixed(2)} taka`);
        showToast(`Pay Out refunded +${amt.toFixed(2)} taka to balance.`);
      } else {
        state.session.balance = roundMoney(Number(state.session.balance || 0) + amt);
        addHistory(`Admin deposited +${amt.toFixed(2)} taka`);
        showToast(`Admin deposited +${amt.toFixed(2)} taka to balance.`);
      }

      prof.appliedAdjustmentIds.push(adjId);
      changed = true;
    });

    if (changed) {
      state.unreadAdminAlerts = Number(state.unreadAdminAlerts || 0) + 1;
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();
    }
  });

  onValue(ref(db, "payouts"), (snap) => {
    if (!state.session.loggedIn || !snap.exists()) return;
    const myPhone = normalizePhone(state.session.fullPhone || state.session.phone);
    const fullPhone = state.session.fullPhone;
    const prof = fullPhone ? state.userProfilesMap[fullPhone] : null;
    if (!prof) return;

    prof.appliedPayoutActions = Array.isArray(prof.appliedPayoutActions) ? prof.appliedPayoutActions : [];
    let changed = false;

    Object.entries(snap.val()).forEach(([pid, p]) => {
      if (!p) return;
      if (normalizePhone(p.phone || p.fullPhone) !== myPhone) return;

      const st = String(p.status || "").toLowerCase();
      if (st === "paid") {
        const marker = `${pid}:paid`;
        if (!prof.appliedPayoutActions.includes(marker)) {
          prof.appliedPayoutActions.push(marker);
          addHistory(`Pay Out approved (ওকে): ${Number(p.amount || 0).toFixed(2)} taka`);
          showToast(`Pay Out of ${Number(p.amount || 0).toFixed(2)} taka approved (ওকে)!`);
          changed = true;
        }
      }
    });

    if (changed) {
      state.unreadAdminAlerts = Number(state.unreadAdminAlerts || 0) + 1;
      saveLocal();
      renderTopAndDrawer();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();
    }
  });

  onValue(ref(db, "customer_notices"), (snap) => {
    if (!state.session.loggedIn || !snap.exists()) return;
    const myPhone = normalizePhone(state.session.fullPhone || state.session.phone);
    const notice = snap.val()[myPhone];
    if (!notice) return;

    const stamp = `${notice.title || ""}|${notice.message || ""}|${notice.updatedAt || ""}`;
    if (state.lastSeenNoticeStamp !== stamp) {
      state.lastSeenNoticeStamp = stamp;
      state.unreadAdminAlerts = Number(state.unreadAdminAlerts || 0) + 1;
      addHistory(`Notice: ${notice.title || "Update"} — ${notice.message || ""}`);
      saveLocal();
      renderTopAndDrawer();
      showToast(`${notice.title || "Notice"}: ${notice.message || ""}`);
    }
  });
}