// List available Gemini models
import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Load .env
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, ".env") });

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("❌ GEMINI_API_KEY not found");
  process.exit(1);
}

try {
  const genAI = new GoogleGenerativeAI(apiKey);
  console.log("🔄 Fetching available models...\n");
  
  // List models
  const models = await genAI.listModels();
  console.log("✅ Available models:\n");
  
  if (models && models.models) {
    models.models.forEach((model, index) => {
      console.log(`${index + 1}. ${model.name}`);
      console.log(`   Display Name: ${model.displayName || 'N/A'}`);
      console.log(`   Supported Methods: ${model.supportedGenerationMethods?.join(', ') || 'N/A'}`);
      console.log("");
    });
  } else {
    console.log("No models found or unexpected response format");
    console.log("Response:", JSON.stringify(models, null, 2));
  }
} catch (error) {
  console.error("❌ Error listing models:");
  console.error("Error:", error.message);
  console.error("Full error:", error);
}

