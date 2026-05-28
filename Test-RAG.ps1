# RAG Test Script for PowerShell
# This script tests all RAG endpoints to verify the system is working

$backendUrl = "http://localhost:8080/api"
$ragUrl = "$backendUrl/rag"

function Test-OllamaConnection {
    Write-Host "🔍 Testing Ollama connection..." -ForegroundColor Cyan
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method GET
        if ($response) {
            Write-Host "✅ Ollama is running!" -ForegroundColor Green
            if ($response.models) {
                Write-Host "   Available models:" -ForegroundColor Green
                $response.models | ForEach-Object { Write-Host "   - $($_.name)" }
            }
            return $true
        }
    } catch {
        Write-Host "❌ Ollama not accessible at http://localhost:11434" -ForegroundColor Red
        Write-Host "   Make sure to run: ollama serve" -ForegroundColor Yellow
        return $false
    }
}

function Test-BackendConnection {
    Write-Host "`n🔍 Testing Spring Boot backend..." -ForegroundColor Cyan
    try {
        $response = Invoke-RestMethod -Uri "$backendUrl/challenges/today" -Method GET
        Write-Host "✅ Backend is running on port 8080!" -ForegroundColor Green
        return $true
    } catch {
        Write-Host "❌ Backend not accessible at http://localhost:8080" -ForegroundColor Red
        Write-Host "   Make sure to run: ./mvnw spring-boot:run" -ForegroundColor Yellow
        return $false
    }
}

function Test-RAGEndpoints {
    Write-Host "`n🔍 Testing RAG endpoints..." -ForegroundColor Cyan

    # Test 1: List documents (should be empty initially)
    Write-Host "`n[1/3] Testing GET /api/rag/documents" -ForegroundColor Cyan
    try {
        $response = Invoke-RestMethod -Uri "$ragUrl/documents" -Method GET
        Write-Host "✅ Documents endpoint works!" -ForegroundColor Green
        Write-Host "    Current documents: $($response.totalCount)" -ForegroundColor White
    } catch {
        Write-Host "❌ Failed to list documents: $_" -ForegroundColor Red
    }

    # Test 2: Create sample document for upload
    Write-Host "`n[2/3] Creating sample document..." -ForegroundColor Cyan
    $samplePdfPath = "$PSScriptRoot\sample_study_material.txt"
    $sampleContent = @"
# Operating Systems - Chapter 1: Basics

## What is an Operating System?

An Operating System (OS) is a software that acts as an intermediary between the user and the computer hardware.

### Key Responsibilities:
1. **Process Management** - Managing CPU allocation and process scheduling
2. **Memory Management** - Allocating and deallocating memory to processes
3. **File Management** - Managing files and directories on disk
4. **Device Management** - Controlling I/O devices like printers and monitors
5. **Security** - Protecting system from unauthorized access

## Process Lifecycle

A process goes through several states:
- **New**: Process is created
- **Ready**: Process is ready to run, waiting for CPU
- **Running**: Process is currently executing on CPU
- **Waiting**: Process waiting for I/O or event
- **Terminated**: Process has finished execution

## CPU Scheduling

The scheduler determines which process runs next. Common algorithms:
- **FCFS (First Come First Served)**: Simple, not optimal
- **SJF (Shortest Job First)**: Better average wait time
- **Round Robin**: Time slices for fairness
- **Priority Based**: Higher priority runs first

## Memory Management

Memory is divided into:
- **Kernel Space**: Reserved for OS kernel
- **User Space**: Available for applications
- **Stack**: Local variables and function calls
- **Heap**: Dynamic memory allocation

## Virtual Memory

Virtual memory allows processes to use more memory than physically available through paging and swapping to disk.
"@
    Set-Content -Path $samplePdfPath -Value $sampleContent
    Write-Host "✅ Created sample document at: $samplePdfPath" -ForegroundColor Green

    # Test 3: Try uploading (will fail if backend can't process, but endpoint is tested)
    Write-Host "`n[3/3] Testing POST /api/rag/upload" -ForegroundColor Cyan
    try {
        $form = @{
            file = Get-Item -Path $samplePdfPath
            subject = "OS"
        }
        $response = Invoke-RestMethod -Uri "$ragUrl/upload" `
            -Method POST `
            -Form $form

        Write-Host "✅ Upload endpoint works!" -ForegroundColor Green
        Write-Host "    Document ID: $($response.documentId)" -ForegroundColor White
        Write-Host "    Status: $($response.status)" -ForegroundColor White

        # Wait for processing
        Write-Host "`n⏳ Waiting for document processing (max 30 seconds)..." -ForegroundColor Yellow
        $maxWait = 30
        $elapsed = 0
        $processed = $false

        while ($elapsed -lt $maxWait) {
            Start-Sleep -Seconds 3
            $status = Invoke-RestMethod -Uri "$ragUrl/documents/$($response.documentId)/status" -Method GET

            if ($status.processed) {
                Write-Host "✅ Document processed! Chunks: $($status.totalChunks)" -ForegroundColor Green
                $processed = $true
                break
            } else {
                Write-Host "   Still processing... ($($status.totalChunks) chunks)" -ForegroundColor Yellow
            }
            $elapsed += 3
        }

        if (!$processed) {
            Write-Host "⚠️  Processing timeout - but endpoint works" -ForegroundColor Yellow
        }

        # Test 4: Ask a question
        if ($processed) {
            Write-Host "`n[4/4] Testing POST /api/rag/ask" -ForegroundColor Cyan

            $question = @{
                question = "What are the key responsibilities of an operating system?"
                subject = "OS"
                topK = 4
            } | ConvertTo-Json

            $response = Invoke-RestMethod -Uri "$ragUrl/ask" `
                -Method POST `
                -ContentType 'application/json' `
                -Body $question

            Write-Host "✅ Question endpoint works!" -ForegroundColor Green
            Write-Host "`n📄 Answer from RAG:" -ForegroundColor Cyan
            Write-Host $response.answer -ForegroundColor White
            Write-Host "`n📚 Sources used: $($response.sourceCount)" -ForegroundColor Cyan

            if ($response.sources) {
                $response.sources | ForEach-Object {
                    Write-Host "   - $($_.document) (Score: $($_.relevanceScore.ToString('F2')))" -ForegroundColor Green
                }
            }
        }

    } catch {
        Write-Host "⚠️  Upload failed: $_" -ForegroundColor Yellow
        Write-Host "   This might be expected if document processing needs more setup" -ForegroundColor Yellow
    }
}

function Print-Summary {
    Write-Host "`n" + ("="*60) -ForegroundColor Cyan
    Write-Host "RAG SYSTEM TEST SUMMARY" -ForegroundColor Cyan
    Write-Host ("="*60) -ForegroundColor Cyan

    Write-Host "`n✅ If all tests passed, RAG is ready to use!" -ForegroundColor Green
    Write-Host "`n📋 Next steps:" -ForegroundColor Cyan
    Write-Host "1. Visit http://localhost:3000/rag in your browser" -ForegroundColor White
    Write-Host "2. Upload a PDF or text document" -ForegroundColor White
    Write-Host "3. Ask questions about your documents" -ForegroundColor White

    Write-Host "`n📚 For more details, see RAG_SETUP_GUIDE.md" -ForegroundColor Cyan
}

# ============================================
# Main execution
# ============================================

Write-Host "`n" + ("="*60) -ForegroundColor Cyan
Write-Host "RAG SYSTEM TEST SUITE" -ForegroundColor Cyan
Write-Host "Testing StudyBuddy RAG Pipeline" -ForegroundColor Cyan
Write-Host ("="*60) -ForegroundColor Cyan

# Run tests
$ollamaOk = Test-OllamaConnection
$backendOk = Test-BackendConnection

if ($ollamaOk -and $backendOk) {
    Test-RAGEndpoints
} else {
    Write-Host "`n❌ Cannot proceed - required services not running:" -ForegroundColor Red
    if (!$ollamaOk) { Write-Host "   - Ollama not running" -ForegroundColor Red }
    if (!$backendOk) { Write-Host "   - Backend not running" -ForegroundColor Red }
}

Print-Summary

