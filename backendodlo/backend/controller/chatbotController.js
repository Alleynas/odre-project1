import AsyncHandler from "express-async-handler";
import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { GoogleGenerativeAI } from "@google/generative-ai";
import Product from "../models/productModel.js";
import { escapeRegex } from "../utils/complementaryMap.js";

// ✅ Load .env with explicit path (same as index.js)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, "..", ".env") });

// ✅ Verify API key on startup
const initialApiKey = process.env.GEMINI_API_KEY;
if (initialApiKey) {
  console.log("✅ GEMINI_API_KEY found on startup:", initialApiKey.substring(0, 7) + "..." + initialApiKey.substring(initialApiKey.length - 4));
  if (!initialApiKey.startsWith("AIza")) {
    console.warn("⚠️ WARNING: GEMINI_API_KEY format may be invalid (should start with 'AIza')");
  }
} else {
  console.warn("⚠️ WARNING: GEMINI_API_KEY not found in .env file. Chatbot will not work.");
  console.warn("⚠️ Please add GEMINI_API_KEY to backendodlo/backend/.env");
}

let cachedClient = null;
let cachedApiKey = null; // Track which API key was used to create the client

const getGeminiClient = () => {
  // Reload .env to get latest API key (in case it was updated)
  config({ path: join(__dirname, "..", ".env") });
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ GEMINI_API_KEY missing. Chatbot responses will be unavailable.");
    console.warn("⚠️ Please add GEMINI_API_KEY to your .env file in backendodlo/backend/.env");
    // Clear cache if API key is missing
    cachedClient = null;
    cachedApiKey = null;
    return null;
  }

  // Validate API key format (should start with AIza)
  if (!apiKey.startsWith("AIza")) {
    console.warn("⚠️ GEMINI_API_KEY format appears invalid (should start with 'AIza')");
    console.warn("⚠️ Current key starts with:", apiKey.substring(0, 4));
    console.warn("⚠️ Full key (for debugging):", apiKey);
  }

  // If API key changed or client doesn't exist, recreate it
  if (!cachedClient || cachedApiKey !== apiKey) {
    console.log("🔄 Initializing Gemini client with API key:", apiKey.substring(0, 7) + "..." + apiKey.substring(apiKey.length - 4));
    console.log("✅ API key length:", apiKey.length);
    try {
      cachedClient = new GoogleGenerativeAI(apiKey);
      cachedApiKey = apiKey; // Store the API key that was used
      console.log("✅ GoogleGenerativeAI client initialized successfully");
    } catch (error) {
      console.error("❌ Failed to initialize GoogleGenerativeAI client:", error.message);
      cachedClient = null;
      cachedApiKey = null;
      return null;
    }
  }

  return cachedClient;
};

// Function to clear the cached client (useful when API key errors occur)
const clearGeminiClient = () => {
  console.log("🔄 Clearing cached Gemini client");
  cachedClient = null;
  cachedApiKey = null;
};

const GREETING_RESPONSE_EN =
  "Hey there 👋! I'm Ozlem AI, your personal shopping buddy. How's your day going?";
const GREETING_RESPONSE_AR =
  "مرحباً 👋! أنا أوزليم AI، مساعدك الشخصي للتسوق. كيف حالك اليوم؟";

const GRATITUDE_RESPONSE_EN =
  "You're most welcome! 😊 Would you like me to show matching accessories too?";
const GRATITUDE_RESPONSE_AR =
  "العفو! 😊 هل تريد مني أن أعرض لك الإكسسوارات المطابقة أيضاً؟";

const CONVERSATIONAL_RESPONSE_EN =
  "That's great to hear! 😊 What can I help you find today? I can recommend products, answer questions, or just chat!";
const CONVERSATIONAL_RESPONSE_AR =
  "رائع أن أسمع ذلك! 😊 كيف يمكنني مساعدتك اليوم؟ يمكنني التوصية بالمنتجات أو الإجابة على الأسئلة أو فقط الدردشة!";

// Transliterated Arabic greetings (English letters but Arabic words)
const TRANSLITERATED_ARABIC_GREETINGS = [
  "assalam",
  "assalamu",
  "assalamualaikum",
  "assalam u alaikum",
  "assalamu alaikum",
  "salaam",
  "salam",
  "salamu",
  "salamu alaikum",
  "salam alaikum",
  "merhaba",
  "meraba",
  "marhaba",
  "marhaban",
  "ahlan",
  "ahlan wa sahlan",
  "ahlan wa sahlan",
  "ahlan bik",
  "ahlan biki",
  "ahlan bikum",
  "sabah",
  "sabah al khair",
  "masa",
  "masa al khair",
  "masha allah",
  "inshallah",
  "alhamdulillah",
];

const GREETING_WORDS = [
  "hi",
  "hello",
  "hey",
  "namaste",
  "hola",
  "yo",
  "hiya",
  "wassup",
  "what's up",
  "whats up",
  "sup",
  "greetings",
  "howdy",
  "good morning",
  "good afternoon",
  "good evening",
  // Arabic greetings (actual Arabic script)
  "مرحبا",
  "السلام عليكم",
  "أهلا",
  "أهلاً",
  "هاي",
  // Transliterated Arabic greetings (English letters)
  ...TRANSLITERATED_ARABIC_GREETINGS,
];

const GRATITUDE_WORDS = [
  "thanks",
  "thank you",
  "shukriya",
  "shukria",
  "appreciate",
  "grateful",
  "thanks!",
  // Arabic gratitude
  "شكرا",
  "شكراً",
  "مشكور",
  "الله يعطيك العافية",
];

const CONVERSATIONAL_WORDS = [
  "good",
  "ok",
  "okay",
  "fine",
  "great",
  "nice",
  "cool",
  "alright",
  "sure",
  "yes",
  "yeah",
  "yep",
  "no",
  "nope",
  "maybe",
  "hmm",
  "well",
  "how",
  "hows",
  "doing",
  "going",
];

const COLORS = [
  "black",
  "white",
  "red",
  "blue",
  "green",
  "yellow",
  "pink",
  "purple",
  "orange",
  "brown",
  "silver",
  "gold",
  "beige",
  "navy",
];

const CATEGORY_HINTS = [
  "dress",
  "shirt",
  "top",
  "jeans",
  "trouser",
  "bag",
  "handbag",
  "purse",
  "shoe",
  "sneaker",
  "heel",
  "jacket",
  "coat",
  "scarf",
  "watch",
  "accessory",
  "kurti",
  "lehnga",
  "lehenga",
  "saree",
  "sari",
];

const STOP_WORDS = new Set([
  ...GREETING_WORDS,
  ...GRATITUDE_WORDS,
  "mujhe",
  "chahiye",
  "please",
  "kindly",
  "want",
  "need",
  "show",
  "give",
  "like",
  "some",
  "something",
  "looking",
  "for",
  "me",
  "you",
  "your",
  "day",
  "going",
  "how",
  "are",
  "the",
  "a",
  "an",
  "and",
  "with",
  "more",
  "option",
  "options",
  "find",
  "help",
]);

// Detect if message contains Arabic characters
const isArabic = (message) => {
  // Arabic Unicode range: \u0600-\u06FF
  const arabicRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  return arabicRegex.test(message);
};

// Detect if message contains transliterated Arabic greetings
const isTransliteratedArabic = (message) => {
  const lowerMessage = message.toLowerCase();
  return TRANSLITERATED_ARABIC_GREETINGS.some((greeting) => {
    // Check for exact match or as part of a phrase
    const regex = new RegExp(`\\b${greeting.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    return regex.test(lowerMessage);
  });
};

const extractKeywords = (message) => {
  return (
    message
      .toLowerCase()
      .match(/[a-z\u00c0-\u024f\u0900-\u097f]+/g)
      ?.filter((word) => word.length > 2 && !STOP_WORDS.has(word)) || []
  );
};

const detectColor = (keywords) => {
  return COLORS.find((color) => keywords.includes(color)) || null;
};

const detectCategory = (keywords) => {
  return CATEGORY_HINTS.find((category) => keywords.includes(category)) || null;
};

const fetchProducts = async (keywords) => {
  if (!keywords.length) {
    return Product.find({ inStock: true })
      .limit(6)
      .select("name price originalPrice description images _id category")
      .lean();
  }

  const orConditions = [];
  keywords.forEach((keyword) => {
    const regex = new RegExp(escapeRegex(keyword), "i");
    orConditions.push({ name: { $regex: regex } });
    orConditions.push({ description: { $regex: regex } });
    orConditions.push({ category: { $regex: regex } });
    orConditions.push({ tags: { $elemMatch: { $regex: regex } } });
    orConditions.push({ brand: { $regex: regex } });
  });

  const matched = await Product.find({
    inStock: true,
    ...(orConditions.length ? { $or: orConditions } : {}),
  })
    .limit(8)
    .select("name price originalPrice description images _id category")
    .lean();

  if (matched.length > 0) {
    return matched;
  }

  return Product.find({ inStock: true })
    .limit(6)
    .select("name price originalPrice description images _id category")
    .lean();
};

const buildProductSummary = (products) => {
  return products
    .slice(0, 5)
    .map((product) => {
      const priceLabel =
        typeof product.price === "number"
          ? `PKR ${product.price.toLocaleString()}`
          : `PKR ${product.price}`;
      const description =
        (product.description || "").replace(/\s+/g, " ").trim() ||
        "Stylish and popular with our shoppers.";
      return `${product.name} — ${priceLabel}. ${description.slice(0, 100)}`;
    })
    .join("\n");
};

// Check if message is shopping-related
const isShoppingRelated = (message, keywords) => {
  const lowerMessage = message.toLowerCase();
  const shoppingKeywords = [
    ...CATEGORY_HINTS,
    ...COLORS,
    "buy", "purchase", "shop", "shopping", "product", "products", "item", "items",
    "price", "cost", "discount", "sale", "fashion", "clothing", "wear", "outfit",
    "dress", "shirt", "pants", "shoes", "bag", "accessory", "accessories"
  ];
  
  return shoppingKeywords.some(keyword => 
    lowerMessage.includes(keyword) || keywords.includes(keyword)
  );
};

export const chatWithAI = AsyncHandler(async (req, res) => {
  const userMessage = req.body?.message || "";
  const trimmedMessage = userMessage.trim();

  console.log("🤖 Chatbot received message:", trimmedMessage);

  if (!trimmedMessage) {
    // Default to English greeting if no message
    return res.json({
      reply: GREETING_RESPONSE_EN,
    });
  }

  // Detect language early for greeting responses
  // Check for Arabic script OR transliterated Arabic greetings
  const detectedLanguage = (isArabic(trimmedMessage) || isTransliteratedArabic(trimmedMessage)) ? 'ar' : 'en';

  const lowerMessage = trimmedMessage.toLowerCase();

  const hasGratitude = GRATITUDE_WORDS.some((word) =>
    lowerMessage.includes(word)
  );
  if (hasGratitude) {
    return res.json({ 
      reply: detectedLanguage === 'ar' ? GRATITUDE_RESPONSE_AR : GRATITUDE_RESPONSE_EN 
    });
  }

  // Check for simple conversational words (like "good", "ok", "how are you", etc.)
  const isConversational = CONVERSATIONAL_WORDS.some((word) => {
    // Match whole words only
    const regex = new RegExp(`\\b${word}\\b`, "i");
    return regex.test(lowerMessage);
  });
  
  // Check for common conversational phrases
  const conversationalPhrases = [
    "how are you",
    "how's you",
    "hows you",
    "how you doing",
    "how are things",
    "what's up",
    "whats up",
    "how do you do",
  ];
  const hasConversationalPhrase = conversationalPhrases.some((phrase) =>
    lowerMessage.includes(phrase)
  );
  
  // If message is just a conversational word/phrase (or very short), respond conversationally
  if ((isConversational || hasConversationalPhrase) && trimmedMessage.length <= 20) {
    return res.json({ 
      reply: detectedLanguage === 'ar' ? CONVERSATIONAL_RESPONSE_AR : CONVERSATIONAL_RESPONSE_EN 
    });
  }

  // Check for greetings in both lowercase (for English) and original (for Arabic)
  const hasGreeting = GREETING_WORDS.some((word) =>
    lowerMessage.includes(word) || trimmedMessage.includes(word)
  );
  
  // Strip greeting words and punctuation, then check if message is primarily a greeting
  let strippedGreeting = lowerMessage;
  // First handle multi-word greetings
  const multiWordGreetings = GREETING_WORDS.filter(g => g.includes(' '));
  multiWordGreetings.forEach(greeting => {
    strippedGreeting = strippedGreeting.replace(new RegExp(greeting.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), "gi"), "");
  });
  // Then handle single-word greetings
  strippedGreeting = strippedGreeting
    .replace(
      new RegExp(`\\b(${GREETING_WORDS.filter(g => !g.includes(' ')).join("|")})\\b`, "gi"),
      ""
    )
    .replace(/[!?,.]/g, "")
    .trim();

  // If message contains greeting and after stripping there's very little left (just whitespace/punctuation), treat as greeting
  if (hasGreeting && (strippedGreeting.length === 0 || strippedGreeting.length < 3)) {
    return res.json({ 
      reply: detectedLanguage === 'ar' ? GREETING_RESPONSE_AR : GREETING_RESPONSE_EN 
    });
  }

  // Get Gemini client - required for all non-greeting messages
  const gemini = getGeminiClient();
  if (!gemini) {
    console.error("❌ Gemini client not available - GEMINI_API_KEY missing");
    // Return 200 with error message so frontend doesn't treat it as an error
    return res.json({
      reply:
        "Hi 👋 I'm having trouble reaching my AI brain at the moment. Please make sure GEMINI_API_KEY is configured in the backend .env file. Could you try again in a little while?",
      products: [],
    });
  }

  console.log("✅ Gemini client initialized, proceeding with API call");

  // Use detected language from earlier (already detected above)
  const userLanguage = detectedLanguage;
  const languageReason = isArabic(trimmedMessage) 
    ? 'Arabic script detected' 
    : isTransliteratedArabic(trimmedMessage) 
      ? 'Transliterated Arabic greeting detected' 
      : 'English';
  console.log(`🌐 Detected user language: ${userLanguage === 'ar' ? 'Arabic (Saudi)' : 'English'} - ${languageReason}`);
  
  // Extract keywords and check if it's shopping-related
  const keywords = extractKeywords(trimmedMessage);
  const isShopping = isShoppingRelated(trimmedMessage, keywords);
  
  console.log(`🔍 Query analysis: "${trimmedMessage}"`);
  console.log(`🔍 Extracted keywords:`, keywords);
  console.log(`🔍 Is shopping-related:`, isShopping);
  
  let products = [];
  let productSummary = "";
  let productNames = "";
  let colorHint = null;
  let categoryHint = null;

  // Only fetch products if it's a shopping-related query
  // Wrap in try-catch so product fetching errors don't break the whole flow
  if (isShopping) {
    try {
      colorHint = detectColor(keywords);
      categoryHint = detectCategory(keywords);
      console.log(`🔍 Color hint:`, colorHint);
      console.log(`🔍 Category hint:`, categoryHint);
      products = await fetchProducts(keywords);
      productSummary = buildProductSummary(products);
      productNames = products.slice(0, 3).map((p) => p.name).join(", ");
      console.log(`✅ Fetched ${products.length} products for query: "${trimmedMessage}"`);
      if (products.length > 0) {
        console.log(`📦 Sample products:`, products.slice(0, 2).map(p => p.name));
      }
    } catch (productError) {
      console.error("❌ Error fetching products:", productError);
      console.error("❌ Product error stack:", productError.stack);
      // Continue without products - we'll still try to get AI response
      products = [];
    }
  }

  // Build system prompt - ChatGPT-like for general questions, shopping-focused for product queries
  let systemPrompt;
  let userPrompt;

  // Language-specific instructions
  const languageInstruction = userLanguage === 'ar' 
    ? "IMPORTANT: The user is writing in Arabic (Saudi Arabic). You MUST respond entirely in Arabic. Use Saudi Arabic dialect when appropriate. Write all your responses in Arabic script."
    : "IMPORTANT: The user is writing in English. Respond in English.";

  if (isShopping) {
    // Shopping mode: Include product recommendations
    systemPrompt = [
      "You are Ozlem AI, a warm, helpful AI assistant for an e-commerce fashion store.",
      "You can help with shopping questions AND general questions - be versatile like ChatGPT.",
      "For shopping questions: recommend products from the provided list naturally.",
      "For general questions: answer helpfully and conversationally like ChatGPT.",
      "Keep responses natural, friendly, and conversational. Use emojis when appropriate.",
      languageInstruction,
      "Be concise but thorough - aim for 2-4 sentences for most responses.",
    ].join("\n");

    userPrompt = [
      `User message: "${trimmedMessage}"`,
      `Detected colour hint: ${colorHint || "none"}`,
      `Detected category hint: ${categoryHint || "none"}`,
      products.length > 0 
        ? `Available products:\n${productSummary}`
        : userLanguage === 'ar' 
          ? "لا توجد منتجات محددة تطابق هذا الاستعلام، لكن يمكنك المساعدة في نصائح الموضة العامة."
          : "No specific products match this query, but you can still help with general fashion advice.",
      productNames
        ? userLanguage === 'ar'
          ? `يمكنك ذكر هذه المنتجات إذا كانت ذات صلة: ${productNames}.`
          : `You can mention these products if relevant: ${productNames}.`
        : "",
      userLanguage === 'ar'
        ? "قم بإنشاء رد مفيد وطبيعي. إذا كان سؤالاً عن التسوق، فقم بتوصية المنتجات. إذا كان سؤالاً عاماً، فأجب عليه مثل ChatGPT."
        : "Craft a helpful, natural response. If it's a shopping question, recommend products. If it's a general question, answer it like ChatGPT would.",
    ].filter(Boolean).join("\n\n");
  } else {
    // General ChatGPT mode: Answer any question
    systemPrompt = [
      "You are Ozlem AI, a helpful and friendly AI assistant.",
      "You can answer any question the user asks - be like ChatGPT.",
      "You're knowledgeable, conversational, and helpful.",
      "Answer questions accurately and in a friendly tone.",
      "Use emojis when appropriate to make responses more engaging.",
      languageInstruction,
      "Be concise but thorough - provide helpful, complete answers.",
    ].join("\n");

    userPrompt = userLanguage === 'ar'
      ? `سؤال المستخدم: "${trimmedMessage}"\n\nأجب على هذا السؤال بشكل مفيد وطبيعي، مثل ChatGPT.`
      : `User question: "${trimmedMessage}"\n\nAnswer this question helpfully and naturally, like ChatGPT would.`;
  }

  try {
    console.log("📡 Calling Gemini API...");
    console.log("🔑 Using API key:", process.env.GEMINI_API_KEY?.substring(0, 10) + "...");
    
    // Combine system prompt and user prompt for Gemini
    // Gemini handles system instructions in the prompt itself
    const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;
    
    console.log("📝 Full prompt length:", fullPrompt.length);
    
    // Use gemini-pro (most widely available model)
    // Try simpler format first
    let model;
    let result;
    let response;
    let reply;
    
    // Get model - try gemini-pro first (most compatible), then try newer models
    let modelName = "gemini-pro";
    let lastError = null;
    
    // Try different model names - try latest versions first
    // Updated model names for 2024/2025
    const modelNamesToTry = [
      "gemini-1.5-flash",
      "gemini-1.5-pro",
      "gemini-pro",
      "gemini-1.5-flash-latest",
      "gemini-1.5-pro-latest"
    ];
    
    for (const tryModelName of modelNamesToTry) {
      try {
        console.log(`🔄 Attempting to use model: ${tryModelName}`);
        
        // Use the correct format for @google/generative-ai v0.24.1
        // Model name must be in an object: { model: 'name' }
        model = gemini.getGenerativeModel({
          model: tryModelName,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        });
        
        // Try to generate content with timeout
        console.log(`📤 Sending request to ${tryModelName}...`);
        const generatePromise = model.generateContent(fullPrompt);
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error("Request timeout after 30 seconds")), 30000)
        );
        
        result = await Promise.race([generatePromise, timeoutPromise]);
        modelName = tryModelName;
        console.log(`✅ Successfully using model: ${modelName}`);
        break; // Success, exit loop
      } catch (modelError) {
        lastError = modelError;
        const errorMsg = modelError.message?.toLowerCase() || "";
        const errorDetails = modelError.toString();
        console.warn(`⚠️ Model ${tryModelName} failed:`);
        console.warn(`   Message:`, errorMsg.substring(0, 200));
        console.warn(`   Details:`, errorDetails.substring(0, 300));
        
        // Log more details if available
        if (modelError.response) {
          console.warn(`   Response status:`, modelError.response.status);
          if (modelError.response.data) {
            console.warn(`   Response data:`, JSON.stringify(modelError.response.data, null, 2));
          }
        }
        if (modelError.cause) {
          console.warn(`   Cause:`, modelError.cause);
        }
        
        // Check if it's an API key error - if so, don't try other models
        if (errorMsg.includes("api key") || errorMsg.includes("api_key_invalid") || 
            errorMsg.includes("authentication") || errorMsg.includes("401") ||
            modelError.status === 401 || modelError.response?.status === 401) {
          console.error(`❌ API key authentication error detected. Stopping model attempts.`);
          throw modelError;
        }
        
        // If this is the last model to try, throw the error
        if (tryModelName === modelNamesToTry[modelNamesToTry.length - 1]) {
          console.error(`❌ All models failed. Last error:`, errorDetails);
          throw modelError;
        }
        // Otherwise, continue to next model
        continue;
      }
    }
    
    // If we get here without a result, throw the last error
    if (!result) {
      throw lastError || new Error("Failed to initialize any Gemini model");
    }
    response = result.response;
    console.log("📥 Response received, type:", typeof response);
    console.log("📥 Response keys:", Object.keys(response || {}));
    
    // Get text from response - handle different response formats
    reply = null;
    
    try {
      // Method 1: Try response.text() as function (async or sync)
      if (response && typeof response.text === 'function') {
        try {
          const textResult = response.text();
          // Check if it's a promise
          if (textResult && typeof textResult.then === 'function') {
            reply = await textResult;
          } else {
            reply = textResult;
          }
          if (reply) reply = reply.trim();
        } catch (textFuncError) {
          console.warn("⚠️ response.text() call failed:", textFuncError.message);
        }
      }
      
      // Method 2: Try response.text as string
      if (!reply && response && typeof response.text === 'string') {
        reply = response.text.trim();
      }
      
      // Method 3: Try to get from candidates (most reliable)
      if (!reply && response) {
        const candidates = response.candidates || [];
        if (candidates.length > 0) {
          const candidate = candidates[0];
          if (candidate.content) {
            const parts = candidate.content.parts || [];
            reply = parts.map(p => {
              if (typeof p === 'string') return p;
              if (p && p.text) return p.text;
              return '';
            }).join('').trim();
          }
        }
      }
      
      // Method 4: Try direct access
      if (!reply && response && response.text) {
        reply = String(response.text).trim();
      }
      
      // Fallback
      if (!reply) {
        console.warn("⚠️ Could not extract text from response, using fallback");
        reply = "I'm here to help! Could you rephrase your question?";
      }
      
      console.log("✅ Extracted reply, length:", reply.length);
    } catch (textError) {
      console.error("❌ Error extracting text from response:", textError);
      console.error("❌ Error stack:", textError.stack);
      reply = "I'm here to help! Could you rephrase your question?";
    }

    console.log("✅ Gemini API call successful");
    console.log("📝 Reply length:", reply.length);

    // Format products for frontend - add link and image fields
    const formattedProducts = isShopping && products.length > 0
      ? products.slice(0, 6).map((product) => ({
          ...product,
          link: `/product/${product._id}`,
          image: product.images && product.images.length > 0 ? product.images[0] : null,
        }))
      : [];

    return res.json({ 
      reply, 
      products: formattedProducts
    });
  } catch (error) {
    // Log comprehensive error details
    console.error("❌ ========== CHATBOT ERROR ==========");
    console.error("❌ Error message:", error.message);
    console.error("❌ Error code:", error.code);
    console.error("❌ Error status:", error.status);
    console.error("❌ Error type:", error.type);
    console.error("❌ Error name:", error.name);
    
    // API-specific error structure (Gemini/OpenAI)
    if (error.response) {
      console.error("❌ Response status:", error.response.status);
      console.error("❌ Response data:", JSON.stringify(error.response.data, null, 2));
      if (error.response.data?.error) {
        console.error("❌ API error code:", error.response.data.error.code);
        console.error("❌ API error type:", error.response.data.error.type);
        console.error("❌ API error message:", error.response.data.error.message);
      }
    }
    console.error("❌ Full error object:", JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
    console.error("❌ Error stack:", error.stack);
    console.error("❌ ====================================");

    // If we have products but Gemini API failed, return products with a fallback message
    if (isShopping && products && products.length > 0) {
      console.log("✅ Returning products despite API error");
      // Format products for frontend - add link and image fields
      const formattedProducts = products.slice(0, 6).map((product) => ({
        ...product,
        link: `/product/${product._id}`,
        image: product.images && product.images.length > 0 ? product.images[0] : null,
      }));
      return res.json({
        reply: "I found some great products for you! Here are some options that might interest you. 😊",
        products: formattedProducts,
      });
    }

    // Return 200 with error message so frontend handles it gracefully
    // Default to a friendly, human-like message
    let errorMessage = "Oops! Something went wrong, but I'm still here! 😊 Try asking me again in a moment.";
    
    // Check for specific API errors - be more precise
    const errorMsg = error.message?.toLowerCase() || "";
    const errorCode = error.code?.toLowerCase() || "";
    const errorStatus = error.status || error.response?.status;
    const errorData = error.response?.data || {};
    const apiErrorCode = errorData?.error?.code;
    const apiErrorType = errorData?.error?.type;
    const apiErrorMessage = errorData?.error?.message?.toLowerCase() || "";
    
    // Check error details for Gemini API errors
    const errorDetails = error.errorDetails || [];
    
    // Parse error message JSON if it contains structured error info (Gemini errors are often in JSON format)
    let parsedErrorInfo = null;
    let errorReason = null;
    try {
      // Gemini errors often have JSON in the error message
      if (errorMsg.includes('"reason"') || errorMsg.includes('"message"') || errorMsg.includes('ErrorInfo')) {
        // Try to extract JSON array from error message
        const jsonArrayMatch = errorMsg.match(/\[.*\]/);
        if (jsonArrayMatch) {
          const parsed = JSON.parse(jsonArrayMatch[0]);
          if (Array.isArray(parsed) && parsed.length > 0) {
            parsedErrorInfo = parsed[0];
            errorReason = parsed[0].reason || parsed[0].message;
          }
        }
        // Try single object
        const jsonMatch = errorMsg.match(/\{.*\}/);
        if (jsonMatch && !parsedErrorInfo) {
          parsedErrorInfo = JSON.parse(jsonMatch[0]);
          errorReason = parsedErrorInfo.reason || parsedErrorInfo.message;
        }
      }
    } catch (e) {
      // Ignore parse errors
    }
    
    // Check for API key errors - Gemini uses "API_KEY_INVALID" as reason
    const hasExpiredKey = errorMsg.includes("api key expired") || 
                         errorMsg.includes("renew the api key") ||
                         errorDetails.some(detail => detail.message?.toLowerCase().includes("api key expired") || 
                                            detail.message?.toLowerCase().includes("renew the api key")) ||
                         (parsedErrorInfo && parsedErrorInfo.message?.toLowerCase().includes("api key expired"));
    
    const hasInvalidKey = errorMsg.includes("api_key_invalid") || 
                         errorMsg.includes("invalid api key") ||
                         errorMsg.includes("incorrect api key") ||
                         errorMsg.includes("api key not valid") ||
                         errorReason === "API_KEY_INVALID" ||
                         apiErrorCode === "API_KEY_INVALID" ||
                         apiErrorCode === "invalid_api_key" ||
                         apiErrorMessage.includes("invalid api key") ||
                         apiErrorMessage.includes("incorrect api key") ||
                         (parsedErrorInfo && parsedErrorInfo.reason === "API_KEY_INVALID");

    // Expired API key errors - show specific message and clear cache
    if (hasExpiredKey) {
      clearGeminiClient(); // Clear cache so it can be recreated with new key
      errorMessage = "Hi 👋 My API key has expired! 🔑\n\nPlease update your GEMINI_API_KEY in the backend .env file with a new key from:\nhttps://makersuite.google.com/app/apikey\n\nOnce you've updated it, restart the backend server and I'll be back online! ✨";
    }
    // Invalid API key errors - check this BEFORE 404/model errors
    else if (
      errorStatus === 401 ||
      hasInvalidKey ||
      apiErrorCode === "authentication_error" ||
      errorReason === "API_KEY_INVALID"
    ) {
      clearGeminiClient(); // Clear cache on authentication errors
      errorMessage = "Hi 👋 I'm having trouble with my API key. 🔑\n\nPlease check:\n1. Your GEMINI_API_KEY is valid and not expired\n2. The key is correctly set in backendodlo/backend/.env\n3. You've restarted the backend server after updating the key\n\nGet a new API key from: https://makersuite.google.com/app/apikey";
    }
    // Model not found or 404 errors
    else if (
      errorStatus === 404 ||
      errorMsg.includes("not found for api version") ||
      errorMsg.includes("is not found") ||
      apiErrorMessage.includes("not found")
    ) {
      clearGeminiClient(); // Clear cache on model errors
      errorMessage = "Hi 👋 I'm having trouble accessing the Gemini API. Please check:\n1. Your GEMINI_API_KEY is valid\n2. Gemini API is enabled in your Google Cloud Console\n3. Your API key has the correct permissions\n\nYou can get a new API key from: https://makersuite.google.com/app/apikey";
    }
    // Rate limit errors - ONLY if status is 429 or code is explicitly rate_limit_exceeded
    else if (
      errorStatus === 429 ||
      apiErrorCode === "rate_limit_exceeded" ||
      (apiErrorCode === "requests" && apiErrorType === "rate_limit_error") ||
      errorMsg.includes("too many requests") ||
      apiErrorMessage.includes("too many requests")
    ) {
      errorMessage = "I'm just catching my breath 😅 — try again in a few seconds!";
    }
    // Insufficient quota errors
    else if (
      errorMsg.includes("quota") ||
      errorMsg.includes("insufficient") ||
      errorCode === "insufficient_quota" ||
      errorData?.error?.code === "insufficient_quota"
    ) {
      errorMessage = "I've run out of API credits. Please add credits to your Google AI Studio account to continue using the chatbot. 💳";
    }
    // Network/connection errors
    else if (
      errorMsg.includes("network") ||
      errorMsg.includes("connection") ||
      errorMsg.includes("timeout") ||
      errorCode === "ECONNREFUSED" ||
      errorCode === "ETIMEDOUT" ||
      errorCode === "ENOTFOUND"
    ) {
      errorMessage = "I'm having trouble connecting to the AI service. Please check your internet connection and try again. 🌐";
    }
    // Model/request errors - check for Gemini-specific errors
    // Only treat as model error if explicitly about model, not all 400 errors
    else if (
      errorMsg.includes("invalid model") ||
      errorMsg.includes("model not found") ||
      errorMsg.includes("model") && (errorMsg.includes("not available") || errorMsg.includes("deprecated")) ||
      errorData?.error?.type === "invalid_request_error" && (errorMsg.includes("model") || apiErrorMessage.includes("model"))
    ) {
      // Check if it's a Gemini model error
      if (errorMsg.includes("gemini") || errorMsg.includes("model")) {
        errorMessage = "I'm having trouble with the AI model. Please try again in a moment. 🔧";
      } else {
        errorMessage = "There was an issue with the request. Please try rephrasing your question. 🤔";
      }
    }
    // Generic 400 errors (but not model errors) - provide helpful message
    else if (errorStatus === 400 && !errorMsg.includes("model") && !apiErrorMessage.includes("model")) {
      errorMessage = "I didn't quite understand that. Could you rephrase your question? 🤔";
    }
    // Server errors
    else if (errorStatus === 500 || errorStatus === 502 || errorStatus === 503) {
      errorMessage = "The AI service is temporarily unavailable. Please try again in a few moments. ⏳";
    }

    console.error("❌ Returning error message to user:", errorMessage);

    return res.json({
      reply: errorMessage,
      products: [],
    });
  }
});

