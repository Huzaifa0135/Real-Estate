# Error Handling

<!-- Document error types, logging, and response conventions. -->
# Error Handling

How EasyProperty represents, logs, and surfaces errors.

## 1. Principles
1. **Never leak internals** — no stack traces, SQL, or credentials.
2. **Stable codes** — clients depend on the `code`.
3. **Consistent shape** — all API errors use Problem Details.
4. **Log safely** — technical detail logged server-side.

## 2. Error Response Shape (RFC 9457)
```json
{
  "type": "about:blank",
  "title": "Validation failed",
  "status": 422,
  "code": "VALIDATION_ERROR",
  "detail": "priceTo must be >= priceFrom"
}
```

## 3. Application Error Codes
| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 422 | Request body failed Zod validation |
| `UNAUTHENTICATED` | 401 | No valid session |
| `FORBIDDEN` | 403 | Authenticated but not authorized |
| `NOT_FOUND` | 404 | Resource does not exist |
| `CONFLICT` | 409 | Unique constraint violation |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

## 4. Client-Side Handling
| Status | Behavior |
|--------|----------|
| 401 | Redirect to `/login` with `?next=` current path |
| 403 | Show permission-denied page with "Contact admin" link |
| 404 | Show not-found page (already handled by `not-found.tsx`) |
| 422 | Display field-level errors from `detail` |
| 500 | Show generic error toast; log correlation ID |

## 5. Logging Rules
- **Server-side only** — never log errors from client bundles.
- **No secrets** — strip `password`, `token`, `secret`, `authorization` headers before logging.
- **Correlation ID** — generate `requestId` per request; include in logs and error responses.
- **Structured logs** — JSON with `level`, `message`, `requestId`, `userId`, `code`, `stack` (server only).