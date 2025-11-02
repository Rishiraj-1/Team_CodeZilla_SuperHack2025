# AI Ticket Commander - Backend Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure Environment

Copy the example environment file and configure:

```bash
cp env.example .env
```

Edit `.env` with your configuration:
- **Firebase** (optional): Set `FIREBASE_CREDENTIALS_PATH` and `FIREBASE_PROJECT_ID`
- **OpenAI** (optional): Set `OPENAI_API_KEY` if using OpenAI embeddings
- **CORS**: Set `CORS_ORIGINS` to match your frontend domain

### 3. Run the Server

**Option 1: Using the run script**
```bash
python -m ai_ticket_commander.run
```

**Option 2: Using uvicorn directly**
```bash
uvicorn ai_ticket_commander.main:app --reload --host 0.0.0.0 --port 8000
```

**Option 3: Using Python module**
```bash
python -m ai_ticket_commander.main
```

### 4. Access the API

- **API Base URL**: http://localhost:8000
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

## Mock Mode

If Firebase is not configured, the backend runs in **mock mode**:
- All data is stored in memory
- Perfect for development and testing
- All API endpoints work as expected
- Data is lost on server restart

## Testing the API

### Create a Ticket

```bash
curl -X POST "http://localhost:8000/tickets" \
  -H "Content-Type: application/json" \
  -d '{
    "summary": "Cannot log in to system",
    "description": "Forgot my password and account is locked",
    "priority": "medium"
  }'
```

### Classify a Ticket

```bash
curl -X POST "http://localhost:8000/tickets/{ticket_id}/classify"
```

### Trigger Action

```bash
curl -X POST "http://localhost:8000/tickets/{ticket_id}/action"
```

### Search Knowledge Base

```bash
curl "http://localhost:8000/kb/search?q=password%20reset"
```

### Get Metrics

```bash
curl "http://localhost:8000/metrics"
```

## Production Deployment

### Using Docker

Create a `Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY ai_ticket_commander ./ai_ticket_commander

CMD ["uvicorn", "ai_ticket_commander.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t ai-ticket-commander .
docker run -p 8000:8000 --env-file .env ai-ticket-commander
```

### Using Render/Vercel

The backend can be deployed to:
- **Render**: Use the startup command: `uvicorn ai_ticket_commander.main:app --host 0.0.0.0 --port $PORT`
- **Vercel Functions**: Create `api/index.py` wrapper
- **AWS Lambda**: Use Mangum adapter
- **Google Cloud Run**: Use container deployment

## Troubleshooting

### Issue: Firebase not initialized

**Solution**: The backend will run in mock mode. This is fine for development.

### Issue: FAISS not available

**Solution**: Install `faiss-cpu` or `faiss-gpu`:
```bash
pip install faiss-cpu
```

### Issue: Sentence-transformers slow to load

**Solution**: The model downloads on first use. Subsequent runs will be faster.

### Issue: CORS errors

**Solution**: Update `CORS_ORIGINS` in `.env` to include your frontend domain.

## Next Steps

1. Connect to your Firebase project (optional)
2. Set up automation scripts for real integrations
3. Configure production deployment
4. Set up monitoring and logging
5. Add authentication if needed

## Support

For issues or questions, refer to the main README.md or check the API documentation at `/docs`.

