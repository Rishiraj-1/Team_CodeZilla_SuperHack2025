# Backend & Frontend Connection Setup Guide

## Overview

This guide will help you connect the frontend (Next.js) to the backend (FastAPI) and set up Google Gemini AI integration.

## Backend Setup

### 1. Install Python Dependencies

```bash
cd ai_ticket_commander
pip install -r requirements.txt
```

### 2. Set Up Environment Variables

Create a `.env` file in the `ai_ticket_commander` directory:

```bash
# Firebase Configuration (optional - runs in mock mode if not set)
FIREBASE_CREDENTIALS_PATH=firebase-credentials.json
FIREBASE_PROJECT_ID=your-project-id

# Google Gemini AI Configuration
USE_GEMINI=true
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_MODEL=gemini-1.5-flash

# API Configuration
CORS_ORIGINS=http://localhost:3000,https://*.vercel.app
LOG_LEVEL=INFO
```

### 3. Get Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy the key and add it to your `.env` file

### 4. Start the Backend Server

```bash
# Option 1: Using the run script
python -m ai_ticket_commander.run

# Option 2: Using uvicorn directly
uvicorn ai_ticket_commander.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at `http://localhost:8000`

## Frontend Setup

### 1. Set Up Environment Variable

Create a `.env.local` file in the root directory:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 2. Start the Frontend

```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Testing the Connection

### 1. Check Backend Health

Open your browser and navigate to:
- Backend health: http://localhost:8000/health
- API docs: http://localhost:8000/docs

### 2. Test Frontend API Calls

1. Open the frontend at http://localhost:3000
2. Navigate to the Tickets page
3. Create a new ticket
4. Click "Classify" to test AI classification (using Gemini)
5. Check the Metrics page for real-time data

## API Endpoints

The frontend uses these backend endpoints:

### Tickets
- `POST /tickets` - Create ticket
- `GET /tickets` - List tickets
- `GET /tickets/{id}` - Get ticket
- `POST /tickets/{id}/classify` - Classify ticket (uses Gemini)
- `POST /tickets/{id}/action` - Trigger action

### Metrics
- `GET /metrics` - Get dashboard metrics

### Knowledge Base
- `GET /kb/search?q={query}` - Search KB (uses Gemini embeddings)
- `GET /kb` - List KB entries

## Troubleshooting

### Issue: CORS Errors

**Solution**: Make sure `CORS_ORIGINS` in backend `.env` includes `http://localhost:3000`

### Issue: Backend Not Starting

**Solution**: 
- Check if port 8000 is already in use
- Verify all Python dependencies are installed
- Check for errors in the terminal

### Issue: Gemini API Not Working

**Solution**:
- Verify `GEMINI_API_KEY` is set correctly in `.env`
- Check API key is valid at [Google AI Studio](https://makersuite.google.com/app/apikey)
- Check backend logs for error messages

### Issue: Frontend Can't Connect to Backend

**Solution**:
- Verify `NEXT_PUBLIC_API_URL` is set correctly
- Check backend is running on the correct port
- Check browser console for CORS or connection errors

## Mock Mode

If Firebase is not configured, the backend runs in **mock mode**:
- All data is stored in memory
- Perfect for development
- Data is lost on server restart

## Production Deployment

### Backend
- Deploy to Render, Railway, or any Python hosting
- Set environment variables in the hosting platform
- Update `CORS_ORIGINS` to include your frontend domain

### Frontend
- Deploy to Vercel
- Set `NEXT_PUBLIC_API_URL` environment variable
- Point to your production backend URL

## Next Steps

1. Set up Firebase for persistent data storage
2. Configure production API keys
3. Set up monitoring and logging
4. Add authentication if needed

