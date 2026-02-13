// Test script to diagnose Gemini API issues
import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Load .env
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, ".env") });

console.log("🔍 Testing Gemini API...\n");

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("❌ GEMINI_API_KEY not found in .env file");
  process.exit(1);
}

console.log("✅ API Key found:", apiKey.substring(0, 7) + "..." + apiKey.substring(apiKey.length - 4));
console.log("✅ API Key length:", apiKey.length);

if (!apiKey.startsWith("AIza")) {
  console.warn("⚠️ API Key doesn't start with 'AIza' - might be invalid");
}

try {
  console.log("\n🔄 Initializing GoogleGenerativeAI client...");
  const genAI = new GoogleGenerativeAI(apiKey);
  console.log("✅ Client initialized\n");

  // Try different model name formats
  const modelsToTry = [
    "gemini-1.5-flash-latest",
    "gemini-1.5-pro-latest", 
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-pro"
  ];
  
  for (const modelName of modelsToTry) {
    try {
      console.log(`\n🔄 Testing model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      
      console.log("🔄 Calling generateContent...");
      const result = await model.generateContent("Say hello in one sentence");
  const response = result.response;
  
  console.log("✅ Response received");
  console.log("Response type:", typeof response);
  console.log("Response keys:", Object.keys(response));
  
  // Try different ways to get text
  let text = null;
  
  if (typeof response.text === 'function') {
    console.log("📝 response.text is a function, calling it...");
    text = await response.text();
  } else if (typeof response.text === 'string') {
    console.log("📝 response.text is a string");
    text = response.text;
  } else {
    console.log("📝 Trying to get text from candidates...");
    if (response.candidates && response.candidates.length > 0) {
      const candidate = response.candidates[0];
      if (candidate.content && candidate.content.parts) {
        text = candidate.content.parts.map(p => p.text || '').join('');
      }
    }
  }
  
      if (text) {
        console.log(`\n✅ SUCCESS with ${modelName}! Response text:`, text);
        process.exit(0);
      } else {
        console.log(`\n❌ Could not extract text from ${modelName}`);
      }
    } catch (error) {
      console.log(`❌ ${modelName} failed:`, error.message.substring(0, 100));
      continue;
    }
  }
  
  console.log("\n❌ All models failed!");
  
} catch (error) {
  console.error("\n❌ ERROR occurred:");
  console.error("Error name:", error.name);
  console.error("Error message:", error.message);
  console.error("Error code:", error.code);
  console.error("Error status:", error.status);
  if (error.response) {
    console.error("Response status:", error.response.status);
    console.error("Response data:", JSON.stringify(error.response.data, null, 2));
  }
  console.error("Full error:", error);
  process.exit(1);
}

