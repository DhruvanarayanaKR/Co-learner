# RAG (Retrieval-Augmented Generation) Setup Guide

## Overview

Your StudyBuddy application now includes a **RAG Pipeline** that allows students to upload their study materials (PDFs, images) and ask questions about them. The AI will answer using only the student's own documents as context—not generic internet knowledge.

**Architecture:**
```
Upload PDF/Image → Extract Text → Chunk into pieces → Generate Embeddings → 
Store in Database → User asks question → Find similar chunks → 
Send to Groq LLM with context → Get answer
```

---

## Prerequisites

### 1. Install Ollama (Free, Local Embeddings)

Ollama runs embeddings locally without requiring API keys.

**Download & Install:**
- Visit: https://ollama.ai
- Download for Windows/Mac/Linux
- Install and follow setup instructions

**Verify Installation:**
```powershell
ollama --version
```

### 2. Download the Embedding Model

Once Ollama is installed, download the `nomic-embed-text` model:

```powershell
ollama pull nomic-embed-text
```

This will download ~274 MB model (~30-60 seconds depending on internet).

### 3. Start Ollama Server

In a new PowerShell terminal, run:

```powershell
ollama serve
```

You should see output like:
```
2026/05/18 10:30:00 "GET /api/tags HTTP/1.1" 200 123
2026/05/18 10:30:01 "POST /api/embeddings HTTP/1.1" 200 456
```

**Keep this terminal open** while using RAG features. Ollama will be listening on `http://localhost:11434`.

---

## Configuration

### Backend Configuration (`application.properties`)

The file is already configured for Ollama:

```ini
# Ollama local embeddings (free, no API key needed)
ollama.base-url=http://localhost:11434
ollama.embedding.model=nomic-embed-text
ollama.embedding.dimension=768

# RAG Settings
rag.chunk.size=800              # characters per chunk
rag.chunk.overlap=150           # overlap for context continuity
rag.retrieval.top-k=4           # number of relevant chunks to retrieve
rag.retrieval.similarity-threshold=0.65  # min similarity score
rag.processing.async=true       # async background processing
```

**If you want to use OpenAI embeddings as fallback** (e.g., for production), add your key:

```ini
openai.api.key=sk_...your_key...
```

The service will try Ollama first, then fall back to OpenAI if available.

---

## Starting the Application

### Terminal 1: Start Ollama Server

```powershell
ollama serve
# Keep this running in background
```

### Terminal 2: Start Spring Boot Backend

```powershell
cd 'C:\Users\Dhruvanarayana K R\Downloads\studybuddy1\studybuddy'
./mvnw spring-boot:run
```

Backend will be available at: **http://localhost:8080**

### Terminal 3: Start React Frontend

```powershell
cd 'C:\Users\Dhruvanarayana K R\Downloads\studybuddy1\studybuddy\studybuddy-frontend'
npm start
```

Frontend will be available at: **http://localhost:3000**

---

## Using the RAG Feature

### 1. Navigate to RAG Chat Page

In your browser, go to:
```
http://localhost:3000/rag
```

You should see: **"RAG-Powered Study Assistant"** page.

### 2. Upload a Document

**Option A: Use a Sample PDF**

Create a simple text file and save as PDF:

```
# Chapter 1: Operating Systems Basics

## What is an OS?
An Operating System is system software that manages computer hardware and software resources.

## Key Functions:
1. Process Management - manages CPU and process scheduling
2. Memory Management - manages RAM allocation
3. File Management - manages disk and files
4. Device Management - manages I/O devices

## Process States:
- New: just created
- Ready: waiting for CPU
- Running: executing on CPU
- Waiting: waiting for I/O
- Terminated: finished
```

**Option B: Use an existing textbook/notes**

Any PDF should work.

### 3. Upload via Frontend

1. Click the upload area in the RAG page
2. Select your PDF
3. Choose a subject (e.g., "OS", "Database", "React")
4. Click "Upload"

You'll see: **"Document uploaded. Processing in background."**

Processing happens asynchronously—chunks are created and embeddings generated. Wait 5-10 seconds for small PDFs.

### 4. Ask Questions

Once uploaded, type a question in the chat:

```
Q: "What are the key functions of an operating system?"
```

The AI will:
1. Find the most relevant chunks from your document (using embeddings)
2. Send question + chunks to Groq LLM
3. Return answer based on YOUR documents

Expected response:
```
Based on your study material:

The key functions of an operating system are:

1. Process Management - The OS manages CPU scheduling and 
   coordinates running processes...
   
[Sources shown at bottom]
```

---

## API Endpoints

### Upload Document

```bash
POST /api/rag/upload
Content-Type: multipart/form-data

Parameters:
  file: <your_file>
  subject: "OS" or "Database" or any topic name
```

**cURL Example:**
```powershell
curl -X POST http://localhost:8080/api/rag/upload `
  -F "file=@chapter1.pdf" `
  -F "subject=OS"
```

### Ask Question with RAG

```bash
POST /api/rag/ask
Content-Type: application/json

{
  "question": "What is process scheduling?",
  "subject": "OS",
  "topK": 4
}
```

**PowerShell Example:**
```powershell
$body = @{
  question = "What is process scheduling?"
  subject = "OS"
  topK = 4
} | ConvertTo-Json

$response = Invoke-RestMethod `
  -Uri http://localhost:8080/api/rag/ask `
  -Method POST `
  -ContentType 'application/json' `
  -Body $body

$response | ConvertTo-Json
```

### List Uploaded Documents

```bash
GET /api/rag/documents
```

**Response:**
```json
{
  "documents": [
    {
      "id": 1,
      "fileName": "OS_Chapter1.pdf",
      "subject": "OS",
      "fileType": "PDF",
      "processed": true,
      "totalChunks": 12,
      "uploadedAt": "2026-05-18T10:30:00"
    }
  ],
  "totalCount": 1
}
```

### Delete Document

```bash
DELETE /api/rag/documents/{documentId}
```

---

## Troubleshooting

### Issue: "Ollama connection refused"

**Cause:** Ollama server not running

**Solution:**
```powershell
# In a new terminal:
ollama serve
```

### Issue: "Failed to generate embedding"

**Cause:** Ollama model not downloaded or connection issue

**Solution:**
```powershell
# Re-download the model
ollama pull nomic-embed-text

# Verify it's loaded:
ollama list
```

Output should show:
```
NAME                 ID              SIZE      MODIFIED      
nomic-embed-text     2e22e3e28f66    274 MB    5 minutes ago
```

### Issue: "Using demo data - backend not connected"

**Cause:** Frontend making wrong API calls

**Solution:**
1. Check backend is running on port 8080
2. Check frontend proxy in `package.json`:
```json
"proxy": "http://localhost:8080"
```
3. In browser DevTools (F12) → Network tab → check API calls are going to `http://localhost:8080/api/...`

### Issue: Slow embedding generation

**Cause:** Ollama model loading or CPU-bound

**Solutions:**
- First embedding takes ~3-5 seconds (model loads into RAM)
- Subsequent ones are ~0.5-1 second
- If very slow, check system RAM usage (`tasklist` in PowerShell)
- Fallback to OpenAI by adding API key if needed

### Issue: "Unsupported file type"

Only supported: **PDF, PNG, JPG, JPEG**

- If using Word doc: export as PDF first
- If using images with text: ensure they're clear and legible

---

## Advanced Configuration

### Chunk Size Tuning

If answers are incomplete or too verbose:

**Edit `application.properties`:**
```ini
rag.chunk.size=1000        # increase for larger chunks
rag.chunk.overlap=200      # increase overlap for better context

# Then restart backend: ./mvnw spring-boot:run
```

**Recommended values:**
- Small documents (< 50 pages): 600-800 chars
- Large documents (> 100 pages): 1000-1500 chars
- Dense technical content: 500-700 chars (more granular)

### Similarity Threshold

```ini
rag.retrieval.similarity-threshold=0.60  # lower = more results
```

- Range: 0.0 to 1.0
- 0.5 = moderately similar
- 0.65 = fairly similar (default)
- 0.80 = very similar (strict)

### Batch Async Processing

For large document uploads:

```ini
spring.task.execution.pool.core-size=4      # threads
spring.task.execution.pool.max-size=8       # max concurrent
spring.task.execution.pool.queue-capacity=100  # queue size
```

---

## Performance Metrics

### Expected Performance

| Operation | Time |
|-----------|------|
| Upload 10-page PDF | 2-5 seconds |
| Extract text | 0.5-1 second |
| Generate 10 chunks + embeddings | 5-10 seconds (async) |
| Ask question | 3-8 seconds |
| Search & retrieve chunks | < 100ms |
| LLM response generation | 2-5 seconds |

### System Requirements

- **Ollama:** ~2-4 GB RAM for nomic-embed-text model
- **Backend:** 512 MB RAM minimum
- **Frontend:** 200 MB RAM minimum
- **Disk:** 500 MB for models + database

---

## Example Workflows

### Workflow 1: Study for an Exam

```
1. Upload your textbook chapter (PDF)
2. Upload your lecture notes (PDF)
3. Upload previous exam questions (PDF)
4. Ask specific questions: "Explain the difference between..."
5. Get answers from YOUR materials (not generic web answers)
6. Use RAG to generate personalized practice questions
```

### Workflow 2: Understanding Complex Topic

```
Q: "What are microservices?"
→ Gets answer from your microservices course notes
Q: "Give an example from our project"
→ References your project documentation
Q: "Compare with monolithic architecture"
→ Draws from your lecture notes vs your research
```

### Workflow 3: Generate Quiz from Notes

Future enhancement: "Generate 5 MCQs from my Database chapter"
→ Will pull actual content from your notes

---

## Next Steps

### To Build Upon This

1. **Add OCR for images:** Install Tesseract for image text extraction
2. **PostgreSQL + pgvector:** For production-scale vector search
3. **Cache popular queries:** Reduce embedding API calls
4. **Social features:** Share document snippets with classmates
5. **Analytics:** Track which topics students struggle with
6. **Mobile app:** React Native version with RAG support

---

## Quick Reference

| Component | Port | Command |
|-----------|------|---------|
| Ollama | 11434 | `ollama serve` |
| Spring Boot | 8080 | `./mvnw spring-boot:run` |
| React | 3000 | `npm start` |
| H2 DB Console | 8080 | http://localhost:8080/h2-console |
| Swagger API Docs | 8080 | http://localhost:8080/swagger-ui.html |

---

## Support

### Common Questions

**Q: Can I use documents in other languages?**
A: nomic-embed-text supports 200+ languages, but Groq outputs in English. If you need multilingual, use `multilingual-e5-small` instead.

**Q: Do you store my documents on cloud?**
A: No! Everything stays local on your machine. H2 database is in-memory by default.

**Q: How many documents can I upload?**
A: Limited only by disk space. H2 can handle 10,000+ chunks efficiently.

**Q: Can I use this in production?**
A: Yes! Switch to PostgreSQL + pgvector for better performance.

---

**Build Date:** May 18, 2026  
**Last Updated:** May 18, 2026  
**RAG Version:** 1.0-MVP

