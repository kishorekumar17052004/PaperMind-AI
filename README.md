# PaperMind AI

> **Read less. Understand more.**  
> An evidence-grounded AI workspace for exploring academic and scientific papers with page-aware extraction, verifiable citations, and structured summaries.

Built with **React**, **Node.js (ES modules)**, **Express**, **MongoDB Atlas Vector Search**, **Google Gemini API**, and **LangChain.js**. Pure JavaScript — zero Python services.

---

## 📑 Table of Contents
1. [Core Features](#-core-features)
2. [Architecture & Data Flow](#-architecture--data-flow)
3. [Technology Stack](#-technology-stack)
4. [Project Structure](#-project-structure)
5. [Getting Started](#-getting-started)
6. [Atlas Vector Search Index Configuration](#-atlas-vector-search-index-configuration)
7. [Environment Variables](#-environment-variables)
8. [Testing & Verification](#-testing--verification)
9. [Security & Evidence Boundary Policy](#-security--evidence-boundary-policy)
10. [Roadmap & Known Limitations](#-roadmap--known-limitations)

---

## 🚀 Core Features

- **Private Research Library**: Secure user registration, authentication (bcryptjs + JWT), and private document isolation. User A cannot access User B's documents or chats.
- **Page-Aware PDF Ingestion**: Extracts text page-by-page, normalizes scientific typography, and produces overlapping chunks with tracked `pageStart` and `pageEnd` coordinates.
- **Atlas Vector Search & Embeddings**: Generates 768-dimensional embeddings using Google Gemini's `text-embedding-004` and queries via MongoDB Atlas `$vectorSearch` with metadata pre-filtering on `ownerId` and `documentId`. Includes an in-memory cosine fallback for local offline testing.
- **Evidence-Grounded RAG Chat**: Strict system boundaries treat PDF text as untrusted reference material. Answers cite exact source excerpts and page numbers. When evidence is insufficient, it explicitly acknowledges the boundary rather than hallucinating.
- **6-Part Structured Summaries**: Automated academic breakdowns covering:
  1. Research Objective
  2. Methodology & Approach
  3. Dataset & Benchmarks
  4. Key Findings & Contributions
  5. Limitations & Assumptions
  6. Conclusion & Takeaways  
  *(Missing sections are labeled honestly as "Not identified in the extracted text.")*
- **Conversation History**: Full audit trail of past dialogues with linked documents, message history, and inspectable citations.
- **Clean Lifecycle & Deletion Machine**: Clean cascading deletion removing source files from disk, chunk records, vector embeddings, summaries, and associated conversations.

---

## 🏛 Architecture & Data Flow

```
┌────────────────────────────────────────────────────────┐
│                      React Client                      │
│   Landing • Auth • Dashboard • Library • Workspace     │
└───────────────────────────┬────────────────────────────┘
                            │ REST / JSON (JWT in Header)
                            ▼
┌────────────────────────────────────────────────────────┐
│                   Express API Server                   │
│   Helmet • CORS • Rate Limiting • Auth Middleware      │
└──────┬────────────────────┬────────────────────┬───────┘
       │                    │                    │
       ▼                    ▼                    ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│MongoDB Atlas │     │Private Disk  │     │Google Gemini │
│  & Mongoose  │     │   Storage    │     │      API     │
│  Collections:│     │  (Sanitized  │     │- Embeddings  │
│ - users      │     │  storageKey) │     │- Flash Gen   │
│ - documents  │     └──────────────┘     └──────────────┘
│ - chunks     │
│ - chats      │
│ - messages   │
│ - summaries  │
└──────────────┘
```

---

## 🛠 Technology Stack

- **Frontend**: React 18, Vite, React Router v6, Tailwind CSS, Lucide Icons, clsx.
- **Backend**: Node.js v24 (ES Modules), Express 4.21, Helmet, CORS, Express-Rate-Limit, Express-Validator.
- **Database & Retrieval**: MongoDB Atlas, Mongoose 8, MongoDB Atlas Vector Search (`$vectorSearch`).
- **AI & RAG Orchestration**: Google Generative AI SDK (`@google/generative-ai`), LangChain Core (`@langchain/core`).
- **PDF Extraction**: `pdf-parse` (Page-aware extraction & scientific text normalization).
- **Authentication**: `bcryptjs` password hashing, `jsonwebtoken` (JWT).

---

## 📁 Project Structure

```text
papermind-ai/
├── client/                      # React + Vite Frontend
│   ├── src/
│   │   ├── components/common/   # Button, Input, Badge, Card, Modal
│   │   ├── components/layout/   # Navbar
│   │   ├── context/             # AuthContext
│   │   ├── features/auth/       # LoginPage, RegisterPage
│   │   ├── features/dashboard/  # DashboardPage
│   │   ├── features/documents/  # LibraryPage, UploadDropzone
│   │   ├── features/chat/       # ResearchWorkspace, ChatMessage, CitationCard, SummaryView
│   │   └── services/api.js      # Unified HTTP client
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── server/                      # Express REST API & Services
│   ├── src/
│   │   ├── config/              # env.js, db.js
│   │   ├── controllers/         # auth, document, chat, summary
│   │   ├── middleware/          # auth, upload, requestId, errorHandler
│   │   ├── models/              # User, Document, DocumentChunk, Conversation, Message, Summary
│   │   ├── routes/              # auth, document, chat
│   │   ├── services/            # pdf, chunk, embedding, vector, ingestion, rag, summary, storage
│   │   ├── utils/               # response, token
│   │   ├── app.js               # Express application factory
│   │   └── server.js            # Server entrypoint
│   ├── tests/                   # Automated unit, integration, and security suites
│   └── package.json
├── docs/                        # Complete Documentation Pack (PRD, TRD, Design, Contracts, ADR)
├── .gitignore
├── README.md
└── package.json                 # Root orchestration scripts
```

---

## 🚦 Getting Started

### Prerequisites
- Node.js >= 18 (tested on Node v24.14.1)
- npm >= 9 (tested on npm 11.11.0)
- MongoDB instance (MongoDB Atlas or local MongoDB)

### 1. Clone & Install Dependencies

```bash
# Clone the repository
git clone <repo-url>
cd "PaperMind AI"

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install

cd ..
```

### 2. Configure Environment Variables

Create `server/.env` based on `server/.env.example`:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/papermind?retryWrites=true&w=majority
DB_NAME=papermind
JWT_SECRET=super_secret_production_key_change_me_to_random_string_32_chars
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_GENERATION_MODEL=gemini-1.5-flash
GEMINI_EMBEDDING_MODEL=text-embedding-004
UPLOAD_DIR=uploads
MAX_PDF_SIZE_MB=15
```

Create `client/.env` based on `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

*(Note: If `GEMINI_API_KEY` is omitted, the application uses its built-in deterministic offline embedding & synthesis engine, allowing full offline testing!)*

### 3. Run the Application

In terminal 1 (Start Backend Server):
```bash
npm run server:dev
# Server starts on http://localhost:5000
```

In terminal 2 (Start Frontend Client):
```bash
npm run client:dev
# Client starts on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

---

## 🔍 Atlas Vector Search Index Configuration

To enable hardware-accelerated semantic retrieval on MongoDB Atlas:

1. Navigate to your **MongoDB Atlas Console** → **Database** → **Search and Vector Search**.
2. Click **Create Index** → Choose **JSON Editor**.
3. Select database `papermind` and collection `documentchunks`.
4. Name the index `vector_index`.
5. Paste the following configuration:

```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 768,
      "similarity": "cosine"
    },
    {
      "type": "filter",
      "path": "ownerId"
    },
    {
      "type": "filter",
      "path": "documentId"
    }
  ]
}
```

6. Click **Save** and wait for index status to reach **Active**.

*(Note: If Atlas Vector Search is not active or when running tests offline, PaperMind AI automatically falls back to an exact vector similarity engine in Node.js).*

---

## 🧪 Testing & Verification

Run the test suite:

```bash
# Run server test suites (unit, security, and integration)
npm run server:test
```

### Actual Test Results
```text
▶ Auth Validation & Route Protection Tests
  ✔ POST /api/auth/register rejects missing fields with 400
  ✔ POST /api/auth/register rejects short passwords with 400
  ✔ POST /api/auth/login rejects empty email or password with 400
  ✔ GET /api/documents rejects unauthenticated request with 401
  ✔ POST /api/chat/ask rejects unauthenticated request with 401
✔ Auth Validation & Route Protection Tests (68ms)

▶ Health and System Endpoints
  ✔ GET /api/health returns 200 and healthy status
  ✔ GET /api/nonexistent returns 404 with standard error format
✔ Health and System Endpoints (35ms)

▶ Security & Authorization Boundary Tests
  ✔ Rejects requests with forged / tampered Bearer token
  ✔ Rejects requests with missing Bearer prefix
  ✔ Rejects invalid ObjectId format on document routes
  ✔ Rejects invalid ObjectId format on chat routes
  ✔ Rejects upload request without file payload
  ✔ Rejects chat ask with empty question
✔ Security & Authorization Boundary Tests (71ms)

▶ Chunk Service Unit Tests
  ✔ returns empty array when input pages is empty
  ✔ chunks multi-page content accurately tracking page boundaries
✔ Chunk Service Unit Tests (4ms)

▶ Token Utilities Unit Tests
  ✔ generates and verifies a valid JWT token
  ✔ returns null for tampered or invalid token
✔ Token Utilities Unit Tests (4ms)

▶ Vector & Embedding Unit Tests
  ✔ generates normalized 768-dimension embeddings
  ✔ cosine similarity computes 1.0 for identical vectors and correct relative similarity
✔ Vector & Embedding Unit Tests (2ms)

ℹ tests 19
ℹ suites 6
ℹ pass 19
ℹ fail 0
```

### Production Build Verification
```bash
npm run client:build
# Output: dist/ built in 3.03s with 0 errors
```

---

## 🛡 Security & Evidence Boundary Policy

1. **Untrusted Input Isolation**: Extracted text from PDF files is treated as untrusted user input and isolated in delimited prompt boundaries. System instructions override embedded text injections.
2. **Citation Provenance**: Assistant responses cite only stored passages. Citations include document title, chunk identifier, exact start/end page numbers, and verbatim excerpts.
3. **Honest Boundaries**: If retrieved context does not contain sufficient evidence to answer a question, the model returns:
   > *"Based on the provided sections of this paper, there is not enough evidence to answer this question."*
4. **Ownership Verification**: All private endpoints (`/api/documents/*`, `/api/chat/*`) strictly enforce user ownership checks.

---

## 📋 Roadmap & Known Limitations

- **MVP Scope**: Text-based PDFs up to 15MB.
- **Scanned PDFs**: Scanned image-only PDFs will fail extraction gracefully with an `UNREADABLE_PDF` error code (OCR is targeted for Post-MVP).
- **Offline Mode**: A built-in deterministic fallback allows complete development and test runs without external API keys.

---

## 📜 License
MIT License. Built for rigorous research and academic comprehension.
