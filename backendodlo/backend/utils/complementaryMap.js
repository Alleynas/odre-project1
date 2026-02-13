const toLowerSafe = (value) =>
  (value || "")
    .toString()
    .trim()
    .toLowerCase();

export const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const complementaryRelationProfiles = [
  {
    key: "bed",
    triggers: ["bed", "beds", "bedroom", "bed frame", "mattress"],
    primaryCategories: ["bed", "beds", "bedroom furniture", "bed frame"],
    primaryKeywords: ["bed", "beds", "bed frame", "mattress"],
    complementaryCategories: [
      "bedding",
      "bedsheet",
      "bed cover",
      "blanket",
      "pillow",
      "duvet",
      "comforter",
      "nightstand",
      "side table",
      "lamp",
      "bedside",
    ],
    complementaryKeywords: [
      "bed cover",
      "bedsheet",
      "comforter",
      "duvet",
      "blanket",
      "pillow",
      "pillow set",
      "nightstand",
      "side table",
      "lamp",
      "bedside lamp",
      "throw blanket",
      "mattress protector",
    ],
  },
  {
    key: "watch",
    triggers: ["watch", "watches", "smartwatch", "wristwatch", "timepiece"],
    primaryCategories: ["watch", "watches", "smartwatch", "timepiece"],
    primaryKeywords: ["watch", "watches", "smartwatch", "timepiece"],
    complementaryCategories: [
      "bracelet",
      "wallet",
      "perfume",
      "belt",
      "watch box",
      "cufflinks",
    ],
    complementaryKeywords: [
      "bracelet",
      "wallet",
      "card holder",
      "perfume",
      "watch box",
      "watch case",
      "cufflinks",
      "belt",
    ],
  },
  {
    key: "bag",
    triggers: [
      "bag",
      "bags",
      "handbag",
      "hand bag",
      "purse",
      "tote",
      "backpack",
      "clutch",
      "sling bag",
      "crossbody",
      "duffel",
    ],
    primaryCategories: [
      "bag",
      "bags",
      "handbag",
      "hand bag",
      "tote",
      "purse",
      "backpack",
      "clutch",
      "crossbody",
      "duffel",
    ],
    primaryKeywords: [
      "bag",
      "bags",
      "handbag",
      "hand bag",
      "tote",
      "purse",
      "backpack",
      "clutch",
      "crossbody",
      "duffel",
      "sling bag",
      "travel bag",
    ],
    complementaryCategories: [
      "wallet",
      "card holder",
      "keychain",
      "organizer",
      "scarf",
      "cosmetic bag",
      "luggage tag",
    ],
    complementaryKeywords: [
      "wallet",
      "card holder",
      "keychain",
      "key ring",
      "bag organizer",
      "pouch",
      "scarf",
      "luggage tag",
      "bag charm",
    ],
  },
  {
    key: "footwear",
    triggers: [
      "shoe",
      "shoes",
      "footwear",
      "sneaker",
      "sneakers",
      "boot",
      "boots",
      "heel",
      "sandals",
      "loafer",
      "slippers",
    ],
    primaryCategories: [
      "shoe",
      "shoes",
      "footwear",
      "sneaker",
      "sneakers",
      "boot",
      "boots",
      "heel",
      "sandals",
      "loafer",
      "slippers",
    ],
    primaryKeywords: [
      "shoe",
      "shoes",
      "footwear",
      "sneaker",
      "sneakers",
      "boot",
      "boots",
      "heel",
      "heels",
      "sandals",
      "loafer",
      "slippers",
    ],
    complementaryCategories: [
      "socks",
      "shoe care",
      "shoe rack",
      "insole",
      "shoe bag",
      "shoe tree",
    ],
    complementaryKeywords: [
      "socks",
      "shoe polish",
      "shoe care",
      "shoe rack",
      "insole",
      "shoe bag",
      "shoe tree",
      "lace",
      "odor spray",
    ],
  },
  {
    key: "shades",
    triggers: [
      "shade",
      "shades",
      "sunglass",
      "sunglasses",
      "eyewear",
      "goggles",
      "sun glasses",
    ],
    primaryCategories: [
      "sunglass",
      "sunglasses",
      "eyewear",
      "goggles",
      "shades",
    ],
    primaryKeywords: [
      "sunglass",
      "sunglasses",
      "eyewear",
      "goggles",
      "shades",
    ],
    complementaryCategories: [
      "lens cleaner",
      "cleaning kit",
      "sunglass case",
      "hat",
      "cap",
      "strap",
    ],
    complementaryKeywords: [
      "lens cleaner",
      "cleaning kit",
      "glasses case",
      "sunglass case",
      "hat",
      "cap",
      "strap",
      "lens wipe",
    ],
  },
  {
    key: "accessories",
    triggers: [
      "accessory",
      "accessories",
      "jewelry",
      "jewelery",
      "jewellery",
      "hair accessory",
    ],
    primaryCategories: [
      "accessory",
      "accessories",
      "jewelry",
      "jewelery",
      "jewellery",
      "hair accessory",
      "fashion accessories",
    ],
    primaryKeywords: [
      "accessory",
      "accessories",
      "jewelry",
      "jewelery",
      "jewellery",
      "bracelet",
      "necklace",
      "earring",
      "earrings",
      "ring",
      "hair clip",
    ],
    complementaryCategories: [
      "jewelry box",
      "organizer",
      "beauty",
      "makeup",
      "hair care",
      "scarf",
      "perfume",
    ],
    complementaryKeywords: [
      "jewelry box",
      "organizer",
      "ring holder",
      "bracelet stand",
      "hair accessory",
      "scarf",
      "perfume",
      "makeup bag",
    ],
  },
  {
    key: "homewaear",
    triggers: [
      "homewear",
      "home ware",
      "home decor",
      "home decoration",
      "kitchen",
      "dining",
      "tableware",
    ],
    primaryCategories: [
      "homewear",
      "home decor",
      "kitchen",
      "dining",
      "tableware",
      "serveware",
    ],
    primaryKeywords: [
      "homewear",
      "home decor",
      "decor",
      "tableware",
      "kitchen",
      "dining",
      "serveware",
      "storage",
    ],
    complementaryCategories: [
      "cushion",
      "throw",
      "wall art",
      "storage",
      "lighting",
      "kitchen accessory",
      "table linen",
    ],
    complementaryKeywords: [
      "cushion",
      "throw pillow",
      "wall art",
      "vase",
      "organizer",
      "storage",
      "lighting",
      "table runner",
      "placemat",
    ],
  },
  {
    key: "crochet",
    triggers: ["crochet", "crocheted", "knit", "handmade", "knitted"],
    primaryCategories: ["crochet", "handmade", "knit", "craft"],
    primaryKeywords: ["crochet", "handmade", "knit", "knitted", "craft"],
    complementaryCategories: [
      "yarn",
      "hooks",
      "patterns",
      "craft accessories",
      "sewing",
    ],
    complementaryKeywords: [
      "yarn",
      "crochet hook",
      "pattern",
      "craft kit",
      "needle",
      "stitch marker",
      "project bag",
    ],
  },
  {
    key: "phone",
    triggers: ["phone", "smartphone", "iphone", "android"],
    primaryCategories: ["phone", "smartphone"],
    primaryKeywords: ["phone", "smartphone", "iphone", "android"],
    complementaryCategories: [
      "phone accessories",
      "chargers",
      "earbuds",
      "power bank",
      "screen protector",
    ],
    complementaryKeywords: [
      "phone cover",
      "phone case",
      "screen protector",
      "charger",
      "power bank",
      "earbuds",
      "wireless earbuds",
      "charging cable",
    ],
  },
  {
    key: "laptop",
    triggers: ["laptop", "notebook", "macbook"],
    primaryCategories: ["laptop", "notebook", "macbook"],
    primaryKeywords: ["laptop", "notebook", "macbook"],
    complementaryCategories: [
      "laptop bag",
      "mouse",
      "keyboard",
      "headphones",
      "docking station",
    ],
    complementaryKeywords: [
      "laptop bag",
      "sleeve",
      "mouse",
      "keyboard",
      "cooling pad",
      "usb hub",
      "headphones",
      "external drive",
    ],
  },
  {
    key: "dress",
    triggers: ["dress", "gown", "frock"],
    primaryCategories: ["dress", "gown", "frock"],
    primaryKeywords: ["dress", "gown", "frock"],
    complementaryCategories: [
      "earrings",
      "jewelry",
      "heels",
      "handbag",
      "shoes",
    ],
    complementaryKeywords: [
      "earrings",
      "necklace",
      "bracelet",
      "heels",
      "handbag",
      "clutch",
      "scarf",
    ],
  },
  {
    key: "sofa",
    triggers: ["sofa", "couch", "sectional"],
    primaryCategories: ["sofa", "couch", "sectional"],
    primaryKeywords: ["sofa", "couch", "sectional"],
    complementaryCategories: [
      "cushion",
      "throw",
      "coffee table",
      "rug",
      "lamp",
    ],
    complementaryKeywords: [
      "cushion",
      "throw pillow",
      "coffee table",
      "side table",
      "rug",
      "floor lamp",
      "wall art",
    ],
  },
  {
    key: "camera",
    triggers: ["camera", "dslr", "mirrorless"],
    primaryCategories: ["camera", "dslr", "mirrorless"],
    primaryKeywords: ["camera", "dslr", "mirrorless"],
    complementaryCategories: [
      "memory card",
      "tripod",
      "camera bag",
      "lens",
    ],
    complementaryKeywords: [
      "memory card",
      "tripod",
      "camera bag",
      "lens",
      "lens cleaner",
      "gimbal",
      "battery",
    ],
  },
];

const buildRegexList = (values) =>
  Array.from(values || [])
    .map(toLowerSafe)
    .filter(Boolean)
    .map((value) => new RegExp(escapeRegex(value), "i"));

export const aggregateComplementarySignals = (
  {
    products = [],
    keywords = [],
  } = {},
  { allowFallback = true } = {}
) => {
  const textTokens = [];
  const observedCategories = new Set();
  const observedTags = new Set();

  products.forEach((product) => {
    if (!product) return;
    const {
      name,
      category,
      subCategory,
      thirdLevelCategory,
      brand,
      tags = [],
    } = product;

    [name, category, subCategory, thirdLevelCategory, brand, ...tags]
      .filter(Boolean)
      .forEach((token) => textTokens.push(token));

    [category, subCategory, thirdLevelCategory]
      .filter(Boolean)
      .forEach((cat) => observedCategories.add(toLowerSafe(cat)));

    tags.forEach((tag) => observedTags.add(toLowerSafe(tag)));
  });

  keywords
    .filter(Boolean)
    .forEach((keyword) => textTokens.push(keyword));

  const searchCorpus = textTokens
    .map((token) => toLowerSafe(token))
    .filter(Boolean)
    .join(" ");

  const primaryCategories = new Set();
  const primaryKeywords = new Set();
  const complementaryCategories = new Set();
  const complementaryKeywords = new Set();
  const matchedProfiles = new Set();
  const activeProfiles = new Set();

  complementaryRelationProfiles.forEach((profile) => {
    if (
      profile.triggers.some((trigger) =>
        searchCorpus.includes(trigger.toLowerCase())
      )
    ) {
      matchedProfiles.add(profile.key);
      activeProfiles.add(profile);
      profile.primaryCategories?.forEach((cat) =>
        primaryCategories.add(toLowerSafe(cat))
      );
      profile.primaryKeywords?.forEach((keyword) =>
        primaryKeywords.add(toLowerSafe(keyword))
      );
      profile.complementaryCategories?.forEach((cat) =>
        complementaryCategories.add(toLowerSafe(cat))
      );
      profile.complementaryKeywords?.forEach((keyword) =>
        complementaryKeywords.add(toLowerSafe(keyword))
      );
    }
  });

  const normalizedKeywords = new Set(
    keywords.map((keyword) => toLowerSafe(keyword)).filter(Boolean)
  );

  if (matchedProfiles.size === 0) {
    // Fallback to observed categories/keywords when no profile matched
    if (allowFallback) {
      observedCategories.forEach((cat) => primaryCategories.add(cat));
      normalizedKeywords.forEach((keyword) => primaryKeywords.add(keyword));
      observedTags.forEach((tag) => complementaryKeywords.add(tag));
    }
  }

  normalizedKeywords.forEach((keyword) => {
    complementaryKeywords.add(keyword);
  });

  return {
    matchedProfiles: Array.from(matchedProfiles),
    activeProfiles: Array.from(activeProfiles),
    primaryCategories,
    primaryKeywords,
    complementaryCategories,
    complementaryKeywords,
  };
};

export const productMatchesProfiles = (product, profiles = []) => {
  if (!profiles || profiles.length === 0) return false;

  const categoryCandidates = new Set(
    [
      product.category,
      product.subCategory,
      product.thirdLevelCategory,
    ]
      .filter(Boolean)
      .map((value) => toLowerSafe(value))
  );

  const textTokens = new Set(
    [
      product.name,
      product.description,
      ...(product.tags || []),
    ]
      .filter(Boolean)
      .map((value) => toLowerSafe(value))
  );

  return profiles.some((profile) => {
    const primaryMatches = profile.primaryCategories?.some((cat) =>
      categoryCandidates.has(toLowerSafe(cat))
    );

    const complementaryMatches = profile.complementaryCategories?.some((cat) =>
      categoryCandidates.has(toLowerSafe(cat))
    );

    const keywordMatches = profile.complementaryKeywords?.some((keyword) =>
      Array.from(textTokens).some((token) => token.includes(toLowerSafe(keyword)))
    );

    return Boolean(primaryMatches || complementaryMatches || keywordMatches);
  });
};

export const buildCategoryConditions = (values) => {
  const regexList = buildRegexList(values);
  const conditions = [];

  regexList.forEach((regex) => {
    conditions.push({ category: { $regex: regex } });
    conditions.push({ subCategory: { $regex: regex } });
    conditions.push({ thirdLevelCategory: { $regex: regex } });
  });

  return conditions;
};

export const buildKeywordConditions = (values) => {
  const regexList = buildRegexList(values);
  const conditions = [];

  regexList.forEach((regex) => {
    conditions.push({ name: { $regex: regex } });
    conditions.push({ description: { $regex: regex } });
    conditions.push({ tags: { $elemMatch: { $regex: regex } } });
  });

  return conditions;
};

export const buildKeywordMatchers = (values) => buildRegexList(values);
