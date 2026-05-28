package com.example.studybuddy.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "document_chunks")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DocumentChunk {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id", nullable = false)
    private UserDocument document;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;         // the actual text chunk

    @Column(nullable = false)
    private int chunkIndex;         // position in original document
    
    // Store embedding as JSON array string for H2
    // e.g., "[0.123, -0.456, 0.789, ...]"
    @Column(columnDefinition = "LONGTEXT")
    private String embedding;       // serialized float array as JSON
    
    @Column(nullable = true)
    private String pageNumber;
    
    @Column(nullable = false)
    private double relevanceScore = 0.0;
}

