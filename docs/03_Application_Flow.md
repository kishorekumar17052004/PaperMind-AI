# PaperMind AI

## 3. Application Flow Document

**Purpose:** Define the main user journeys, system states, API interactions, and recovery paths.

## 1. Application Roles
- Guest: can view public landing and authentication pages.
- Authenticated user: can access only their own library, documents, chats, and generated content.
- System worker: processes document jobs with server-side privileges constrained to the job's recorded owner/document.

## 2. Top-Level Navigation
1. Landing page
2. Register / Login
3. Dashboard
4. Research Library
5. Upload and processing details
6. Research workspace / chat
7. Conversation history
8. Account and logout

## 3. Main API Flow Map

| User action | API | Expected outcome |
| --- | --- | --- |
| Register | `POST /api/auth/register` | User/session created |
| Login | `POST /api/auth/login` | Authenticated session |
| Load account | `GET /api/auth/me` | Current user |
| List papers | `GET /api/documents` | Paginated owned documents |
| Upload paper | `POST /api/documents/upload` | Document and processing status |
| Document details | `GET /api/documents/:id` | Owned document metadata |
| Retry processing | `POST /api/documents/:id/retry` | Reprocess failed document |
| Ask question | `POST /api/chat/ask` | Answer and citation metadata |
| List chats | `GET /api/chats` | Owned conversation list |
| Open chat | `GET /api/chats/:id` | Owned messages |
| Summarize | `POST /api/documents/:id/summary` | Structured summary |
| Delete paper | `DELETE /api/documents/:id` | Cleanup and deletion result |
