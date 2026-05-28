package com.example.studybuddy.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.io.IOException;
import java.util.*;

@Service
public class EmbeddingService {

    @Value("${openai.api.key:}")
    private String openaiApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Local embeddings cache for development (optional)
    private static final Map<String, float[]> embeddingCache = new HashMap<>();

    /**
     * Generate embeddings for text using OpenAI API
     * Falls back to simple hash-based embeddings for development if API key not available
     */
    public float[] generateEmbedding(String text) {
        if (text == null || text.isEmpty()) {
            return new float[384];  // return zero vector
        }

        // Check cache first
        if (embeddingCache.containsKey(text)) {
            return embeddingCache.get(text);
        }

        try {
            // Try using OpenAI API if key is available
            if (openaiApiKey != null && !openaiApiKey.isEmpty() && !openaiApiKey.equals("")) {
                return generateEmbeddingFromOpenAI(text);
            }
        } catch (Exception e) {
            System.err.println("Failed to get OpenAI embedding, using fallback: " + e.getMessage());
        }

        // Fallback: generate deterministic embedding for development
        float[] embedding = generateFallbackEmbedding(text);
        embeddingCache.put(text, embedding);
        return embedding;
    }

    /**
     * Call OpenAI embedding API
     */
    private float[] generateEmbeddingFromOpenAI(String text) throws IOException {
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Bearer " + openaiApiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> request = new HashMap<>();
        request.put("model", "text-embedding-3-small");
        request.put("input", text);
        request.put("encoding_format", "float");

        HttpEntity<Map<String, Object>> httpRequest = new HttpEntity<>(request, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(
                    "https://api.openai.com/v1/embeddings",
                    httpRequest,
                    String.class
            );

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> responseBody = objectMapper.readValue(response.getBody(), Map.class);
                List<Map<String, Object>> data = (List<Map<String, Object>>) responseBody.get("data");
                if (!data.isEmpty()) {
                    List<Double> embeddingList = (List<Double>) data.get(0).get("embedding");
                    return embedingListToArray(embeddingList);
                }
            }
        } catch (Exception e) {
            throw new IOException("Failed to call OpenAI API: " + e.getMessage());
        }

        throw new IOException("Failed to generate embedding from OpenAI");
    }

    /**
     * Convert List<Double> to float[]
     */
    private float[] embedingListToArray(List<Double> list) {
        float[] array = new float[list.size()];
        for (int i = 0; i < list.size(); i++) {
            array[i] = list.get(i).floatValue();
        }
        return array;
    }

    /**
     * Fallback: Generate deterministic embedding vector from text
     * This is used for development when OpenAI API key is not available
     * Uses simple hash-based approach with text length and character distribution
     */
    private float[] generateFallbackEmbedding(String text) {
        float[] embedding = new float[384];  // same size as real embeddings

        // Use text hash for determinism
        int hash = text.hashCode();
        Random random = new Random(hash);

        // Generate 384-dimensional vector with values between -1 and 1
        for (int i = 0; i < embedding.length; i++) {
            embedding[i] = (random.nextFloat() * 2) - 1;
        }

        // Normalize to unit vector
        double norm = 0;
        for (float v : embedding) {
            norm += v * v;
        }
        norm = Math.sqrt(norm);

        for (int i = 0; i < embedding.length; i++) {
            embedding[i] = (float) (embedding[i] / norm);
        }

        return embedding;
    }

    /**
     * Serialize embedding vector to JSON string
     */
    public String serializeEmbedding(float[] embedding) {
        List<Float> list = new ArrayList<>();
        for (float f : embedding) {
            list.add(f);
        }
        try {
            return objectMapper.writeValueAsString(list);
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize embedding", e);
        }
    }

    /**
     * Deserialize embedding from JSON string
     */
    public float[] deserializeEmbedding(String embeddingJson) {
        try {
            List<Double> list = objectMapper.readValue(embeddingJson, List.class);
            return embedingListToArray(list);
        } catch (Exception e) {
            throw new RuntimeException("Failed to deserialize embedding", e);
        }
    }

    /**
     * CRITICAL: Calculate cosine similarity between two vectors
     * This is how we measure if two pieces of text are semantically similar
     * 
     * Range: -1 to 1
     * 1.0 = identical
     * 0.5 = similar
     * 0.0 = unrelated
     * -1.0 = opposite
     */
    public double cosineSimilarity(float[] vec1, float[] vec2) {
        if (vec1.length != vec2.length) {
            throw new IllegalArgumentException("Vectors must have same length");
        }

        double dotProduct = 0;
        double magnitude1 = 0;
        double magnitude2 = 0;

        for (int i = 0; i < vec1.length; i++) {
            dotProduct += vec1[i] * vec2[i];
            magnitude1 += vec1[i] * vec1[i];
            magnitude2 += vec2[i] * vec2[i];
        }

        magnitude1 = Math.sqrt(magnitude1);
        magnitude2 = Math.sqrt(magnitude2);

        if (magnitude1 == 0 || magnitude2 == 0) {
            return 0.0;  // handle zero vectors
        }

        return dotProduct / (magnitude1 * magnitude2);
    }

    /**
     * Clear embedding cache (useful for testing)
     */
    public void clearCache() {
        embeddingCache.clear();
    }
}

