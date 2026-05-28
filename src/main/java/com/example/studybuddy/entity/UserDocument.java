package com.example.studybuddy.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_documents")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDocument {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fileName;
    
    @Column(nullable = false)
    private String fileType;        // "PDF" or "IMAGE"
    
    @Column(nullable = false)
    private String subject;         // user tags it — "OS", "DBMS", "React" etc
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @Column(nullable = false)
    private LocalDateTime uploadedAt = LocalDateTime.now();
    
    @Column(nullable = false)
    private boolean processed = false;      // false until chunking is done
    
    @Column(nullable = false)
    private int totalChunks = 0;
    
    @Column(columnDefinition = "TEXT")
    private String originalContent;         // store processed raw text
    
    @PrePersist
    protected void onCreate() {
        uploadedAt = LocalDateTime.now();
    }
}

