package com.example.studybuddy.controller;

import com.example.studybuddy.dto.RAGQuestionRequest;
import com.example.studybuddy.entity.DocumentChunk;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.entity.UserDocument;
import com.example.studybuddy.repository.UserDocumentRepository;
import com.example.studybuddy.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/rag")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class RAGController {

    private final DocumentExtractionService documentExtractionService;
    private final DocumentProcessingService documentProcessingService;
    private final VectorSearchService vectorSearchService;
    private final GroqService groqService;
    private final UserDocumentRepository documentRepository;

    /**
     * Upload a document (PDF or image) for RAG indexing
     * By default uses dummy user for testing
     */
    @PostMapping("/upload")
    public ResponseEntity<?> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("subject") String subject,
            Authentication auth) {

        try {
            // Get user (or use dummy user for testing)
            User user = null;
            if (auth != null && auth.getPrincipal() instanceof User) {
                user = (User) auth.getPrincipal();
            } else {
                // Dummy user for testing
                user = new User();
                user.setId(1L);
                user.setEmail("testuser@example.com");
            }

            // Validate file
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
            }

            String fileName = file.getOriginalFilename();
            if (!fileName.matches("(?i).*\\.(pdf|png|jpg|jpeg|gif)$")) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Unsupported file type. Use PDF or image."));
            }

            // Extract text from document
            System.out.println("Extracting text from: " + fileName);
            String rawText = documentExtractionService.extract(file);

            // Create document record
            UserDocument userDocument = new UserDocument();
            userDocument.setFileName(fileName);
            userDocument.setSubject(subject);
            userDocument.setUser(user);
            userDocument.setFileType(fileName.toLowerCase().endsWith(".pdf") ? "PDF" : "IMAGE");
            userDocument.setProcessed(false);
            userDocument = documentRepository.save(userDocument);

            // Process document asynchronously (don't make user wait)
            documentProcessingService.processDocumentAsync(userDocument, rawText);

            return ResponseEntity.ok(Map.of(
                    "message", "Document uploaded successfully",
                    "documentId", userDocument.getId(),
                    "fileName", fileName,
                    "subject", subject,
                    "status", "Processing in background..."
            ));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to process document: " + e.getMessage()));
        }
    }

    /**
     * Ask a question and get answers based on uploaded documents (RAG)
     * The AI will use your documents as context, not generic knowledge
     */
    @PostMapping("/ask")
    public ResponseEntity<?> askWithContext(
            @RequestBody RAGQuestionRequest request,
            Authentication auth) {

        try {
            // Get user (or use dummy user for testing)
            User user = null;
            if (auth != null && auth.getPrincipal() instanceof User) {
                user = (User) auth.getPrincipal();
            } else {
                // Dummy user for testing
                user = new User();
                user.setId(1L);
                user.setEmail("testuser@example.com");
            }

            String question = request.getQuestion();
            if (question == null || question.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Question cannot be empty"));
            }

            // Step 1: Find relevant chunks using semantic search
            List<DocumentChunk> relevantChunks = vectorSearchService.findRelevantChunks(
                    question,
                    user,
                    request.getSubject(),
                    request.getTopK()
            );

            if (relevantChunks.isEmpty()) {
                // Fallback: use regular AI without context
                String answer = groqService.getChatResponse(question);
                return ResponseEntity.ok(Map.of(
                        "answer", answer,
                        "sourceCount", 0,
                        "message", "No relevant documents found. Using general knowledge."
                ));
            }

            // Step 2: Build context string from chunks
            String context = relevantChunks.stream()
                    .map(chunk -> "--- From: " + chunk.getDocument().getFileName() + 
                                 " (Subject: " + chunk.getDocument().getSubject() + ")" +
                                 " ---\n" + chunk.getContent())
                    .collect(Collectors.joining("\n\n"));

            // Step 3: Build augmented prompt with context
            String augmentedPrompt = """
You are a study assistant helping a student. Answer the student's question using ONLY 
the context provided from their own study materials and notes.

IMPORTANT RULES:
- If the answer is in the context, provide a clear, educational explanation
- If the answer isn't in the context, say "This information isn't in your study materials"
- Reference which document/topic the information came from
- Be concise but thorough
- Cite specific sections when relevant

CONTEXT FROM STUDENT'S MATERIALS:
%s

STUDENT'S QUESTION:
%s

Provide your answer:
""".formatted(context, question);

            // Step 4: Send augmented prompt to Groq
            String answer = groqService.askQuestion(augmentedPrompt);

            // Return answer + metadata
            return ResponseEntity.ok(Map.of(
                    "answer", answer,
                    "sourceCount", relevantChunks.size(),
                    "sources", relevantChunks.stream()
                            .map(chunk -> Map.of(
                                    "document", chunk.getDocument().getFileName(),
                                    "subject", chunk.getDocument().getSubject(),
                                    "relevanceScore", chunk.getRelevanceScore()
                            ))
                            .collect(Collectors.toList())
            ));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to process question: " + e.getMessage()));
        }
    }

    /**
     * List user's uploaded documents
     */
    @GetMapping("/documents")
    public ResponseEntity<?> listDocuments(Authentication auth) {
        try {
            User user = null;
            if (auth != null && auth.getPrincipal() instanceof User) {
                user = (User) auth.getPrincipal();
            } else {
                user = new User();
                user.setId(1L);
                user.setEmail("testuser@example.com");
            }

            List<UserDocument> documents = documentRepository.findByUser(user);

            List<Map<String, Object>> result = documents.stream()
                    .map(doc -> Map.of(
                            "id", doc.getId(),
                            "fileName", (Object) doc.getFileName(),
                            "subject", (Object) doc.getSubject(),
                            "fileType", (Object) doc.getFileType(),
                            "processed", doc.isProcessed(),
                            "totalChunks", doc.getTotalChunks(),
                            "uploadedAt", doc.getUploadedAt().toString()
                    ))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(Map.of(
                    "documents", result,
                    "totalCount", documents.size()
            ));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to list documents: " + e.getMessage()));
        }
    }

    /**
     * Delete a document and its chunks
     */
    @DeleteMapping("/documents/{documentId}")
    public ResponseEntity<?> deleteDocument(
            @PathVariable Long documentId,
            Authentication auth) {

        try {
            UserDocument document = documentRepository.findById(documentId)
                    .orElseThrow(() -> new RuntimeException("Document not found"));

            // Optional: verify ownership
            documentProcessingService.deleteDocument(documentId);

            return ResponseEntity.ok(Map.of("message", "Document deleted successfully"));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to delete document: " + e.getMessage()));
        }
    }

    /**
     * Get document processing status
     */
    @GetMapping("/documents/{documentId}/status")
    public ResponseEntity<?> getDocumentStatus(@PathVariable Long documentId) {
        try {
            UserDocument document = documentRepository.findById(documentId)
                    .orElseThrow(() -> new RuntimeException("Document not found"));

            return ResponseEntity.ok(Map.of(
                    "documentId", document.getId(),
                    "fileName", document.getFileName(),
                    "processed", document.isProcessed(),
                    "totalChunks", document.getTotalChunks(),
                    "status", document.isProcessed() ? "Ready" : "Processing..."
            ));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Failed to get status: " + e.getMessage()));
        }
    }
}

