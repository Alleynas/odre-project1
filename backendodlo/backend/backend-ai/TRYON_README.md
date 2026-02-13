# Virtual Try-On Feature

This document describes the virtual try-on feature implementation.

## Architecture

The try-on feature consists of three main components:

1. **Python FastAPI Backend** (`backend-ai/`) - Handles AI processing pipeline
2. **Node.js Express Backend** (`backend/`) - API gateway and file handling
3. **React Frontend** (`frontend/`) - User interface for try-on

## Pipeline Flow

The try-on pipeline follows these steps:

1. **Face Extraction** - Detects and extracts face from user photo using OpenCV
2. **Face Preservation** - Uses IP-Adapter to preserve real face while generating bitmoji body
3. **Body Cartoonization** - Applies CartoonGAN to stylize body while keeping face unchanged
4. **Virtual Try-On** - Applies selected garment using TryOnDiffusion/VITON

## Setup Instructions

### Python Backend (AI Service)

1. Navigate to the backend-ai directory:
```bash
cd backendodlo/backend/backend-ai
```

2. Activate virtual environment:
```bash
# Windows
.venv\Scripts\activate

# Linux/Mac
source .venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Start the service:
```bash
# Windows
python main.py
# or
uvicorn main:app --host 0.0.0.0 --port 8001 --reload

# Linux/Mac
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

The service will run on `http://localhost:8001`

### Node.js Backend

The Node.js backend should already be running on `http://localhost:8080`. The try-on routes are:
- `POST /api/tryon/upload` - Upload user image
- `POST /api/tryon/process` - Process try-on
- `GET /api/tryon/result/:name` - Get result image

### Frontend

The try-on feature is integrated into the product detail page. When a product has `tryOnEnabled: true`, users will see a "Try On" button.

## API Endpoints

### Python FastAPI Endpoints

- `POST /api/upload` - Upload user image
  - Body: `multipart/form-data` with `file` field
  - Returns: `{filename, path, success}`

- `POST /api/tryon` - Run try-on pipeline
  - Body: `multipart/form-data` with:
    - `filename`: Uploaded image filename
    - `item`: Garment image URL or path
  - Returns: `{result, url, success}`

- `GET /api/result/{name}` - Get result image
  - Returns: PNG image file

### Node.js Endpoints

- `POST /api/tryon/upload` - Upload user image (proxies to Python service)
- `POST /api/tryon/process` - Process try-on (proxies to Python service)
- `GET /api/tryon/result/:name` - Get result image (proxies to Python service)

## Model Integration

The current implementation includes placeholder functions for the AI models. To integrate real models:

### IP-Adapter (`app/models/ip_adapter.py`)

Replace the placeholder with actual IP-Adapter + Stable Diffusion code:
- Load Stable Diffusion model
- Load IP-Adapter weights
- Encode face image
- Generate full-body image with face conditioning

### CartoonGAN (`app/models/cartoon_gan.py`)

Replace with CartoonGAN inference:
- Load CartoonGAN model weights
- Process image through model
- Extract and preserve face region
- Blend face back onto cartoonized result

### TryOnDiffusion (`app/models/tryon_diffusion.py`)

Replace with TryOnDiffusion or VITON-HD:
- Load TryOnDiffusion/VITON model
- Generate person segmentation map
- Generate garment segmentation map
- Run virtual try-on model
- Post-process and blend

## File Structure

```
backend-ai/
├── app/
│   ├── __init__.py
│   ├── pipeline.py          # Main pipeline orchestrator
│   ├── utils.py             # Face detection and image utilities
│   └── models/
│       ├── __init__.py
│       ├── ip_adapter.py    # IP-Adapter wrapper (placeholder)
│       ├── cartoon_gan.py   # CartoonGAN wrapper (placeholder)
│       └── tryon_diffusion.py # TryOnDiffusion wrapper (placeholder)
├── main.py                  # FastAPI application
├── requirements.txt         # Python dependencies
├── uploads/                 # Uploaded user images
└── results/                 # Processed try-on results
```

## Usage Example

1. User navigates to a product with `tryOnEnabled: true`
2. User clicks "Try On" button
3. User uploads their photo
4. System processes through pipeline:
   - Face detection
   - Face preservation
   - Body cartoonization
   - Virtual try-on
5. Result is displayed in modal
6. User can download or share result

## Notes

- The current implementation uses placeholder functions for AI models
- For production, you'll need GPU instances and proper model weights
- Face detection uses OpenCV Haar Cascade (works on CPU)
- Image processing uses PIL/Pillow and OpenCV
- All models are designed to be GPU-accelerated for production

## Troubleshooting

### Face not detected
- Ensure the uploaded image has a clear, front-facing face
- Try different lighting conditions
- Check image quality and resolution

### Garment not found
- Ensure garment URL is accessible
- Check that garment image is a valid image format
- Verify file paths if using local files

### Processing errors
- Check Python service logs for detailed error messages
- Ensure all dependencies are installed
- Verify file permissions for uploads and results directories

