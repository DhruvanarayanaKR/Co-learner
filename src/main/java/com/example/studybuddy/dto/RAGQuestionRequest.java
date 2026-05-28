package com.example.studybuddy.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RAGQuestionRequest {
    private String question;
    private String subject;        // optional: filter by subject
    private int topK = 4;          // number of chunks to retrieve (default 4)
}

