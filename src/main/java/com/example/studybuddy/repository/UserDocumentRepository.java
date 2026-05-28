package com.example.studybuddy.repository;

import com.example.studybuddy.entity.UserDocument;
import com.example.studybuddy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserDocumentRepository extends JpaRepository<UserDocument, Long> {
    
    List<UserDocument> findByUser(User user);
    
    List<UserDocument> findByUserAndSubject(User user, String subject);
    
    List<UserDocument> findByUserAndProcessedTrue(User user);
    
    List<UserDocument> findByUserAndProcessedFalse(User user);
}

