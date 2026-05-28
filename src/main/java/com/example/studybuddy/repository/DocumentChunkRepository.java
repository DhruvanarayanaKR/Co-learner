package com.example.studybuddy.repository;

import com.example.studybuddy.entity.DocumentChunk;
import com.example.studybuddy.entity.UserDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentChunkRepository extends JpaRepository<DocumentChunk, Long> {
    
    List<DocumentChunk> findByDocument(UserDocument document);
    
    List<DocumentChunk> findByDocumentOrderByChunkIndexAsc(UserDocument document);
}

