# 🚀 StudyBuddy AI - Quick Start Guide

## ✅ Prerequisites
- Node.js & npm installed
- Java 17+ installed
- Groq API Key (already configured in `application.properties`)

---

## 🎯 CORRECT COMMANDS TO RUN

### Method 1: Windows Command Prompt / PowerShell (RECOMMENDED)

**Open 2 terminals:**

#### Terminal 1 - Backend (Spring Boot):
```bash
cd C:\Users\Dhruvanarayana K R\Downloads\studybuddy1\studybuddy
./mvnw spring-boot:run
```

#### Terminal 2 - Frontend (React):
```bash
cd C:\Users\Dhruvanarayana K R\Downloads\studybuddy1\studybuddy\studybuddy-frontend
npm start
```

---

## 📍 Access the App
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:8080
- **Swagger API Docs**: http://localhost:8080/swagger-ui.html
- **H2 Database Console**: http://localhost:8080/h2-console

---

## ✨ Features Now Working

### 1. **Ask** 
- Ask any study question
- Get AI-powered responses

### 2. **Quiz** (NEW!)
- Enter a topic
- Get 5 MCQ questions
- AI generates from Groq

### 3. **Summarize**
- Paste your notes
- Gets key points instantly

### 4. **Explain**
- Enter a concept/topic
- Get detailed explanation with examples

### 5. **Analyze**
- Paste content
- Get insights and analysis

---

## 🎨 UI Improvements
✅ Larger buttons (much more visible)
✅ Better layout with clear sections
✅ Proper modal for quiz input
✅ Working badges and visual feedback
✅ Disabled state for buttons (when no text entered)
✅ Toast notifications for success/error

---

## 🔧 Troubleshooting

### "Unknown lifecycle phase spring-boot"
**Fix**: Use colon `:` not space
```bash
# ❌ WRONG
./mvnw spring-boot run

# ✅ CORRECT
./mvnw spring-boot:run
```

### "Port 3000 already in use"
The app will automatically use 3001 instead (just click "yes" when prompted)

### "Cannot connect to backend"
- Make sure backend terminal shows: `Started StudybuddyApplication`
- Check backend is running on port 8080
- Refresh frontend page

### No AI Response
- Check Groq API key in `application.properties`
- Verify internet connection
- Check backend console for errors

---

## 📝 What's Different From Before

| Before | After |
|--------|-------|
| Buttons were tiny | Buttons are LARGE |
| Buttons didn't work | All buttons FULLY FUNCTIONAL |
| No clear input area | Big input area + 4 action buttons |
| Complex layout | Clean, focused design |
| No quiz modal | Beautiful quiz popup |
| No feedback | Toast notifications |

---

## 🌟 Next Steps (Optional)
- Customize colors in `tailwind.config.js`
- Add more themes
- Connect to real database
- Add user accounts (when ready)

Enjoy building! 🎓

