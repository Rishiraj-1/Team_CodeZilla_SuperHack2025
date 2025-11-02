# Quick .env Setup Guide

Since `.env` files are hidden by Cursor, here's how to set it up:

## Step 1: Create the .env File

Open your terminal and run:

```bash
# Navigate to your project root
cd C:\Users\rishi\Downloads\code

# Copy the example file
copy env.example .env
```

Or create it manually with:

```bash
# Create .env file in root directory
echo # AI Ticket Commander Environment Variables > .env
```

## Step 2: Edit the .env File

You can edit the `.env` file using:

### Option A: Using Notepad
```bash
notepad .env
```

### Option B: Using VS Code (in terminal)
```bash
code .env
```

### Option C: Using PowerShell
```powershell
notepad .env
```

## Step 3: Add Your Configuration

Your `.env` file should look like this:

```bash
# Firebase Configuration
FIREBASE_CREDENTIALS_PATH=firebase-credentials.json
FIREBASE_PROJECT_ID=your-actual-project-id

# AI/ML Configuration
USE_GEMINI=true
GEMINI_API_KEY=your-actual-gemini-api-key
GEMINI_MODEL=gemini-1.5-flash

# API Configuration
CORS_ORIGINS=http://localhost:3000,https://*.vercel.app
LOG_LEVEL=INFO
```

## Step 4: Get Your Credentials

### For Gemini API Key:
1. Go to https://makersuite.google.com/app/apikey
2. Sign in with Google
3. Click "Create API Key"
4. Copy the key to `GEMINI_API_KEY`

### For Firebase:
1. Go to https://console.firebase.google.com/
2. Create a new project or select existing
3. Enable Authentication → Email/Password
4. Enable Firestore Database
5. Get your Project ID for `FIREBASE_PROJECT_ID`
6. Download service account key → save as `firebase-credentials.json`

## Step 5: Verify Your Setup

After creating `.env`, you can verify it exists:

```bash
# Check if .env exists
dir .env

# View contents (be careful not to commit!)
type .env
```

## Important Notes:

1. ⚠️ **Never commit `.env` files** to git
2. `.env` and `firebase-credentials.json` should be in the **root directory**
3. The backend will look for `.env` in both root and `ai_ticket_commander/` directories
4. You can use either location, but root is recommended

## Troubleshooting:

### "Firebase not initialized" still showing?

1. Check `.env` exists: `dir .env`
2. Verify file location - should be in root or `ai_ticket_commander/`
3. Make sure `firebase-credentials.json` exists where specified in FIREBASE_CREDENTIALS_PATH
4. Check for typos in variable names
5. Restart your backend server after changing `.env`

### Still having issues?

Run this to debug:
```bash
cd ai_ticket_commander
python -c "from dotenv import load_dotenv; import os; from pathlib import Path; load_dotenv(Path('../.env')); print('FIREBASE_PROJECT_ID:', os.getenv('FIREBASE_PROJECT_ID')); print('GEMINI_API_KEY:', 'SET' if os.getenv('GEMINI_API_KEY') else 'NOT SET')"
```

