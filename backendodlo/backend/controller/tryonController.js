import fs from "fs";
import FormData from "form-data";
import path from "path";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8001";
const PYTHON_SERVICE_TIMEOUT = 5000; // 5 seconds timeout

/**
 * Upload user image for try-on processing
 * - Uses local storage only
 * - Forwards to Python service (non-blocking with timeout)
 * - Always returns imageUrl to frontend
 * - Never freezes or blocks the response
 */
export const uploadTryOn = async (req, res) => {
  let tempFilePath = null;
  let filename = null;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "No file uploaded",
        imageUrl: null
      });
    }

    const file = req.file;
    
    // Local file storage
    tempFilePath = file.path;
    filename = file.filename;
    console.log("📁 [UPLOAD] File saved locally:", { tempFilePath, filename });

    // Determine final imageUrl (local storage URL)
    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${filename}`;

    // Forward to Python service (non-blocking with timeout)
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      console.log("📤 [UPLOAD] Forwarding file to Python service...");
      forwardToPythonService(tempFilePath, filename).catch((err) => {
        console.warn("⚠️ [UPLOAD] Python service forward failed (non-critical):", err.message);
      });
    }

    // Always return success with imageUrl immediately
    // Frontend gets response and stops loading
    return res.json({
      success: true,
      imageUrl: imageUrl,
      filename: filename,
      source: "local"
    });

  } catch (error) {
    console.error("❌ Upload error:", error);

    // Clean up temp file on error
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch (cleanupError) {
        console.warn("⚠️ Failed to cleanup temp file:", cleanupError.message);
      }
    }

    // Always return a response so frontend stops loading
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error",
      imageUrl: null
    });
  }
};

/**
 * Forward file to Python service (non-blocking, with timeout)
 * This runs in the background and never blocks the main response
 */
async function forwardToPythonService(filePath, filename) {
  // Only forward if file exists locally
  if (!fs.existsSync(filePath)) {
    console.log("ℹ️ No local file to forward");
    return;
  }

  return new Promise((resolve) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
      console.warn("⏱️ Python service forward timeout");
      resolve(); // Don't reject - this is non-critical
    }, PYTHON_SERVICE_TIMEOUT);

    const formData = new FormData();
    // Python service expects "image" field
    formData.append("image", fs.createReadStream(filePath), filename);

    console.log(`📤 [FORWARD] Forwarding file to Python service: ${filename}`);

    fetch(`${AI_SERVICE_URL}/api/upload`, {
      method: "POST",
      body: formData,
      headers: formData.getHeaders(),
      signal: controller.signal
    })
      .then(async (response) => {
        clearTimeout(timeoutId);
        if (response.ok) {
          const data = await response.json();
          console.log("✅ File forwarded to Python service:", data.filename);
        } else {
          const errorData = await response.json().catch(() => ({}));
          console.warn("⚠️ Python service returned error:", response.status, errorData);
        }
        resolve(); // Always resolve - this is non-critical
      })
      .catch((error) => {
        clearTimeout(timeoutId);
        if (error.name === "AbortError" || error.name === "TimeoutError") {
          console.warn("⏱️ Python service forward timeout");
        } else {
          console.warn("⚠️ Python service forward failed:", error.message);
        }
        resolve(); // Don't reject - this is non-critical
      });
  });
}

/**
 * Run try-on pipeline with uploaded image and garment
 */
export const processTryOn = async (req, res) => {
  try {
    const { filename, item, imageUrl } = req.body;

    console.log("🔍 [PROCESS] Received request:", { filename, item, imageUrl });

    if (!filename && !imageUrl) {
      return res.status(400).json({
        success: false,
        error: "Filename or imageUrl is required"
      });
    }

    // Default garment if not provided
    const garment = item || "dress.png";
    console.log("👗 [PROCESS] Using garment:", garment);

    // Use filename directly (local storage)
    let actualFilename = filename;
    
    // If imageUrl is provided, extract filename from it
    if (imageUrl && !filename) {
      const urlParts = imageUrl.split('/');
      actualFilename = urlParts[urlParts.length - 1];
    }

    console.log("📤 [PROCESS] Sending to Python service:", { filename: actualFilename, garment });

    const formData = new FormData();
    formData.append("filename", actualFilename);
    formData.append("item", garment);

    // Add timeout to Python service call
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    try {
      const response = await fetch(`${AI_SERVICE_URL}/api/tryon`, {
        method: "POST",
        body: formData,
        headers: formData.getHeaders(),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      const data = await response.json();

      console.log("📥 [PROCESS] Python service response:", { status: response.status, data });

      if (!response.ok) {
        console.error("❌ [PROCESS] Python service error:", data);
        return res.status(response.status).json({
          success: false,
          error: data.error || "Try-on processing failed"
        });
      }

      console.log("✅ [PROCESS] Try-on completed successfully:", data.result);

      // Return result with full URL
      res.json({
        success: true,
        result: data.result,
        url: `${AI_SERVICE_URL}${data.url}`,
        localUrl: data.url
      });
    } catch (fetchError) {
      clearTimeout(timeoutId);
      if (fetchError.name === "AbortError") {
        console.error("⏱️ [PROCESS] Timeout error");
        return res.status(504).json({
          success: false,
          error: "Try-on processing timeout. Please try again."
        });
      }
      console.error("❌ [PROCESS] Fetch error:", fetchError);
      throw fetchError;
    }
  } catch (error) {
    console.error("❌ [PROCESS] Try-on processing error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error"
    });
  }
};

/**
 * Get try-on result image
 */
export const getTryOnResult = async (req, res) => {
  try {
    const { name } = req.params;

    // Add timeout to Python service call
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    try {
      const response = await fetch(`${AI_SERVICE_URL}/api/result/${name}`, {
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        return res.status(response.status).json({
          success: false,
          error: "Result not found"
        });
      }

      // Forward the image
      const buffer = await response.arrayBuffer();
      res.setHeader("Content-Type", "image/png");
      res.send(Buffer.from(buffer));
    } catch (fetchError) {
      clearTimeout(timeoutId);
      if (fetchError.name === "AbortError") {
        return res.status(504).json({
          success: false,
          error: "Request timeout"
        });
      }
      throw fetchError;
    }
  } catch (error) {
    console.error("❌ Get result error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error"
    });
  }
};
