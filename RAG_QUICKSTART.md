# 🚀 RAG Quick Start (5 Minutes)

## Prerequisites Check
- [ ] Ollama installed (https://ollama.ai)
- [ ] Node.js installed (npm)
- [ ] Java 17+ installed
- [ ] Git/project downloaded

---

## Setup (One-Time)

### 1. Download Ollama Model (2-3 minutes)
```powershell
ollama pull nomic-embed-text
```

Wait until you see: `"pulling sha256: ..."`

---

## Run (Every Time You Use RAG)

Open **3 PowerShell terminals** (or 3 terminal tabs):

### Terminal 1: Start Ollama
```powershell
ollama serve
# You should see: "Listening on 127.0.0.1:11434"
# Keep this running ✅
```

### Terminal 2: Start Backend
```powershell
cd 'C:\Users\Dhruvanarayana K R\Downloads\studybuddy1\studybuddy'
./mvnw spring-boot:run
# Wait for: "Tomcat started on port(s): 8080"
```

### Terminal 3: Start Frontend
```powershell
cd 'C:\Users\Dhruvanarayana K R\Downloads\studybuddy1\studybuddy\studybuddy-frontend'
npm start
# Opens http://localhost:3000 automatically
```

---

## Using RAG (First Time)

1. **Open:** http://localhost:3000/rag
2. **Click:** "Upload Document"
3. **Select:** A PDF file (any PDF works)
4. **Choose Subject:** "OS" or "Database" or whatever
5. **Wait:** 10 seconds for processing
6. **Ask:** "What is this document about?"
7. **Get Answer:** Based on YOUR file, not web search!

---

## Common Issues

| Issue | Fix |
|-------|-----|
| "Ollama not found" | Run: `ollama serve` |
| "Port 8080 in use" | Kill other Java apps or restart |
| "Backend won't start" | Run: `./mvnw clean compile` first |
| "Can't upload" | Make sure document < 10 MB |
| "No answer" | Document needs to be text-based PDF |

---

## Test It Works

```powershell
# Open PowerShell and run:
cd 'C:\Users\Dhruvanarayana K R\Downloads\studybuddy1\studybuddy'
.\Test-RAG.ps1
```

This tests all endpoints and confirms RAG is working.

---

## Pro Tips

### Fastest Start
```powershell
# In 3 separate PowerShell windows:
ollama serve
cd studybuddy; ./mvnw spring-boot:run
cd studybuddy-frontend; npm start
# Takes ~30 seconds from command to working app
```

### Best Documents to Test
- ✅ Textbook chapters (PDFs)
- ✅ Lecture notes (PDFs)
- ✅ Study guides
- ✅ Technical documentation
- ❌ Scanned images (need OCR setup)
- ❌ Word docs (.docx - convert to PDF first)

### Good Test Questions
```
"Summarize the main topics in this document"
"What are the key concepts?"
"Explain [specific concept] from my notes"
"Give an example of [topic]"
```

---

## URLs Reference

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| RAG Chat | http://localhost:3000/rag |
| Backend | http://localhost:8080 |
| API Docs | http://localhost:8080/swagger-ui.html |
| DB Console | http://localhost:8080/h2-console |
| Ollama | http://localhost:11434 |

---

## Stopping Everything

```powershell
# In each terminal, press: Ctrl + C

# Clear ports if needed:
netstat -ano | findstr :8080    # Find process
taskkill /PID <PID> /F          # Kill it
```

---

## Next Steps

- 📖 Read: `RAG_SETUP_GUIDE.md` for detailed config
- 🧪 Run: `Test-RAG.ps1` for automated testing
- 📝 Check: `RAG_IMPLEMENTATION_COMPLETE.md` for full docs
- 🎯 Try: Upload different documents and ask various questions

---

**That's it! You're ready to use RAG.** 🎉

Questions? Check the main guides or look at error messages carefully—they usually tell you what's wrong.

