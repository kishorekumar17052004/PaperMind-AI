# PaperMind AI

## 2. Technical Requirements Document (TRD)

**Version:** 1.0  
**Architecture style:** Modular monolith with separate React client and Express API  
**Language:** JavaScript (ES modules); no Python.

## 1. System Context

The browser communicates with the Express API over HTTPS. The API authenticates users, stores metadata in MongoDB Atlas, stores original PDFs in private file storage, coordinates PDF processing, calls embedding and generation APIs, and queries MongoDB Atlas Vector Search. The browser must never call Gemini directly with a secret key.

## 2. Technology Decisions

| Area | Technology | Decision notes |
| --- | --- | --- |
| Frontend | React + Vite | Component-based SPA |
| Routing | React Router | Protected application routes |
| Styling | Tailwind CSS / Design tokens | Unified editorial styling matching design brief |
| API | Node.js + Express | REST endpoints and middleware (ES modules) |
| Database | MongoDB Atlas + Mongoose | Document metadata and application records |
| Vector retrieval | Atlas Vector Search | Semantic retrieval in the existing database |
| LLM | Gemini API | Official Google GenAI SDK |
| Embeddings | Gemini embedding endpoint | text-embedding-004 (768 dimensions) |
| Orchestration | LangChain.js packages | Compatible prompt & chain integration |
| PDF extraction | JavaScript PDF parser | Page-level text and metadata preservation |
| Authentication | bcryptjs + JWT | Secure token lifecycle and authorization |
| Uploads | Multer | File-size and file-type controls |
| Testing | Vitest / Node test runner | Unit, integration and flow tests |

## 3. Configuration Requirements

Server environment variables:
- `NODE_ENV`
- `PORT`
- `CLIENT_URL`
- `MONGODB_URI`
- `DB_NAME`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `GEMINI_API_KEY`
- `GEMINI_GENERATION_MODEL`
- `GEMINI_EMBEDDING_MODEL`
- `UPLOAD_DIR`
- `MAX_PDF_SIZE_MB`
- `RATE_LIMIT_WINDOW_MS`
- `RATE_LIMIT_MAX`

Client environment variables:
- `VITE_API_URL`
