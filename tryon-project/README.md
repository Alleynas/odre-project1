# AI Multi-Model Try-On System

A complete try-on application with support for multiple AI models including Glasses, Jewellery, Dress, Shoes, and Avatar (Bitmoji Body) try-on using Replicate API.

## 🚀 Features

- **Multi-Model Support**: Try on glasses, jewellery, dresses, shoes, and create avatar with Bitmoji body
- **Real-time Processing**: Powered by Replicate AI models
- **Easy Upload**: Simple file upload interface for user and item images
- **Modern UI**: Clean and intuitive React interface

## 📁 Project Structure

```
tryon-project/
├─ backend/
│   ├─ index.js
│   ├─ package.json
│   └─ .env
├─ frontend/
│   ├─ src/
│   │   ├─ App.js
│   │   ├─ index.js
│   │   ├─ index.css
│   │   └─ components/
│   │       ├─ TryOnButtons.js
│   │       └─ CameraUpload.js
│   ├─ public/
│   │   └─ index.html
│   └─ package.json
└─ README.md
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Replicate API token ([Get one here](https://replicate.com))

### Step 1: Backend Setup

1. Navigate to the backend directory:
```bash
cd tryon-project/backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Open `.env` file
   - Replace `your_replicate_api_key_here` with your actual Replicate API token
   - Adjust PORT if needed (default: 8080)

4. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:8080`

### Step 2: Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
```bash
cd tryon-project/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the frontend development server:
```bash
npm start
```

The frontend will automatically open in your browser at `http://localhost:3000`

## 🎯 Usage

1. **Select Model Type**: Click on one of the model buttons (Glasses, Jewellery, Dress, Shoes, or Bitmoji Body)

2. **Upload Images**:
   - Upload your photo in the first input field
   - Upload the item image in the second input field
   - (Note: For Avatar/Bitmoji Body, only user image is needed)

3. **Try On**: Click the "Try On" button

4. **View Result**: The processed try-on result will appear below

## 🤖 Supported Models

- **Glasses**: Uses `fofr/swap-anything` model
- **Jewellery**: Uses `fofr/swap-anything` model
- **Dress**: Uses `tencentarc/yitu-vton` model
- **Shoes**: Uses `nightmareai/shoes-tryon` model
- **Avatar**: Uses `andreasjansson/instant-avatar` model (Real face + Bitmoji body)

## 🔧 Configuration

### Backend Configuration

Edit `backend/.env`:
```
REPLICATE_API_TOKEN=your_actual_api_token_here
PORT=8080
```

### Model Selection

Models are automatically selected based on the button clicked. You can modify the model mapping in `backend/index.js`:

```javascript
const modelMap = {
  glasses: "fofr/swap-anything:latest",
  jewellery: "fofr/swap-anything:latest",
  dress: "tencentarc/yitu-vton:latest",
  shoes: "nightmareai/shoes-tryon:latest",
  avatar: "andreasjansson/instant-avatar:latest"
};
```

## 📝 Notes

- Make sure both backend and frontend servers are running simultaneously
- The backend automatically cleans up uploaded files after processing
- Processing time may vary depending on the model and image size
- Ensure you have sufficient Replicate API credits

## 🐛 Troubleshooting

1. **Backend not starting**: Check if PORT 8080 is available, or change it in `.env`
2. **API errors**: Verify your Replicate API token is correct and has sufficient credits
3. **CORS errors**: Ensure backend CORS is enabled (already configured)
4. **Image upload fails**: Check file size and format (supports common image formats)

## 📄 License

This project is open source and available for personal and commercial use.

