import AsyncHandler from "express-async-handler";
import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import OpenAI from "openai";
import Product from "../models/productModel.js";
import ErrorResponse from "../utils/ErrorResponse.js";
import {
  aggregateComplementarySignals,
  buildCategoryConditions,
  buildKeywordConditions,
  buildKeywordMatchers,
  productMatchesProfiles,
  escapeRegex,
} from "../utils/complementaryMap.js";

// ✅ Load .env figitle if not already loaded
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, "..", ".env") });

const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];

const buildFriendlyFallbackMessage = (userQuery, products) => {
  const trimmedQuery = (userQuery || "").trim().toLowerCase();
  const greeting = pickRandom([
    "Hey there!",
    "Hi friend!",
    "Hello!",
    "Hey stylish soul!",
    "Hi, lovely to see you!",
  ]);

  if (products.length === 0) {
    const clarification = trimmedQuery
      ? `I couldn't spot an exact match for "${userQuery}."`
      : "I couldn't spot an exact match just yet.";
    const followUps = [
      "Could you share a bit more about what you're looking for?",
      "Tell me the vibe or occasion and I'll go hunting again.",
      "Drop a color, style, or budget hint and I'll refresh the list.",
    ];
    return `${greeting} ${clarification} ${pickRandom(followUps)} 😊`;
  }

  const enthusiasm = [
    "I pulled together pieces that feel totally in tune with your style—let me know what catches your eye!",
    "These picks give me major outfit inspiration vibes. Dive in and tell me which one you love!",
    "I handpicked a few standouts that should click with your mood. Ready to explore?",
    "Here are a few curated gems I think you'll vibe with. Want me to shortlist more like these?",
  ];

  const queryNod = trimmedQuery
    ? pickRandom([
        `That "${userQuery}" cue was all I needed.`,
        `Your note about "${userQuery}" really helped me focus.`,
        `I leaned into the "${userQuery}" energy you mentioned.`,
      ])
    : "I tuned into what you like and found a few chic options.";

  return `${greeting} ${queryNod} ${pickRandom(enthusiasm)} ✨`;
};

let cachedOpenAIClient = null;

const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ OPENAI_API_KEY not found. Falling back to keyword-only recommendations.");
    console.warn("⚠️ Please add OPENAI_API_KEY to your .env file in backendodlo/backend/.env");
    return null;
  }

  // Log that API key is found (but don't expose it)
  if (!cachedOpenAIClient) {
    console.log("✅ OpenAI API key found:", apiKey.substring(0, 7) + "..." + apiKey.substring(apiKey.length - 4));
    console.log("✅ API key length:", apiKey.length);
    try {
      cachedOpenAIClient = new OpenAI({ apiKey });
      console.log("✅ OpenAI client initialized successfully");
    } catch (error) {
      console.error("❌ Failed to initialize OpenAI client:", error.message);
      return null;
    }
  }

  return cachedOpenAIClient;
};

/**
 * Extract keywords and intent from user query using OpenAI
 */
const extractKeywordsWithAI = async (userQuery) => {
  const openai = getOpenAIClient();

  if (!openai) {
    console.warn("⚠️ OPENAI_API_KEY not found in environment variables, using fallback for keyword extraction.");
    const lowerQuery = userQuery.toLowerCase();
    return {
      keywords: userQuery
        .toLowerCase()
        .split(/\s+/)
        .filter((word) => word.length > 2),
      category: null,
      color: null,
      material: null,
      style: null,
    };
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are a product search assistant. Extract key product search terms, categories, colors, materials, and styles from user queries. Return ONLY a JSON object with: keywords (array of search terms), category (if mentioned), color (if mentioned), material (if mentioned), style (if mentioned). Example: {'keywords': ['velvet', 'bed'], 'category': 'furniture', 'material': 'velvet'}",
        },
        {
          role: "user",
          content: userQuery,
        },
      ],
      temperature: 0.3,
      max_tokens: 200,
    });

    const responseText = completion.choices[0]?.message?.content || "{}";
    
    // Try to parse JSON from the response
    let extractedData;
    try {
      // Remove markdown code blocks if present
      const cleanedResponse = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      extractedData = JSON.parse(cleanedResponse);
    } catch (parseError) {
      // Fallback: extract keywords manually from response
      console.warn("Failed to parse OpenAI JSON response, using fallback");
      const lowerQuery = userQuery.toLowerCase();
      extractedData = {
        keywords: userQuery
          .toLowerCase()
          .split(/\s+/)
          .filter((word) => word.length > 2),
        category: null,
        color: null,
        material: null,
      };
    }

    return {
      keywords: extractedData.keywords || [],
      category: extractedData.category || null,
      color: extractedData.color || null,
      material: extractedData.material || null,
      style: extractedData.style || null,
    };
  } catch (error) {
    console.error("OpenAI API Error:", error.message);
    // Fallback: simple keyword extraction
    return {
      keywords: userQuery
        .toLowerCase()
        .split(/\s+/)
        .filter((word) => word.length > 2),
      category: null,
      color: null,
      material: null,
      style: null,
    };
  }
};

/**
 * Search products in MongoDB based on extracted keywords
 */
const searchProducts = async (extractedData) => {
  const { keywords = [], category, color, material, style } = extractedData;

  const keywordSet = new Set(
    [
      ...(keywords || []),
      category,
      color,
      material,
      style,
    ]
      .filter(Boolean)
      .map((keyword) => keyword.toLowerCase())
  );

  const signals = aggregateComplementarySignals(
    {
      keywords: Array.from(keywordSet),
    },
    { allowFallback: true }
  );

  const baseQuery = {
    inStock: true,
  };

  const primaryConditions = [
    ...buildCategoryConditions(signals.primaryCategories),
    ...buildKeywordConditions(signals.primaryKeywords),
  ];

  const complementaryConditions = [
    ...buildCategoryConditions(signals.complementaryCategories),
    ...buildKeywordConditions(signals.complementaryKeywords),
  ];

  const combinedConditions = [...primaryConditions, ...complementaryConditions];

  const executeQuery = async (conditions, limit = 12) => {
    if (!conditions.length) return [];

    return Product.find({
      ...baseQuery,
      $or: conditions,
    })
      .limit(limit)
      .select("name images price description category tags _id originalPrice")
      .lean();
  };

  let products = await executeQuery(combinedConditions, 16);

  const keywordMatchers = buildKeywordMatchers(
    new Set([
      ...Array.from(signals.primaryKeywords),
      ...Array.from(signals.complementaryKeywords),
      ...Array.from(keywordSet),
    ])
  );

  const matchesKeywordSignals = (item) => {
    if (!keywordMatchers.length) return true;

    const text = [item.name, item.description]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (keywordMatchers.some((regex) => regex.test(text))) return true;

    const tagsText = (item.tags || [])
      .map((tag) => tag.toLowerCase())
      .join(" ");
    return keywordMatchers.some((regex) => regex.test(tagsText));
  };

  const uniqueProducts = new Map();

  const profileFilter = signals.activeProfiles?.length
    ? (product) => productMatchesProfiles(product, signals.activeProfiles)
    : () => true;

  products
    .filter(profileFilter)
    .filter(matchesKeywordSignals)
    .forEach((product) => {
      uniqueProducts.set(product._id.toString(), product);
    });

  if (uniqueProducts.size === 0) {
    const fallbackConditions = [];

    keywordSet.forEach((keyword) => {
      const regex = new RegExp(escapeRegex(keyword), "i");
      fallbackConditions.push({ name: { $regex: regex } });
      fallbackConditions.push({ description: { $regex: regex } });
      fallbackConditions.push({ tags: { $elemMatch: { $regex: regex } } });
      fallbackConditions.push({ category: { $regex: regex } });
      fallbackConditions.push({ brand: { $regex: regex } });
    });

    if (fallbackConditions.length) {
      const fallbackProducts = await executeQuery(fallbackConditions, 12);

      fallbackProducts.forEach((product) => {
        if (profileFilter(product)) {
          uniqueProducts.set(product._id.toString(), product);
        }
      });
    }
  }

  if (uniqueProducts.size === 0) {
    const defaultProducts = await Product.find(baseQuery)
      .limit(10)
      .select("name images price description category tags _id originalPrice")
      .lean();
    defaultProducts.forEach((product) => {
      if (profileFilter(product)) {
        uniqueProducts.set(product._id.toString(), product);
      }
    });
  }

  let finalProducts = Array.from(uniqueProducts.values());

  if (extractedData.color) {
    const color = extractedData.color.toLowerCase();
    const colorRegex = new RegExp(`\\b${escapeRegex(color)}\\b`, "i");

    const colorMatches = finalProducts.filter((product) => {
      const text = [product.name, product.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const tagsText = (product.tags || [])
        .map((tag) => tag.toLowerCase())
        .join(" ");

      return colorRegex.test(text) || colorRegex.test(tagsText);
    });

    if (colorMatches.length) {
      finalProducts = colorMatches;
    }
  }

  return finalProducts.slice(0, 12);
};

/**
 * Format products for chatbot response
 */
const formatProductsForChat = (products) => {
  return products.map((product) => {
    const description = product.description || "Product description";
    const shortDescription = description.length > 100 
      ? description.substring(0, 100) + "..." 
      : description;
    
    return {
      name: product.name,
      image: product.images && product.images.length > 0 ? product.images[0] : "",
      price: product.price,
      originalPrice: product.originalPrice || product.price,
      description: shortDescription,
      link: `/product/${product._id}`,
      id: product._id.toString(),
      category: product.category,
    };
  });
};

/**
 * Generate AI response message with product recommendations
 */
const formatProductForPrompt = (product) => {
  const priceLabel =
    typeof product.price === "number"
      ? `PKR ${product.price.toLocaleString()}`
      : `PKR ${product.price}`;

  const shortDescription =
    (product.description || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120) || "No description available.";

  return `${product.name} — ${priceLabel}. ${shortDescription}`;
};

const generateAIResponse = async (userQuery, products) => {
  const openai = getOpenAIClient();

  if (!openai) {
    return buildFriendlyFallbackMessage(userQuery, products);
  }

  try {
    if (products.length === 0) {
      return buildFriendlyFallbackMessage(userQuery, products);
    }

    const productSummaries = products.map(formatProductForPrompt).join("\n");

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: [
            "You are a friendly, human-like shopping assistant inside an e-commerce chat widget.",
            "Instructions:",
            "- Always begin with a short upbeat greeting that includes an emoji, e.g., “Hi 👋” or “Hey there 😊”.",
            "- Reference the user's request in natural language.",
            "- Recommend 2-3 specific products from the provided list by name; you may mention their prices if helpful.",
            "- Highlight relevant styles, colours, materials, or occasions when possible.",
            "- Encourage the user to browse or ask for more options.",
            "- Keep the reply to 2-3 concise sentences. Avoid bullet points and avoid sounding robotic.",
          ].join("\n"),
        },
        {
          role: "user",
          content: [
            `User message: "${userQuery}"`,
            "Recommended products:",
            productSummaries,
            "Craft the chat reply now.",
          ].join("\n\n"),
        },
      ],
      temperature: 0.6,
      max_tokens: 180,
    });

    return (
      completion.choices[0]?.message?.content ||
      "Hi there! 👋 Here are a few products I think you'll love."
    );
  } catch (error) {
    console.error("Error generating AI response:", error.message);
    return buildFriendlyFallbackMessage(userQuery, products);
  }
};

/**
 * Main AI recommendation endpoint
 * POST /api/ai/recommend
 */
export const getAIRecommendations = AsyncHandler(async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return next(new ErrorResponse("Please provide a valid message", 400));
    }

    // Step 1: Extract keywords using OpenAI
    const extractedData = await extractKeywordsWithAI(message);

    // Step 2: Search products in MongoDB
    const products = await searchProducts(extractedData);

    // Step 3: Format products for response
    const formattedProducts = formatProductsForChat(products);

    // Step 4: Generate AI response message
    const aiMessage = await generateAIResponse(message, formattedProducts);

    // Step 5: Return response
    res.status(200).json({
      success: true,
      message: aiMessage,
      products: formattedProducts,
      extractedKeywords: extractedData.keywords,
    });
  } catch (error) {
    console.error("AI Recommendation Error:", error);

    if (error instanceof ErrorResponse) {
      return next(error);
    }

    return next(
      new ErrorResponse(
        error.message || "Failed to get AI recommendations",
        500
      )
    );
  }
});

