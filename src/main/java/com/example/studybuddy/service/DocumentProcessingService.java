package com.example.studybuddy.service;

import com.example.studybuddy.entity.DocumentChunk;
import com.example.studybuddy.entity.UserDocument;
import com.example.studybuddy.repository.DocumentChunkRepository;
import com.example.studybuddy.repository.UserDocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DocumentProcessingService {

    private final UserDocumentRepository documentRepository;
    private final DocumentChunkRepository chunkRepository;
    private final ChunkingService chunkingService;
    private final EmbeddingService embeddingService;

    /**
     * Process a document asynchronously:
     * 1. Chunk the raw text
     * 2. Generate embeddings for each chunk
     * 3. Save chunks to database
     * 4. Mark document as processed
     * 
     * This runs in background so user doesn't have to wait
     */
    @Async
    @Transactional
    public void processDocumentAsync(UserDocument document, String rawText) {
        try {
            System.out.println("Starting async processing of document: " + document.getFileName());

            // Store the raw content in document
            document.setOriginalContent(rawText);
            documentRepository.save(document);

            // Step 1: Chunk the text
            List<String> chunks = chunkingService.chunkText(rawText);
            System.out.println("Created " + chunks.size() + " chunks from document");

            // Step 2 & 3: Generate embeddings and save chunks
            for (int i = 0; i < chunks.size(); i++) {
                String chunkText = chunks.get(i);

                // Generate embedding for this chunk
                float[] embedding = embeddingService.generateEmbedding(chunkText);
                String embeddingJson = embeddingService.serializeEmbedding(embedding);

                // Create chunk entity
                DocumentChunk chunk = new DocumentChunk();
                chunk.setDocument(document);
                chunk.setContent(chunkText);
                chunk.setChunkIndex(i);
                chunk.setEmbedding(embeddingJson);
                chunk.setPageNumber("N/A");  // could be extracted from PDF metadata if needed

                // Save chunk
                chunkRepository.save(chunk);
                
                if ((i + 1) % 10 == 0) {
                    System.out.println("  Processed " + (i + 1) + "/" + chunks.size() + " chunks");
                }
            }

            // Step 4: Mark document as processed
            document.setProcessed(true);
            document.setTotalChunks(chunks.size());
            documentRepository.save(document);

            System.out.println("Finished processing document: " + document.getFileName() + 
                             " (" + chunks.size() + " chunks)");

        } catch (Exception e) {
            System.err.println("Error processing document: " + e.getMessage());
            e.printStackTrace();
            
            // Mark as processed even if failed (avoid infinite retry)
            document.setProcessed(false);
            documentRepository.save(document);
        }
    }

    /**
     * Process document synchronously (useful for testing)
     */
    @Transactional
    public void processDocumentSync(UserDocument document, String rawText) {
        processDocumentAsync(document, rawText);
    }

    /**
     * Reprocess a document (useful if chunking strategy changes)
     */
    @Async
    @Transactional
    public void reprocessDocument(Long documentId) {
        UserDocument document = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        // Delete all existing chunks
        List<DocumentChunk> existingChunks = chunkRepository.findByDocument(document);
        chunkRepository.deleteAll(existingChunks);

        // Reprocess
        String originalContent = document.getOriginalContent();
        if (originalContent != null) {
            document.setProcessed(false);
            document.setTotalChunks(0);
            documentRepository.save(document);
            
            processDocumentAsync(document, originalContent);
        }
    }

    /**
     * Delete a document and all its chunks
     */
    @Transactional
    public void deleteDocument(Long documentId) {
        UserDocument document = documentRepository.findById(documentId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        // Delete all chunks first (foreign key constraint)
        List<DocumentChunk> chunks = chunkRepository.findByDocument(document);
        chunkRepository.deleteAll(chunks);

        // Delete document
        documentRepository.delete(document);
    }
}

