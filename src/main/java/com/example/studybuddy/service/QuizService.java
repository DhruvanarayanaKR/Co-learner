package com.example.studybuddy.service;

import org.springframework.stereotype.Service;

@Service
public class QuizService {

    private final GroqService groqService;

    public QuizService(GroqService groqService) {
        this.groqService = groqService;
    }

    public String generateQuiz(String topic) {

        String prompt = """
You are a quiz generator.

STRICT RULES:
- Return ONLY valid JSON
- NO explanation outside JSON
- NO markdown

Generate exactly 5 MCQs on "%s"

Format:
[
  {
    "question": "Question text",
    "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
    "correct": "A",
    "explanation": "Why correct"
  }
]
""".formatted(topic);

        return groqService.callLLM(prompt);
    }
}