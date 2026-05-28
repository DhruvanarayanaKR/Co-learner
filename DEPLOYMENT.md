# 🌐 Deployment Guide - StudyBuddy AI

## Overview

This guide covers deploying StudyBuddy AI to production across multiple platforms.

---

## Pre-Deployment Checklist

- [ ] All tests passing locally
- [ ] API keys configured for production
- [ ] Database migrated to PostgreSQL
- [ ] Frontend optimized builds created
- [ ] SSL/HTTPS certificates obtained
- [ ] Domain name registered and configured
- [ ] Environment variables prepared
- [ ] Monitoring & logging setup
- [ ] Backup strategy defined

---

## Option 1: Docker + Docker Compose (Recommended for Local/Dev)

### Create Dockerfile for Backend

```dockerfile
# Dockerfile (in project root)
FROM maven:3.8.1-openjdk-17 as builder
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline

COPY . .
RUN mvn clean package -DskipTests

FROM openjdk:17-slim
COPY --from=builder /app/target/*.jar /app/app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
```

### Create Dockerfile for Frontend

```dockerfile
# studybuddy-frontend/Dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Create docker-compose.yml

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: studybuddy
      POSTGRES_USER: studybuddy_user
      POSTGRES_PASSWORD: secure_password_change_me
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/studybuddy
      SPRING_DATASOURCE_USERNAME: studybuddy_user
      SPRING_DATASOURCE_PASSWORD: secure_password_change_me
      GROQ_API_KEY: ${GROQ_API_KEY}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - postgres
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/api/auth/health"]
      interval: 10s
      timeout: 5s
      retries: 3

  frontend:
    build: ./studybuddy-frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    environment:
      REACT_APP_API_BASE_URL: http://backend:8080/api

volumes:
  postgres_data:
```

### Deploy with Docker Compose

```bash
# Create .env file with production values
cat > .env << EOF
GROQ_API_KEY=your_production_key
JWT_SECRET=your_production_secret_key_min_32_chars
EOF

# Start services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

---

## Option 2: AWS Deployment (ECS + RDS)

### 1. Create ECR Repository

```bash
# Create repository
aws ecr create-repository --repository-name studybuddy-api --region us-east-1

# Get repository URL
aws ecr describe-repositories --repository-names studybuddy-api

# Login to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com
```

### 2. Build and Push Image

```bash
# Build image tagged for ECR
docker build -t studybuddy-api:latest .
docker tag studybuddy-api:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/studybuddy-api:latest

# Push to ECR
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/studybuddy-api:latest
```

### 3. Create RDS PostgreSQL Database

```bash
aws rds create-db-instance \
  --db-instance-identifier studybuddy-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password your-secure-password \
  --allocated-storage 20 \
  --publicly-accessible false \
  --db-name studybuddy

# Get endpoint
aws rds describe-db-instances --db-instance-identifier studybuddy-db \
  --query 'DBInstances[0].Endpoint.Address'
```

### 4. Create ECS Cluster

```bash
# Create cluster
aws ecs create-cluster --cluster-name studybuddy-cluster

# Create task definition
aws ecs register-task-definition --cli-input-json file://task-definition.json
```

**task-definition.json**:
```json
{
  "family": "studybuddy-api",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "containerDefinitions": [
    {
      "name": "studybuddy-api",
      "image": "123456789.dkr.ecr.us-east-1.amazonaws.com/studybuddy-api:latest",
      "portMappings": [
        {
          "containerPort": 8080,
          "hostPort": 8080,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "SPRING_DATASOURCE_URL",
          "value": "jdbc:postgresql://studybuddy-db.*****.us-east-1.rds.amazonaws.com:5432/studybuddy"
        },
        {
          "name": "SPRING_DATASOURCE_USERNAME",
          "value": "admin"
        }
      ],
      "secrets": [
        {
          "name": "GROQ_API_KEY",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:123456789:secret:studybuddy/groq-key:groq-key::"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/studybuddy-api",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

### 5. Create Service

```bash
aws ecs create-service \
  --cluster studybuddy-cluster \
  --service-name studybuddy-api-service \
  --task-definition studybuddy-api \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx],securityGroups=[sg-xxx],assignPublicIp=ENABLED}"
```

---

## Option 3: Heroku Deployment

### 1. Create Heroku App

```bash
# Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create studybuddy-api
```

### 2. Add PostgreSQL

```bash
# Add Postgres add-on
heroku addons:create heroku-postgresql:hobby-dev -a studybuddy-api

# View connection string
heroku config:get DATABASE_URL
```

### 3. Set Environment Variables

```bash
heroku config:set \
  GROQ_API_KEY=your_key \
  JWT_SECRET=your_secret \
  -a studybuddy-api
```

### 4. Deploy

```bash
# From project root
heroku git:remote -a studybuddy-api
git push heroku main

# View logs
heroku logs --tail -a studybuddy-api

# Open app
heroku open -a studybuddy-api
```

---

## Option 4: DigitalOcean App Platform

### 1. Create app.yaml

```yaml
name: studybuddy
services:
- name: api
  github:
    repo: your-username/studybuddy
    branch: main
  build_command: mvn clean package
  dockerfile_path: Dockerfile
  http_port: 8080
  envs:
  - key: GROQ_API_KEY
    scope: RUN_AND_BUILD_TIME
    value: ${GROQ_API_KEY}
  - key: SPRING_DATASOURCE_URL
    value: postgresql://

- name: frontend
  github:
    repo: your-username/studybuddy
    branch: main
    source_dir: studybuddy-frontend
  build_command: npm run build
  http_port: 3000

databases:
- name: db
  engine: PG
  version: "15"
  production: true
```

### 2. Deploy

```bash
# Link repo
doctl apps create --spec app.yaml

# View deployment
doctl apps list
```

---

## Option 5: Google Cloud Run

### 1. Build and Push Image

```bash
# Enable Cloud Build API
gcloud services enable cloudbuild.googleapis.com

# Build image
gcloud builds submit --tag gcr.io/PROJECT_ID/studybuddy-api

# Or build locally
docker build -t gcr.io/PROJECT_ID/studybuddy-api .
docker push gcr.io/PROJECT_ID/studybuddy-api
```

### 2. Create Cloud SQL Instance

```bash
gcloud sql instances create studybuddy-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=us-central1

# Create database
gcloud sql databases create studybuddy --instance=studybuddy-db
```

### 3. Deploy to Cloud Run

```bash
gcloud run deploy studybuddy-api \
  --image gcr.io/PROJECT_ID/studybuddy-api \
  --platform managed \
  --region us-central1 \
  --set-env-vars SPRING_DATASOURCE_URL=jdbc:postgresql://... \
  --allow-unauthenticated
```

---

## Option 6: Traditional VPS (AWS EC2, Linode, etc.)

### 1. SSH into Server

```bash
ssh -i key.pem ubuntu@your-server-ip
```

### 2. Install Dependencies

```bash
# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Install Java
sudo apt-get install openjdk-17-jdk -y

# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Nginx
sudo apt-get install nginx -y
```

### 3. Setup Application

```bash
# Create app directory
sudo mkdir -p /var/www/studybuddy
sudo chown $USER:$USER /var/www/studybuddy

# Clone repository
cd /var/www/studybuddy
git clone https://github.com/your-repo/studybuddy.git .

# Setup backend
mvn clean package

# Setup frontend
cd studybuddy-frontend
npm install
npm run build
```

### 4. Create Systemd Service (Backend)

```bash
# Create service file
sudo tee /etc/systemd/system/studybuddy-api.service > /dev/null << EOF
[Unit]
Description=StudyBuddy API
After=network.target

[Service]
User=studybuddy
WorkingDirectory=/var/www/studybuddy
ExecStart=/usr/bin/java -jar target/studybuddy-0.0.1-SNAPSHOT.jar
Restart=always
Environment="SPRING_PROFILES_ACTIVE=prod"
Environment="GROQ_API_KEY=YOUR_KEY"

[Install]
WantedBy=multi-user.target
EOF

# Start service
sudo systemctl enable studybuddy-api
sudo systemctl start studybuddy-api
```

### 5. Configure Nginx Reverse Proxy

```bash
# Create nginx config
sudo tee /etc/nginx/sites-available/studybuddy > /dev/null << 'EOF'
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /var/www/studybuddy/studybuddy-frontend/build;
        try_files $uri /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:8080/api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/studybuddy /etc/nginx/sites-enabled/

# Test nginx
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

### 6. Setup HTTPS with Let's Encrypt

```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx -y

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is configured by default
```

---

## Production Configuration

### application-prod.properties

```properties
# Database
spring.datasource.url=jdbc:postgresql://db-host:5432/studybuddy
spring.datasource.username=${DB_USER}
spring.datasource.password=${DB_PASS}
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false

# Logging
logging.level.root=WARN
logging.level.com.example.studybuddy=INFO
logging.file.name=/var/log/studybuddy/app.log

# Security
jwt.expiration=3600000

# Performance
spring.datasource.hikari.maximum-pool-size=20
server.tomcat.threads.max=200
server.compression.enabled=true
server.compression.min-response-size=1024
```

---

## Monitoring & Logging

### Application Performance Monitoring

```bash
# Add to pom.xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>

# Add to application.properties
management.endpoints.web.exposure.include=health,metrics
management.endpoint.health.show-details=always
```

### Centralized Logging (ELK Stack)

```yaml
# docker-compose.yml
elasticsearch:
  image: docker.elastic.co/elasticsearch/elasticsearch:8.0.0
  environment:
    - discovery.type=single-node
    - xpack.security.enabled=false

logstash:
  image: docker.elastic.co/logstash/logstash:8.0.0
  volumes:
    - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
  depends_on:
    - elasticsearch

kibana:
  image: docker.elastic.co/kibana/kibana:8.0.0
  ports:
    - "5601:5601"
  depends_on:
    - elasticsearch
```

---

## Scaling Strategy

### Horizontal Scaling (Multiple Instances)

```bash
# Run multiple backend instances behind load balancer
docker run -p 8081:8080 studybuddy-api
docker run -p 8082:8080 studybuddy-api
docker run -p 8083:8080 studybuddy-api

# Nginx load balancing
upstream backend {
    server localhost:8081;
    server localhost:8082;
    server localhost:8083;
}

location /api {
    proxy_pass http://backend;
}
```

### Vertical Scaling

- Increase database instance size
- Upgrade server RAM/CPU
- Adjust JVM heap size
```bash
-Xmx1024m -Xms512m
```

---

## Backup & Disaster Recovery

### Automated Database Backups

```bash
# AWS RDS Automated Backups
aws rds modify-db-instance \
  --db-instance-identifier studybuddy-db \
  --backup-retention-period 30

# DigitalOcean Automated Backups
# Enabled by default

# Manual backup
pg_dump studybuddy > studybuddy-backup.sql

# Restore
psql studybuddy < studybuddy-backup.sql
```

---

## Security Hardening

### SSL/TLS
- [ ] Install trusted SSL certificates
- [ ] Enable HSTS headers
- [ ] Force HTTPS redirect

### Database Security
- [ ] Use strong passwords
- [ ] Restrict database access to application server only
- [ ] Enable encryption at rest
- [ ] Regular backups with encryption

### Application Security
- [ ] Use secrets management (AWS Secrets Manager, etc.)
- [ ] Enable rate limiting
- [ ] Input validation & sanitization
- [ ] Regular dependency updates

### Infrastructure Security
- [ ] Firewall rules
- [ ] VPC isolation
- [ ] DDoS protection
- [ ] Web Application Firewall (WAF)

---

## Post-Deployment

1. **Test**:
   - Health check endpoint
   - Authentication flow
   - API endpoints
   - Database connectivity

2. **Monitor**:
   - Application logs
   - Server metrics
   - Database performance
   - User activity

3. **Maintain**:
   - Regular backups
   - Security updates
   - Performance optimization
   - User support

---

## Rollback Plan

```bash
# Keep previous version
git tag v1.0.0-prod

# Quick rollback
git checkout v1.0.0-prod
docker build -t studybuddy-api:v1.0.0 .
docker run -d -p 8080:8080 studybuddy-api:v1.0.0
```

---

## Cost Estimation (AWS)

| Service | Size | Cost/Month |
|---------|------|-----------|
| ECS Fargate | 256 CPU, 512 MB | $15 |
| RDS PostgreSQL | db.t3.micro | $20 |
| ALB | 1 | $20 |
| NAT Gateway | 1 | $45 |
| CloudFront | 100 GB | $10 |
| **Total** | | **~$110** |

---

## Support

- Logs: Check application logs first
- Database: Use database monitoring tools
- Performance: Use APM tools (New Relic, Datadog)
- Community: GitHub Issues & Discussions

---

**Happy deploying! 🚀**

