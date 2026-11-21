# PaperMind AI — Architecture Decision Record (ADR)

## ADR 001: Architecture, Stack, and Design Baseline

### Status
Accepted

### Context
PaperMind AI is an evidence-grounded research assistant for reading and understanding scientific and academic papers. It must be built entirely in JavaScript (ES modules, no Python) with strict boundaries for client, server, and persistence.

### Decisions
1. **Frontend**: React 18+ with Vite, React Router v6+, Lucide React icons, and a custom CSS / Tailwind design token system matching the UI/UX Design Brief (Deep Teal `#0E3E3D`, calm neutrals `#F5F8F7`, accessible contrast, clean typography).
2. **Backend**: Node.js v24 with Express in ES modules mode (`"type": "module"`), Helmet, CORS, and Express Validator.
3. **Database**: MongoDB Atlas with Mongoose ODM for schemas (`users`, `documents`, `documentchunks`, `conversations`, `messages`, `summaries`).
4. **Vector Retrieval**: MongoDB Atlas Vector Search (`$vectorSearch` aggregation) with metadata filtering on `ownerId` and `documentId`. An exact in-memory cosine fallback is provided for local unit/integration tests without active Atlas connections.
5. **AI Models**: Google Gemini API (`@google/genai` or `@google/generative-ai`) using `gemini-1.5-flash` (or `gemini-2.0-flash`) for generation and `text-embedding-004` (768 dimensions) for embeddings.
6. **PDF Processing**: JavaScript-based PDF parser (`pdf-parse`) extracting page-by-page text, normalizing scientific notation, and chunking with configurable overlap (500-1000 tokens / characters with ~100-200 token overlap) preserving `pageStart` and `pageEnd`.
7. **Security**: Strong password hashing via `bcryptjs`, JWT tokens with strict expiry, server-enforced user ownership checks on all private resources, sanitized file keys stored outside the web root.
8. **Component Sizing**: Adhere to the ~100-250 lines per component guideline for high cohesion and modular testability.
