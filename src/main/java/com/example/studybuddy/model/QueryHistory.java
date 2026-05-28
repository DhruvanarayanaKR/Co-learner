package com.example.studybuddy.model;

import jakarta.persistence.*;
import lombok.*;
@Entity
public class QueryHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String question;

    @Column(length = 5000)
    private String response;

    public QueryHistory(){}

    public QueryHistory(Long id, String question, String response){
        this.id = id;
        this.question = question;
        this.response = response;
    }

    // getters & setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String getResponse() {
        return response;
    }

    public void setResponse(String response) {
        this.response = response;
    }

}