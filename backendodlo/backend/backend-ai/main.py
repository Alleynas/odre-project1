from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import openai
import os
import requests
from urllib.parse import urlparse
from dotenv import load_dotenv
from app.pipeline import run_tryon_pipeline

# ✅ Load environment variables from .env file
load_dotenv()

app = FastAPI()

# ✅ Enable CORS for your backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://localhost:3000", "http://127.0.0.1:8080", "http://127.0.0.1:8001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Create directories for uploads and results
UPLOAD_DIR = "uploads"
RESULT_DIR = "results"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(RESULT_DIR, exist_ok=True)

# ✅ Serve static files from uploads directory
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
app.mount("/results", StaticFiles(directory=RESULT_DIR), name="results")

# ✅ Get OpenAI API key from environment variable
openai.api_key = os.getenv("OPENAI_API_KEY", "YOUR_OPENAI_API_KEY")
print(f"🔑 OpenAI API Key loaded: {'✅ Set' if openai.api_key != 'YOUR_OPENAI_API_KEY' else '⚠️  Using default'}")

class RecommendRequest(BaseModel):
    text: str

@app.get("/")
def root():
    return {
        "message": "AI Service is running!", 
        "endpoints": [
            "/ai/recommend", 
            "/ai/tryon",
            "/api/upload",
            "/api/tryon",
            "/api/result/{name}"
        ]
    }

@app.post("/ai/recommend")
def generate_recommendations(req: RecommendRequest):
    try:
        print(f"📝 Generating recommendations for: {req.text}")
        
        # Check if OpenAI API key is set
        if openai.api_key == "YOUR_OPENAI_API_KEY":
            print("⚠️  OpenAI API key not set, returning mock data")
            return {"embedding": [0.1] * 1536, "warning": "Using mock data - Set OPENAI_API_KEY env variable"}
        
        # Create embeddings from product text
        resp = openai.embeddings.create(
            model="text-embedding-3-small",
            input=req.text
        )
        embedding = resp.data[0].embedding
        print(f"✅ Generated embedding with {len(embedding)} dimensions")
        return {"embedding": embedding}
    except Exception as e:
        print(f"❌ Error generating recommendations: {e}")
        return {"error": str(e), "embedding": []}

@app.post("/ai/tryon")
async def tryon_image(file: UploadFile = File(...)):
    try:
        print(f"📸 Received image: {file.filename}")
        contents = await file.read()
        
        # TODO: Add AI image model here (e.g., virtual try-on model)
        # For now, just return success status
        
        return {
            "status": "received", 
            "filename": file.filename,
            "size": len(contents),
            "note": "AI try-on feature coming soon"
        }
    except Exception as e:
        print(f"❌ Error processing image: {e}")
        return {"error": str(e)}


# ✅ NEW TRY-ON PIPELINE ENDPOINTS

@app.post("/api/upload")
async def upload_image(image: UploadFile = File(...)):
    """
    Upload user image for try-on processing.
    Returns imageUrl for immediate display.
    """
    try:
        # Generate unique filename to avoid conflicts
        import uuid
        file_ext = os.path.splitext(image.filename)[1] if image.filename else ".jpg"
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = os.path.join(UPLOAD_DIR, unique_filename)
        
        with open(file_path, "wb") as f:
            content = await image.read()
            f.write(content)
        
        # Return imageUrl pointing to the static file server
        imageUrl = f"http://localhost:8001/uploads/{unique_filename}"
        print(f"✅ Image uploaded: {unique_filename}")
        
        return {
            "success": True,
            "imageUrl": imageUrl,
            "filename": unique_filename,
            "path": file_path
        }
    except Exception as e:
        print(f"❌ Upload error: {e}")
        import traceback
        traceback.print_exc()
        return JSONResponse({"error": str(e), "success": False}, status_code=500)


def download_image_from_url(url, save_path):
    """Download an image from URL and save it locally."""
    try:
        response = requests.get(url, timeout=30)
        response.raise_for_status()
        with open(save_path, "wb") as f:
            f.write(response.content)
        return True
    except Exception as e:
        print(f"❌ Error downloading image from URL: {e}")
        return False


@app.post("/api/tryon")
async def tryon(filename: str = Form(...), item: str = Form("dress.png")):
    """
    Run the full try-on pipeline:
    1. Face preservation (IP-Adapter)
    2. Body cartoonization (CartoonGAN)
    3. Virtual try-on (TryOnDiffusion/VITON)
    """
    try:
        src_path = os.path.join(UPLOAD_DIR, filename)
        if not os.path.exists(src_path):
            return JSONResponse({"error": "File not found", "success": False}, status_code=404)
        
        # Resolve garment path (could be URL or local file)
        garment_path = item
        
        # Check if item is a URL
        parsed = urlparse(item)
        if parsed.scheme in ("http", "https"):
            # Download the image from URL
            garment_filename = os.path.basename(parsed.path) or "garment.png"
            garment_path = os.path.join(UPLOAD_DIR, f"garment_{garment_filename}")
            print(f"📥 Downloading garment from URL: {item}")
            if not download_image_from_url(item, garment_path):
                return JSONResponse({
                    "error": f"Failed to download garment image from URL: {item}",
                    "success": False
                }, status_code=400)
        elif not os.path.exists(garment_path):
            # Try to find in uploads directory
            if os.path.exists(os.path.join(UPLOAD_DIR, item)):
                garment_path = os.path.join(UPLOAD_DIR, item)
            else:
                return JSONResponse({
                    "error": f"Garment image not found: {item}",
                    "success": False
                }, status_code=404)
        
        print(f"🎨 Starting try-on pipeline for {filename} with garment {garment_path}")
        out_path = run_tryon_pipeline(src_path, garment_path, RESULT_DIR)
        
        result_filename = os.path.basename(out_path)
        return {
            "result": result_filename,
            "url": f"/api/result/{result_filename}",
            "success": True
        }
    except Exception as e:
        print(f"❌ Try-on error: {e}")
        import traceback
        traceback.print_exc()
        return JSONResponse({"error": str(e), "success": False}, status_code=500)


@app.get("/api/result/{name}")
def get_result(name: str):
    """
    Retrieve the processed try-on result image.
    """
    try:
        fp = os.path.join(RESULT_DIR, name)
        if not os.path.exists(fp):
            return JSONResponse({"error": "Result not found", "success": False}, status_code=404)
        return FileResponse(fp, media_type="image/png")
    except Exception as e:
        print(f"❌ Error retrieving result: {e}")
        return JSONResponse({"error": str(e), "success": False}, status_code=500)