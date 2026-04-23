# AI Chatbot with RAG

Chat with your own documents (PDFs, notes) using Claude as the LLM and ChromaDB as the vector store.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![Claude](https://img.shields.io/badge/Claude-Sonnet_4.6-violet) ![ChromaDB](https://img.shields.io/badge/ChromaDB-local-orange) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

---

## How it works

1. **Upload** a PDF, TXT, or MD file via the sidebar
2. The file is **chunked** into overlapping segments and **embedded** using OpenAI `text-embedding-3-small`
3. Embeddings are stored in **ChromaDB** (running locally via Docker)
4. When you ask a question, the most relevant chunks are **retrieved** from ChromaDB
5. Retrieved context + your question are sent to **Claude** (`claude-sonnet-4-6`), which streams back an answer with source citations

```
Upload doc → chunk → embed (OpenAI) → store (ChromaDB)
                                              ↓
Ask question → embed query → retrieve chunks → Claude answers (streamed)
```

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router, TypeScript) |
| UI | Tailwind CSS, Lucide icons |
| LLM | Claude `claude-sonnet-4-6` via Anthropic SDK |
| Embeddings | OpenAI `text-embedding-3-small` |
| Vector DB | ChromaDB (Docker, port 8000) |
| Doc parsing | `pdf-parse` |

---

## Prerequisites

- Node.js 18+
- Docker (for ChromaDB)
- An [Anthropic API key](https://console.anthropic.com)
- An [OpenAI API key](https://platform.openai.com) (embeddings only)

---

## Setup

**1. Clone and install dependencies**

```bash
git clone <repo-url>
cd AI-Chatbot
npm install
```

**2. Configure environment variables**

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in your keys:

```env
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
CHROMA_URL=http://localhost:8000
CHROMA_COLLECTION=rag_documents
```

**3. Start ChromaDB**

```bash
docker-compose up -d
```

ChromaDB runs on port **8000**. Data is persisted in a Docker volume so your indexed documents survive restarts.

**4. Start the dev server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Usage

1. **Upload a document** using the sidebar (drag-and-drop or click to browse)
2. Wait for the "Indexed N chunks" confirmation
3. **Ask questions** in the chat — answers stream in real time with source citations

Supported file types: `.pdf`, `.txt`, `.md`

---

## Project structure

```
├── app/
│   ├── api/
│   │   ├── chat/route.ts       # SSE streaming endpoint — retrieves context, calls Claude
│   │   └── upload/route.ts     # Parses, chunks, embeds, and stores documents
│   ├── layout.tsx
│   ├── page.tsx                # Main page (sidebar + chat layout)
│   └── globals.css
├── components/
│   ├── ChatInterface.tsx       # Streaming chat UI with message history
│   ├── FileUpload.tsx          # Drag-and-drop file uploader
│   └── MessageBubble.tsx       # Message bubbles with source citations
├── lib/
│   ├── chroma.ts               # ChromaDB client (add + query)
│   ├── embeddings.ts           # OpenAI embedding helpers
│   ├── pdf.ts                  # PDF text extraction
│   ├── rag.ts                  # RAG pipeline — retrieve + stream Claude answer
│   └── splitter.ts             # Text chunking with overlap
├── docker-compose.yml          # ChromaDB on port 8000
└── .env.local.example          # Environment variable template
```

---

## API costs

| Provider | Usage | Approx. cost |
|---|---|---|
| Anthropic | Per conversation | ~$0.01–0.05 |
| OpenAI | Per document indexed | ~$0.001 per 100 pages |

New Anthropic accounts receive $5 in free credits.

---

## Local-only alternative

To avoid API costs entirely, the stack can be swapped to:
- **Ollama** (local LLaMA/Mistral) instead of Claude
- **`@xenova/transformers`** (local embeddings) instead of OpenAI

Tradeoff: slower and less capable than Claude, requires ~4GB+ model download.
