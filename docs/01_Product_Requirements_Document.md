# PaperMind AI

## 1. Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Implementation baseline  
**Product:** PaperMind AI  
**Tagline:** Read less. Understand more.  
**Primary audience:** Students, researchers, developers, and knowledge workers  
**Implementation constraint:** JavaScript only; no Python services.

## 2. Product Overview

PaperMind AI is a web application that helps users understand research papers by uploading PDFs, asking document-specific questions, reviewing source-backed answers, generating structured summaries, and managing a personal research library. The application uses retrieval-augmented generation (RAG) to ground responses in passages retrieved from uploaded documents.

The product must be useful as a real portfolio project, demonstrate sound full-stack engineering, and be maintainable by one developer. It must not represent model-generated answers as guaranteed correct. Answers must expose supporting document references and state when the available evidence is insufficient.

## 3. Problem Statement

Research papers can be long, dense, and difficult to navigate. Readers often need to locate a method, result, limitation, dataset, or definition without manually searching every page. Generic chatbots may answer from general knowledge rather than the specific paper. PaperMind AI reduces this friction by connecting questions to retrieved evidence from the user's documents.

## 4. Goals

1. Let users register, sign in, and access only their own research content.
2. Upload and process text-based PDF research papers.
3. Extract page-aware text, chunk it, embed it, and index it.
4. Answer questions using retrieved evidence and verifiable citations.
5. Generate structured summaries of papers.
6. Preserve conversation history and document metadata.
7. Provide a professional, responsive interface.
8. Include tests, documentation, and deployment instructions.

## 5. Non-Goals for the Initial Release

- Training or fine-tuning a foundation model.
- Replacing peer review or making scientific-validity judgments.
- Guaranteed OCR for scanned PDFs in the MVP.
- Browser extensions, native mobile apps, or team collaboration.
- Autonomous web research or agent swarms.
- Medical, legal, or financial decision support.
- Guaranteed support for every PDF layout, equation, or table.
- Billing, subscriptions, and enterprise administration.

## 6. Target Users and Jobs to Be Done

### Student
Needs to understand a paper before a class or project meeting. Wants a concise summary, definitions, and citations to the relevant pages.

### Researcher
Needs to locate methods, datasets, results, and limitations across papers. Wants evidence-backed answers and repeatable access to prior conversations.

### Developer or technical reader
Needs to understand a paper's architecture, algorithm, experiment setup, or terminology without reading every paragraph first.

## 7. User Stories

- As a new user, I can register with an email and password so my library is private.
- As a returning user, I can log in and see my own papers.
- As a user, I can upload a PDF and see processing status.
- As a user, I can see a clear failure message if a PDF cannot be processed.
- As a user, I can ask a question about a selected paper.
- As a user, I can inspect a citation that identifies the source document and page.
- As a user, I can receive an uncertainty response when evidence is missing.
- As a user, I can generate a structured summary.
- As a user, I can revisit a conversation.
- As a user, I can delete a paper and its associated content.

## 8. MVP Feature Requirements

### Authentication
- Register, login, logout, and current-user retrieval.
- Hash passwords with a suitable password-hashing library.
- Validate all inputs on the server.
- Protect private APIs with authentication middleware.
- Apply ownership checks on every document and conversation access.

### Research Library
- Upload PDFs only.
- Display title, original filename, upload date, page count when available, and processing status.
- Search and sort the user's own library.
- Open a paper, retry a failed processing job when safe, and delete it.

### Document Ingestion
- Validate MIME type, extension, and file size.
- Use generated storage identifiers rather than trusting client filenames.
- Extract text and preserve page numbers.
- Split text into overlapping chunks.
- Generate embeddings in batches.
- Persist chunks and vectors with document and owner metadata.
- Mark a document ready only after indexing succeeds.

### RAG Chat
- Restrict retrieval to the selected document by default.
- Retrieve relevant chunks using Atlas Vector Search.
- Generate an answer from the retrieved context.
- Return source references derived from stored chunk metadata.
- Do not fabricate page numbers, citations, or quotations.
- Return a safe "not enough evidence" answer when appropriate.

### Summary
- Generate sections for objective, methodology, findings, limitations, and conclusion.
- Label missing sections as "Not identified in the extracted text."
- Attach source references when supported by the retrieval/context pipeline.

### Conversation History
- Store user, document, message role, content, citations, timestamps, and relevant model metadata.
- Enforce user ownership.
- Avoid storing secrets or unnecessary raw provider payloads.

## 9. Functional Acceptance Criteria

1. A valid user can register and log in.
2. Invalid credentials are rejected with a generic message.
3. User A cannot retrieve User B's documents by changing an ID.
4. A valid, text-based PDF is uploaded and reaches `ready`.
5. A malformed or oversized file is rejected.
6. An unreadable PDF receives a useful failure status.
7. A question about a selected paper retrieves relevant passages.
8. Each displayed citation maps to a stored chunk and valid page metadata when available.
9. Unsupported questions trigger an uncertainty response.
10. Summary output follows the documented structure.
11. Deleting a paper removes its chunks and stored file, subject to defined cleanup/retry behavior.
12. Production build and automated tests complete successfully.

## 10. Non-Functional Requirements

- Security: secret management, authorization, validation, safe file storage, rate limits.
- Reliability: clear processing states, idempotent retry behavior, actionable logs.
- Performance: paginated library results; batched embedding requests; bounded retrieval context.
- Accessibility: keyboard support, visible focus, labels, sufficient contrast, semantic HTML.
- Responsiveness: support mobile, tablet, and desktop widths.
- Maintainability: modular services, consistent naming, linting, tests, and README.
- Cost control: configurable model settings, token limits, batching, and usage logging.
- Privacy: do not expose private documents through public URLs or logs.
