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