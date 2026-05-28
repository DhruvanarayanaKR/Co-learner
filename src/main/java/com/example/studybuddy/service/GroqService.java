package com.example.studybuddy.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class GroqService {

    @Value("${groq.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate;

    public GroqService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    private static final String URL = "https://api.groq.com/openai/v1/chat/completions";

    public String callLLM(String prompt) {

        try {
            Map<String, Object> body = new HashMap<>();
            body.put("model", "llama-3.3-70b-versatile");

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "user", "content", prompt));

            body.put("messages", messages);

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(apiKey);
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> request =
                    new HttpEntity<>(body, headers);

            ResponseEntity<Map> response =
                    restTemplate.postForEntity(URL, request, Map.class);

            Map responseBody = response.getBody();

            System.out.println("GROQ RESPONSE: " + responseBody);

            if (responseBody == null || !responseBody.containsKey("choices")) {
                return "ERROR: Invalid response from Groq API";
            }

            List choices = (List) responseBody.get("choices");

            if (choices.isEmpty()) {
                return "ERROR: No choices returned";
            }

            Map choice = (Map) choices.get(0);
            Map message = (Map) choice.get("message");

            return message.get("content").toString();

        } catch (Exception e) {
            e.printStackTrace();
            return "ERROR: " + e.getMessage();
        }
    }
    public String getChatResponse(String input) {
        String prompt = """
You are a study assistant.

STRICT RULES:
- DO NOT generate quizzes
- ONLY explain clearly

Explain:
""" + input;

        return callLLM(prompt);
    }

    public String getQuizResponse(String topic) {
        String prompt = """
You are a quiz generator.

STRICT RULES:
- Return ONLY JSON
- NO text outside JSON

Generate 5 MCQs on "%s"

Format:
[
  {
    "question": "...",
    "options": ["A","B","C","D"],
    "correct": "A",
    "explanation": "..."
  }
]
""".formatted(topic);

         return callLLM(prompt);
    }

    public String askQuestion(String customPrompt) {
        return callLLM(customPrompt);
    }
}