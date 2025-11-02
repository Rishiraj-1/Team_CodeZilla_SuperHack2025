# AI Ticket Commander - Backend

FastAPI backend for the AI-driven IT Service Desk system built for SuperHack 2025.

## Features

- **AI Intent Classification**: Uses sentence-transformers or OpenAI embeddings to detect ticket intent
- **Decision Engine**: Automatically decides whether to auto-resolve, route, or escalate tickets
- **Automation Runner**: Executes safe automation scripts (password reset, VPN restart, printer clear)
- **Knowledge Base**: FAISS vector database for semantic similarity search
- **Firebase Integration**: Firestore for ticket and KB storage
- **Metrics Dashboard**: Real-time metrics calculation
- **Structured Logging**: JSON logging for audit trails

## Project Structure

```
ai_ticket_commander/
├── main.py              # FastAPI entry point
├── config.py            # Configuration and environment setup
├── models/              # Pydantic models
│   ├── ticket.py
│   ├── kb.py
│   └── response.py
├── routes/              # API routes
│   ├── tickets.py
│   ├── kb.py
│   └── metrics.py
├── services/            # Business logic
│   ├── classifier.py
│   ├── decision_engine.py
│   ├── automation_runner.py
│   ├── kb_service.py
│   ├── firebase_service.py
│   ├── metrics_service.py
│   └── utils.py
└── scripts/             # Automation scripts
    ├── password_reset.py
    ├── vpn_restart.py
    └── printer_clear.py
```

## Installation

1. **Clone the repository**

2. **Install dependencies**
```bash
pip install -r requirements.txt
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Set up Firebase** (optional - runs in mock mode if not configured)
   - Download Firebase service account JSON
   - Place it at `firebase-credentials.json`
   - Set `FIREBASE_PROJECT_ID` in `.env`

## Configuration

### Environment Variables

- `FIREBASE_CREDENTIALS_PATH`: Path to Firebase credentials JSON
- `FIREBASE_PROJECT_ID`: Firebase project ID
- `EMBEDDING_MODEL`: Sentence transformer model (default: `all-MiniLM-L6-v2`)
- `USE_OPENAI_EMBEDDINGS`: Use OpenAI embeddings instead of local model
- `OPENAI_API_KEY`: OpenAI API key (if using OpenAI embeddings)
- `CORS_ORIGINS`: Comma-separated list of allowed origins
- `LOG_LEVEL`: Logging level (INFO, DEBUG, etc.)

## Running the Server

### Development
```bash
python -m ai_ticket_commander.main
```

Or using uvicorn directly:
```bash
uvicorn ai_ticket_commander.main:app --reload --host 0.0.0.0 --port 8000
```

### Production
```bash
uvicorn ai_ticket_commander.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## API Endpoints

### Tickets

- `POST /tickets` - Create new ticket
- `GET /tickets` - List all tickets
- `GET /tickets/{id}` - Get ticket by ID
- `POST /tickets/{id}/classify` - Run AI classification
- `POST /tickets/{id}/action` - Trigger action (auto-resolve/route/escalate)
- `PATCH /tickets/{id}` - Update ticket

### Knowledge Base

- `GET /kb/search?q=...` - Search KB using semantic similarity
- `POST /kb/ingest` - Add entry to KB
- `GET /kb` - List all KB entries
- `GET /kb/{id}` - Get KB entry by ID

### Metrics

- `GET /metrics` - Get dashboard metrics

### Health

- `GET /health` - Health check
- `GET /` - API information

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Decision Engine Logic

The decision engine uses the following rules:

1. **Auto-Resolve**: If confidence ≥ 0.85 AND intent is in SAFE_INTENTS (password_reset, vpn_restart, printer_clear)
2. **Escalate**: If confidence < 0.4 OR priority is "urgent"
3. **Route**: Otherwise, route to human support team

## Automation Scripts

Safe automation scripts are located in `scripts/`:
- `password_reset.py`: Reset user passwords
- `vpn_restart.py`: Restart VPN connections
- `printer_clear.py`: Clear printer queues

These are currently simulated but can be connected to real automation systems.

## Knowledge Base

The KB uses FAISS for vector similarity search:
- Automatically ingests resolved tickets
- Generates embeddings using sentence-transformers or OpenAI
- Provides semantic search capabilities

## Mock Mode

If Firebase is not configured, the backend runs in mock mode:
- Stores tickets in memory
- Supports all API endpoints
- Useful for development and testing

## Security

- CORS middleware for frontend integration
- Firebase Auth JWT validation (optional, disabled by default)
- Firestore security rules should restrict direct frontend writes

## License

Built for SuperHack 2025 by Team CodeZilla

