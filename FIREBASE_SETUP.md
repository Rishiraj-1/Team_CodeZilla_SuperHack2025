# Firebase Setup Guide - AI Ticket Commander

This guide will help you set up Firebase Authentication and Firestore Database for the AI Ticket Commander application.

## Prerequisites

1. Google Account
2. Firebase project (free tier is sufficient)
3. Node.js and npm installed
4. Python 3.11+ installed

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or "Create a project"
3. Enter project name: `ai-ticket-commander` (or your preferred name)
4. Disable Google Analytics (optional) or enable it if you want
5. Click "Create project"
6. Wait for project creation to complete

## Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication** from the left sidebar
2. Click **Get Started**
3. Click on **Sign-in method** tab
4. Enable **Email/Password** provider:
   - Click on "Email/Password"
   - Toggle "Enable" to ON
   - Click "Save"

## Step 3: Set Up Firestore Database

1. In Firebase Console, go to **Firestore Database** from the left sidebar
2. Click **Create database**
3. Choose **Start in test mode** (for development) or **Production mode** (for production)
4. Select a location closest to you (e.g., `us-central`, `europe-west`)
5. Click **Enable**

### Firestore Security Rules (for production)

For production, update your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read access to authenticated users
    match /{document=**} {
      allow read: if request.auth != null;
      allow write: if false; // Only backend can write
    }
    
    // Tickets collection - users can read their own tickets
    match /tickets/{ticketId} {
      allow read: if request.auth != null;
      allow write: if false; // Only backend can write
    }
    
    // KB collection - all authenticated users can read
    match /kb/{document=**} {
      allow read: if request.auth != null;
      allow write: if false; // Only backend can write
    }
  }
}
```

## Step 4: Get Frontend Configuration

1. In Firebase Console, click the gear icon ⚙️ next to "Project Overview"
2. Click **Project settings**
3. Scroll down to **Your apps** section
4. Click the **</>** (Web) icon to add a web app
5. Register your app (e.g., "AI Ticket Commander Web")
6. Copy the Firebase configuration object

You'll see something like:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
}
```

## Step 5: Configure Frontend (.env.local)

Create or update `.env.local` in the root directory:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000

# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key-here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
```

## Step 6: Set Up Backend Service Account

1. In Firebase Console, go to **Project settings**
2. Click on **Service accounts** tab
3. Click **Generate new private key**
4. Click **Generate key** in the dialog
5. Save the JSON file as `firebase-credentials.json` in the `ai_ticket_commander/` directory

⚠️ **Important**: Add `firebase-credentials.json` to `.gitignore` to prevent committing credentials!

## Step 7: Configure Backend (.env)

Create or update `.env` file in the `ai_ticket_commander/` directory:

```bash
# Firebase Configuration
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

## Step 8: Install Dependencies

### Frontend
```bash
npm install
# Firebase is already installed
```

### Backend
```bash
cd ai_ticket_commander
pip install -r requirements.txt
```

## Step 9: Test the Setup

### Test Authentication

1. Start the frontend: `npm run dev`
2. Start the backend: `python -m ai_ticket_commander.run`
3. Go to http://localhost:3000/login
4. Click "Sign up" to create a new account
5. Try logging in with your new credentials

### Test Firestore

1. Create a ticket via the frontend or API
2. Check Firebase Console → Firestore Database
3. You should see a `tickets` collection with your ticket

## Troubleshooting

### Issue: "Firebase: Error (auth/invalid-api-key)"

**Solution**: Check that all `NEXT_PUBLIC_FIREBASE_*` environment variables are set correctly in `.env.local`

### Issue: "Firebase Admin SDK: Failed to initialize"

**Solution**: 
- Verify `firebase-credentials.json` exists in `ai_ticket_commander/`
- Check the JSON file is valid
- Verify `FIREBASE_PROJECT_ID` matches your Firebase project

### Issue: CORS Errors

**Solution**: Update `CORS_ORIGINS` in backend `.env` to include your frontend URL

### Issue: Authentication Not Working

**Solution**:
- Check Email/Password is enabled in Firebase Console
- Verify all environment variables are set
- Check browser console for errors

### Issue: "403 Missing or insufficient permissions" or "Error: 403 Missing or insufficient permissions"

This error occurs when the Firebase Admin SDK service account doesn't have the required permissions to access Firestore.

**Solution**:

1. **Grant Service Account Permissions in Google Cloud Console**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Select your Firebase project
   - Navigate to **IAM & Admin** → **IAM**
   - Find your service account (it will have an email like `firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com`)
   - Click **Edit** (pencil icon) on the service account
   - Click **Add Another Role**
   - Add one of these roles:
     - **Cloud Datastore User** (recommended for Firestore access)
     - **Firebase Admin SDK Administrator Service Agent** (full Firebase access)
   - Click **Save**

2. **Enable Firestore API**:
   - In Google Cloud Console, go to **APIs & Services** → **Library**
   - Search for "Cloud Firestore API"
   - Click on it and ensure it's **Enabled**
   - If not enabled, click **Enable**

3. **Verify Service Account Key**:
   - Ensure the `firebase-credentials.json` file you downloaded is the correct one
   - The `project_id` in the JSON should match your Firebase project ID
   - Delete and regenerate a new service account key if needed:
     - Firebase Console → Project Settings → Service Accounts
     - Click **Generate new private key**
     - Save it as `firebase-credentials.json`

4. **Wait for Propagation**:
   - IAM permission changes can take up to 5 minutes to propagate
   - Restart your backend server after making changes

5. **Check Project ID**:
   - Verify `FIREBASE_PROJECT_ID` in your `.env` matches your Firebase project ID

## Production Deployment

### Frontend (Vercel)

1. Set environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_API_URL` - Your backend URL
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`

2. Deploy your frontend

### Backend (Render/Railway)

1. Upload `firebase-credentials.json` as a secret file or environment variable (base64 encoded)
2. Set environment variables:
   - `FIREBASE_CREDENTIALS_PATH`
   - `FIREBASE_PROJECT_ID`
   - `GEMINI_API_KEY`
   - `CORS_ORIGINS` (include your frontend domain)

3. Deploy your backend

## Next Steps

1. ✅ Authentication is set up
2. ✅ Firestore is configured
3. ✅ Backend can read/write to Firestore
4. ✅ Frontend can authenticate users
5. Configure Firestore security rules for production
6. Set up email templates for password reset (optional)
7. Add user roles and permissions (optional)

## Security Best Practices

1. **Never commit** `firebase-credentials.json` to git
2. **Use environment variables** for all sensitive data
3. **Update Firestore rules** for production
4. **Enable Firebase App Check** for additional security
5. **Monitor** Firebase usage and quotas

## Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Auth Guide](https://firebase.google.com/docs/auth)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Firebase Security Rules](https://firebase.google.com/docs/firestore/security/get-started)

