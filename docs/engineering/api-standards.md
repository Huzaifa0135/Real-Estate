# API Standards

<!-- Document HTTP, validation, and response conventions. -->
# API Standards

Applies to all Route Handlers under `src/app/api/*`.

## 1. Resource-Oriented Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/projects` | List published projects |
| `POST` | `/api/projects` | Create a project (manager only) |
| `PATCH` | `/api/projects/{id}` | Update project fields |
| `POST` | `/api/projects/{id}/enquiries` | Create enquiry |

## 2. HTTP Status Codes
- `200 OK`, `201 Created`, `204 No Content`.
- `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`.
- `404 Not Found`, `409 Conflict`, `422 Unprocessable Content`.
- `500 Internal Server Error`.

## 3. Error Response Shape (RFC 9457)
```json
{
  "type": "about:blank",
  "title": "Validation failed",
  "status": 422,
  "code": "VALIDATION_ERROR",
  "detail": "priceTo must be >= priceFrom"
}