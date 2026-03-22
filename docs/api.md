# ChatAssistance — API Documentation

Base URL: `http://localhost:8000/api`

## Authentication

No authentication required (single-user mode). Multi-user auth will be added in a future phase.

---

## Conversations

### Create Conversation
```
POST /api/conversations
Body: { "title": "string", "goal": "string?", "tone_profile_id": "uuid?" }
Response: 201 ConversationResponse
```

### List Conversations
```
GET /api/conversations
Query: ?offset=0&limit=50
Response: 200 ConversationResponse[]
```

### Get Conversation Detail
```
GET /api/conversations/{id}
Response: 200 ConversationDetailResponse (includes messages)
```

### Update Conversation
```
PUT /api/conversations/{id}
Body: { "title?", "goal?", "tone_profile_id?", "auto_reply_enabled?", "status?" }
Response: 200 ConversationResponse
```

### Delete (Archive) Conversation
```
DELETE /api/conversations/{id}
Response: 204 No Content
```

---

## Messages

### List Messages
```
GET /api/conversations/{id}/messages
Query: ?offset=0&limit=100
Response: 200 MessageResponse[]
```

### Add Message
```
POST /api/conversations/{id}/messages
Body: { "content": "string", "role": "incoming|outgoing", "source": "text|screenshot?" }
Response: 201 MessageResponse
```

### Upload Screenshot
```
POST /api/conversations/{id}/screenshot
Body: multipart/form-data with "file" field
Response: 200 ScreenshotUploadResponse { ocr_text, parsed_messages[] }
```

### Generate Reply Suggestions
```
POST /api/conversations/{id}/generate
Response: 200 SuggestionResponse[]
```

---

## Suggestions

### Get Suggestions for Conversation
```
GET /api/conversations/{id}/suggestions
Response: 200 SuggestionResponse[]
```

### Select Suggestion
```
POST /api/suggestions/{id}/select
Response: 200 SuggestionResponse
```

### Submit Feedback
```
POST /api/suggestions/{id}/feedback
Body: { "feedback": "good|bad" }
Response: 200 SuggestionResponse
```

---

## Tone Profiles

### List Profiles
```
GET /api/tone-profiles
Response: 200 ToneProfileResponse[]
```

### Create Profile
```
POST /api/tone-profiles
Body: { "name", "system_prompt", "description?", "temperature?", "top_p?", "max_tokens?", "custom_instructions?", "content_filter?" }
Response: 201 ToneProfileResponse
```

### Get Profile
```
GET /api/tone-profiles/{id}
Response: 200 ToneProfileResponse
```

### Update Profile
```
PUT /api/tone-profiles/{id}
Body: { partial ToneProfileCreate }
Response: 200 ToneProfileResponse
```

### Delete Profile
```
DELETE /api/tone-profiles/{id}
Response: 204 No Content
```

---

## Settings

### Get All Settings
```
GET /api/settings
Response: 200 SettingResponse[]
```

### Update Setting
```
PUT /api/settings
Body: { "key": "string", "value": any }
Response: 200 SettingResponse
```

---

## AI

### Model Status
```
GET /api/ai/model-status
Response: 200 { "status": "healthy|unhealthy", "provider": "vllm|ollama", "models": "..." }
```

---

## WebSocket

### Stream Suggestions
```
WS /ws/conversations/{id}

Send: { "action": "generate" }
Receive (streamed): { "type": "token", "content": "..." }
Receive (complete): { "type": "complete", "suggestions": SuggestionResponse[] }
Receive (error): { "type": "error", "message": "..." }
```

---

## Error Responses

All errors return:
```json
{
  "detail": "Human-readable error message"
}
```

| Status | Meaning |
|--------|---------|
| 400 | Bad request (e.g., modifying archived conversation) |
| 404 | Resource not found |
| 422 | Validation error |
| 500 | Internal server error |
| 503 | AI service unavailable |
