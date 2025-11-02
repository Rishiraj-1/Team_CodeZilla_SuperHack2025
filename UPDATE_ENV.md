# Update Your .env File

The credentials file has been copied to your project root. Please update your `.env` file with these values:

## Your .env Should Now Have:

```bash
# Firebase Configuration
FIREBASE_CREDENTIALS_PATH=ai-ticket-commander-firebase-adminsdk.json
FIREBASE_PROJECT_ID=ai-ticket-commander

# AI/ML Configuration
USE_GEMINI=true
GEMINI_API_KEY=your-gemini-api-key-here
GEMINI_MODEL=gemini-1.5-flash

# API Configuration
CORS_ORIGINS=http://localhost:3000,https://*.vercel.app
LOG_LEVEL=INFO
```

## How to Edit Your .env File:

Since .env files are hidden by Cursor, use one of these methods:

### Method 1: Notepad
```powershell
notepad .env
```

### Method 2: VS Code
```powershell
code .env
```

### Method 3: PowerShell
```powershell
# View current contents
Get-Content .env

# Edit line 4 (FIREBASE_CREDENTIALS_PATH)
(Get-Content .env) -replace 'FIREBASE_CREDENTIALS_PATH=.*', 'FIREBASE_CREDENTIALS_PATH=ai-ticket-commander-firebase-adminsdk.json' | Set-Content .env
```

## After Updating:

1. Save your .env file
2. Restart your backend server:
   ```powershell
   uvicorn ai_ticket_commander.main:app --reload
   ```

You should now see: **"Firebase initialized successfully"**

