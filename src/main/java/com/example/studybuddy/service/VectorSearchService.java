package com.example.studybuddy.service;

import com.example.studybuddy.entity.DocumentChunk;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.entity.UserDocument;
import com.example.studybuddy.repository.DocumentChunkRepository;
import com.example.studybuddy.repository.UserDocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VectorSearchService {

    private final DocumentChunkRepository chunkRepository;
    private final UserDocumentRepository documentRepository;
    private final EmbeddingService embeddingService;

    /**
     * Find the most relevant chunks for a query using semantic similarity
     * 
     * @param query - user's question
     * @param user - the user asking
     * @param subject - optional filter by subject
     * @param topK - number of top chunks to return (usually 3-5)
     * @return list of most relevant chunks, sorted by relevance score
     */
    public List<DocumentChunk> findRelevantChunks(
            String query,
            User user,
            String subject,
            int topK) {

        // Step 1: Embed the user's question
        float[] queryEmbedding = embeddingService.generateEmbedding(query);

        // Step 2: Get all documents for this user
        List<UserDocument> userDocuments;
        if (subject != null && !subject.isEmpty()) {
            userDocuments = documentRepository.findByUserAndSubject(user, subject);
        } else {
            userDocuments = documentRepository.findByUser(user);
        }

        if (userDocuments.isEmpty()) {
            return List.of();  // no documents uploaded yet
        }

        // Step 3: Get all chunks from these documents
        List<DocumentChunk> allChunks = userDocuments.stream()
                .flatMap(doc -> chunkRepository.findByDocument(doc).stream())
                .collect(Collectors.toList());

        if (allChunks.isEmpty()) {
            return List.of();  // no chunks processed yet
        }

        // Step 4: Score each chunk by cosine similarity to the query
        return allChunks.stream()
                .map(chunk -> {
                    float[] chunkEmbedding = embeddingService.deserializeEmbedding(chunk.getEmbedding());
                    double similarity = embeddingService.cosineSimilarity(queryEmbedding, chunkEmbedding);
                    chunk.setRelevanceScore(similarity);
                    return Map.entry(chunk, similarity);
                })
                .filter(entry -> entry.getValue() > 0.0)  // filter out negative similarity
                .sorted(Map.Entry.<DocumentChunk, Double>comparingByValue().reversed())
                .limit(topK)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }

    /**
     * Find relevant chunks without user context (for testing)
     */
    public List<DocumentChunk> findRelevantChunksGlobal(String query, int topK) {
        float[] queryEmbedding = embeddingService.generateEmbedding(query);
        List<DocumentChunk> allChunks = chunkRepository.findAll();

        return allChunks.stream()
                .map(chunk -> {
                    float[] chunkEmbedding = embeddingService.deserializeEmbedding(chunk.getEmbedding());
                    double similarity = embeddingService.cosineSimilarity(queryEmbedding, chunkEmbedding);
                    chunk.setRelevanceScore(similarity);
                    return Map.entry(chunk, similarity);
                })
                .filter(entry -> entry.getValue() > 0.0)
                .sorted(Map.Entry.<DocumentChunk, Double>comparingByValue().reversed())
                .limit(topK)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }

    /**
     * Get all chunks for a user, organized by document
     */
    public Map<UserDocument, List<DocumentChunk>> getChunksByDocument(User user) {
        List<UserDocument> documents = documentRepository.findByUser(user);

        return documents.stream()
                .collect(Collectors.toMap(
                        doc -> doc,
                        doc -> chunkRepository.findByDocumentOrderByChunkIndexAsc(doc)
                ));
    }
}

