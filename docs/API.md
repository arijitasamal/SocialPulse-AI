# SocialPulse AI — API Documentation

Base URL: `/api/v1`

## Response Envelope Format
All API responses follow the structured envelope:
```json
{
  "success": true,
  "data": null,
  "message": "Status description message",
  "meta": null
}
```

---

## Authentication Endpoints

### 1. Register User
`POST /auth/register`
- **Request Body**:
  ```json
  {
    "name": "Alex Mercer",
    "email": "alex@socialpulse.ai",
    "password": "securepassword123"
  }
  ```
- **Response Data**:
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "id": 1,
        "name": "Alex Mercer",
        "email": "alex@socialpulse.ai",
        "role": "admin",
        "avatar_url": "https://api.dicebear.com/7.x/adventurer/svg?seed=AlexMercer",
        "created_at": "2026-06-13T14:32:00"
      }
    },
    "message": "Registration successful"
  }
  ```

### 2. Login User
`POST /auth/login`
- **Request Body**:
  ```json
  {
    "email": "alex@socialpulse.ai",
    "password": "securepassword123"
  }
  ```
- **Response Data**:
  ```json
  {
    "success": true,
    "data": {
      "access_token": "eyJhbGciOiJIUzI1NiIsIn...",
      "token_type": "bearer",
      "user": {
        "id": 1,
        "name": "Alex Mercer",
        "email": "alex@socialpulse.ai",
        "role": "admin",
        "avatar_url": "https://api.dicebear.com/7.x/adventurer/svg?seed=AlexMercer"
      }
    },
    "message": "Login successful"
  }
  ```

### 3. Get Current User profile
`GET /auth/me`
- **Headers**: `Authorization: Bearer <token>`
- **Response Data**:
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "id": 1,
        "name": "Alex Mercer",
        "email": "alex@socialpulse.ai",
        "role": "admin",
        "avatar_url": "https://api.dicebear.com/7.x/adventurer/svg?seed=AlexMercer",
        "created_at": "2026-06-13T14:32:00"
      }
    },
    "message": "Profile details retrieved"
  }
  ```

---

## Sentiment Analysis Endpoints

### 1. Single Input Sentiment Analysis
`POST /analysis/single`
- **Request Body**:
  ```json
  {
    "text": "I absolutely love the new glassmorphic UI layout! It is so fluid and responsive.",
    "model": "logistic_regression"
  }
  ```
- **Response Data**:
  ```json
  {
    "success": true,
    "data": {
      "id": 48,
      "input_text": "I absolutely love the new glassmorphic UI layout! It is so fluid and responsive.",
      "model_used": "logistic_regression",
      "sentiment": "positive",
      "confidence": 0.945,
      "polarity": 0.650,
      "subjectivity": 0.720,
      "emotion": "joy",
      "keywords": {
        "love": 1.0,
        "glassmorphic": 0.8,
        "responsive": 0.7
      },
      "processing_ms": 12,
      "created_at": "2026-06-13T15:20:00"
    },
    "message": "Sentiment analysis completed"
  }
  ```

### 2. Historical Logs
`GET /analysis/history`
- **Response Data**:
  ```json
  {
    "success": true,
    "data": {
      "analyses": [
        {
          "id": 48,
          "input_text": "I absolutely love the new glassmorphic UI layout! It is so fluid and responsive.",
          "sentiment": "positive",
          "confidence": 0.945,
          "processing_ms": 12
        }
      ]
    }
  }
  ```

### 3. Model Diagnostic Metrics
`GET /analysis/models/metrics`
- **Response Data**:
  ```json
  {
    "success": true,
    "data": {
      "logistic_regression": {
        "accuracy": 0.892,
        "precision": 0.885,
        "recall": 0.890,
        "f1_score": 0.887,
        "confusion_matrix": [[45, 3, 2], [4, 42, 4], [2, 2, 46]],
        "labels": ["negative", "neutral", "positive"],
        "training_time_s": 0.124
      }
    }
  }
  ```

---

## Datasets Management

### 1. Ingest CSV Dataset
`POST /datasets/upload`
- **Payload**: `multipart/form-data` containing key `file` (a CSV file)
- **Response Data**:
  ```json
  {
    "success": true,
    "data": {
      "id": 5,
      "file_name": "f2a36b_reviews.csv",
      "original_name": "reviews.csv",
      "row_count": 240,
      "status": "processing"
    },
    "message": "Dataset uploaded successfully. Bulk analysis running in background."
  }
  ```

### 2. Retrieve preview rows
`GET /datasets/{id}/preview`
- **Response Data**:
  ```json
  {
    "success": true,
    "data": {
      "columns": ["text", "source", "rating"],
      "rows": [
        { "text": "This product works exactly as advertised.", "source": "web", "rating": 5 }
      ],
      "row_count": 240,
      "original_name": "reviews.csv"
    }
  }
  ```

---

## Brand Reputation

### 1. Audit Brand query
`POST /brand/analyze`
- **Request Body**:
  ```json
  {
    "brand_name": "CocaCola"
  }
  ```
- **Response Data**:
  ```json
  {
    "success": true,
    "data": {
      "brand_name": "CocaCola",
      "reputation_score": 82,
      "total_mentions": 1200,
      "sentiment_distribution": {
        "positive": 68.0,
        "neutral": 20.0,
        "negative": 12.0
      },
      "recent_mentions": [
        { "text": "CocaCola tastes great with lemon!", "sentiment": "positive", "confidence": 0.94 }
      ],
      "trending_topics": [
        { "text": "#CocaColaSupport", "value": 45 }
      ]
    }
  }
  ```

---

## PDF Reports Generation

### 1. Compile Report
`POST /reports/generate`
- **Request Body**:
  ```json
  {
    "report_type": "dashboard",
    "brand_name": null
  }
  ```
- **Response Data**:
  ```json
  {
    "success": true,
    "data": {
      "id": 12,
      "report_type": "dashboard",
      "report_name": "Platform Overview Report",
      "file_path": "report_20260613.pdf"
    }
  }
  ```

### 2. Download compiled PDF
`GET /reports/{id}/download?token=<token>`
- **Response**: File download stream (`application/pdf`).

---

## Admin Panel Console

### 1. Trigger models retraining
`POST /admin/models/retrain`
- **Response Data**:
  ```json
  {
    "success": true,
    "message": "Model retraining triggered. Subscribe to /admin/logs for live streaming logs."
  }
  ```

### 2. Live retrain console logs (SSE Stream)
`GET /admin/logs?token=<token>`
- **Headers**: Returns stream `text/event-stream`.
- **Response stream**:
  ```
  data: --- Starting Model Retraining Session ---
  
  data: [INFO] Initializing model training pipeline...
  
  data: [INFO] Step 1: Generating training corpus...
  ```
