package com.example.studybuddy.service;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ChunkingService {

    private static final int CHUNK_SIZE = 800;      // characters
    private static final int OVERLAP = 150;          // overlap between chunks to preserve context

    /**
     * Split text into overlapping chunks for RAG processing.
     * Overlap ensures context isn't lost at chunk boundaries.
     * 
     * Strategy:
     * 1. Split by paragraphs (respects natural content boundaries)
     * 2. Combine paragraphs into chunks of ~800 characters
     * 3. Add 150 character overlap between chunks
     */
    public List<String> chunkText(String text) {
        List<String> chunks = new ArrayList<>();
        
        if (text == null || text.trim().isEmpty()) {
            return chunks;
        }

        // Split by paragraph boundaries (double newlines, spaces)
        String[] paragraphs = text.split("\n\n+");
        StringBuilder currentChunk = new StringBuilder();

        for (String paragraph : paragraphs) {
            String trimmedParagraph = paragraph.trim();
            
            if (trimmedParagraph.isEmpty()) {
                continue;
            }

            // Check if adding this paragraph exceeds chunk size
            if (currentChunk.length() + trimmedParagraph.length() + 2 > CHUNK_SIZE) {
                
                if (currentChunk.length() > 0) {
                    // Save current chunk
                    String finalChunk = currentChunk.toString().trim();
                    chunks.add(finalChunk);
                    
                    // Keep last 'overlap' characters for context continuity
                    String lastPart = finalChunk;
                    int startIdx = Math.max(0, lastPart.length() - OVERLAP);
                    currentChunk = new StringBuilder(lastPart.substring(startIdx));
                    currentChunk.append("\n\n");
                }
            }
            
            if (currentChunk.length() > 0) {
                currentChunk.append("\n\n");
            }
            currentChunk.append(trimmedParagraph);
        }

        // Don't forget the last chunk
        if (currentChunk.length() > 0) {
            chunks.add(currentChunk.toString().trim());
        }

        return chunks.isEmpty() ? List.of(text) : chunks;  // fallback: return whole text as one chunk
    }

    /**
     * Get chunk size for reference
     */
    public int getChunkSize() {
        return CHUNK_SIZE;
    }

    /**
     * Get overlap size for reference
     */
    public int getOverlap() {
        return OVERLAP;
    }
}

