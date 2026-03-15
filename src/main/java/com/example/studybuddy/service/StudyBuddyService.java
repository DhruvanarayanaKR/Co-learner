package com.example.studybuddy.service;


import com.example.studybuddy.model.QueryHistory;
import com.example.studybuddy.repository.QueryHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
@RequiredArgsConstructor
public class StudyBuddyService {

    private final QueryHistoryRepository repository;

    @Value("${openai.api.key}")
    private String apiKey;



    public String askAI(String question) {

        RestTemplate restTemplate = new RestTemplate();

        String url = "https://api.groq.com/openai/v1/chat/completions";

        Map<String, Object> body = new HashMap<>();
        body.put("model", "llama-3.3-70b-versatile");

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "user", "content", question));

        body.put("messages", messages);

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Bearer " + apiKey);
        headers.set("Content-Type", "application/json");

        HttpEntity<Map<String, Object>> request =
                new HttpEntity<>(body, headers);

        Map<String, Object> response =
                restTemplate.postForObject(url, request, Map.class);

        List choices = (List) response.get("choices");
        Map choice = (Map) choices.get(0);
        Map message = (Map) choice.get("message");

        String answer = (String) message.get("content");

        repository.save(new QueryHistory(null, question, answer));

        return answer;
    }

    public List<QueryHistory> history() {
        return repository.findAll();
    }
}
