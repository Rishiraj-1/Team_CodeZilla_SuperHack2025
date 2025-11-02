# Where to Place Your .env File

You have two options for where to place your `.env` file:

## Option 1: Root Directory (Recommended)
Place `.env` in the **root directory** of the project (same level as `package.json`):

```
code/
├── .env                    ← PUT YOUR .env FILE HERE
├── package.json
├── ai_ticket_commander/
│   ├── config.py          (reads from root .env)
│   └── ...
├── app/
└── components/
```

**This is recommended** because:
- Frontend `.env.local` is already in the root
- Keeps all environment files in one place
- Easier to manage

## Option 2: Backend Directory
Place `.env` inside the `ai_ticket_commander/` directory:

```
code/
├── ai_ticket_commander/
│   ├── .env               ← OR PUT YOUR .env FILE HERE
│   ├── config.py
│   └── ...
├── app/
└── components/
```

## Your .env File Should Contain:

```bash
# Firebase Configuration
FIREBASE_CREDENTIALS_PATH=firebase-credentials.json
FIREBASE_PROJECT_ID=your-project-id-here

# AI/ML Configuration  
USE_GEMINI=true
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_MODEL=gemini-1.5-flash

# API Configuration
CORS_ORIGINS=http://localhost:3000,https://*.vercel.app
LOG_LEVEL=INFO
```

## Important Notes:

1. **Never commit `.env` to git** - it contains sensitive credentials
2. The `firebase-credentials.json` file should be in the **same directory** as your `.env` file
3. If using Option 1 (root directory), the path would be:
   - `.env` at: `code/.env`
   - `firebase-credentials.json` at: `code/firebase-credentials.json`

4. If using Option 2 (backend directory), the path would be:
   - `.env` at: `code/ai_ticket_commander/.env`
   - `firebase-credentials.json` at: `code/ai_ticket_commander/firebase-credentials.json`

## To Create Your .env File:

1. Copy the example file:
   ```bash
   # From root directory
   cp env.example .env
   ```

2. Edit `.env` and add your actual values

3. Make sure you have `firebase-credentials.json` in the same location!

