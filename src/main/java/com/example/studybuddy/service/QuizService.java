package com.example.studybuddy.service;



import com.example.studybuddy.model.QuizResult;
import com.example.studybuddy.repository.QuizResultRepository;
import org.springframework.stereotype.Service;

@Service
public class QuizService {

    private final QuizResultRepository repo;

    public QuizService(QuizResultRepository repo){
        this.repo = repo;
    }

    public void saveResult(QuizResult result){
        repo.save(result);
    }
}