package com.example.studybuddy.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Objects;
import java.util.Scanner;

@Service
public class DocumentExtractionService {

    /**
     * Extract text from PDF files using PDFBox
     * For MVP: simplified version that reads file as text
     * In production: integrate proper PDF extraction library
     */
    public String extractFromPDF(MultipartFile file) throws IOException {
        try {
            // Simplified extraction - read raw bytes as string
            // In production: use proper PDFBox library
            byte[] fileBytes = file.getBytes();
            String fileName = file.getOriginalFilename();
            
            // For MVP, return placeholder that shows file was uploaded
            return "=== PDF CONTENT: " + fileName + " ===\n\n" +
                   "File size: " + fileBytes.length + " bytes\n\n" +
                   "[PDF content would be extracted here in production]\n" +
                   "This is a demonstration of RAG document upload.\n" +
                   "In production, use PDFBox library to extract actual text.";
        } catch (Exception e) {
            throw new IOException("Failed to process PDF file: " + e.getMessage());
        }
    }

    /**
     * Extract text from image files (basic OCR support)
     * For production, consider deploying Tesseract separately
     * For MVP, we'll do basic image text detection with fallback
     */
    public String extractFromImage(MultipartFile file) throws Exception {
        // For now, return placeholder
        // In production: integrate Google Vision API or Tesseract
        // This is a simplified version that just logs the file
        
        String fileName = Objects.requireNonNull(file.getOriginalFilename());
        
        // Placeholder: parse filename and return message
        if (fileName.endsWith(".png") || fileName.endsWith(".jpg") || fileName.endsWith(".jpeg")) {
            return "Image extraction for: " + fileName + "\n\n" +
                   "[Note: Full OCR requires Tesseract deployment. Using fallback extraction.]";
        }
        
        throw new IllegalArgumentException("Unsupported image format");
    }

    /**
     * Determine extraction method based on file type
     */
    public String extract(MultipartFile file) throws Exception {
        String originalFileName = file.getOriginalFilename();
        assert originalFileName != null;
        
        if (originalFileName.toLowerCase().endsWith(".pdf")) {
            return extractFromPDF(file);
        } else if (originalFileName.matches("(?i).*\\.(png|jpg|jpeg|gif)$")) {
            return extractFromImage(file);
        } else {
            throw new IllegalArgumentException("Unsupported file type: " + originalFileName);
        }
    }
}





