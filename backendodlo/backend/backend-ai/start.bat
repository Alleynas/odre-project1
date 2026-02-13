@echo off
REM Batch file to start AI Service safely

REM Load OpenAI API Key from environment variable
REM Make sure you have a .env file in your project root
REM Example .env content:
REM OPENAI_API_KEY=your_openai_api_key_here

echo.
echo ========================================
echo   Starting AI Service
echo ========================================
echo.
echo Service will run on: http://localhost:8001
echo.
echo Endpoints:
echo   - GET  /
echo   - POST /ai/recommend
echo   - POST /ai/tryon
echo.
echo Press Ctrl+C to stop the service
echo.
echo ========================================
echo.

REM Start the AI service
REM Make sure python-dotenv is installed to load .env automatically
uvicorn main:app --reload --port 8001