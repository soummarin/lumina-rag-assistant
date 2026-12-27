# Lumina

Lumina is a local document assistant. You add PDF, Markdown, or text files, ask a question, and get an answer drawn from those files, with the passages that were used.

Nothing is sent to an external chat API. Embeddings and answer generation run on your machine.

## Demo

![Lumina answering questions and showing the passages it used](docs/demo/demo.gif)

Recorded locally with the sample documents in `dataset/`. Waiting time is cut. Flan-T5 Small is a very small model, so an answer can be incomplete or wrong even when the right passages are found. Check the sources.

## How it works

Lumina uses retrieval-augmented generation.

1. Documents in `dataset/` are loaded when the API starts. New uploads are saved there and indexed immediately.
2. Each file is split into overlapping chunks of about 400 characters.
3. `all-MiniLM-L6-v2` turns those chunks into vectors and stores them in FAISS.
4. A question is embedded the same way. The three nearest chunks are retrieved.
5. `google/flan-t5-small` writes a short answer from that context.
6. The interface shows the answer, the source file names, and the retrieved passages.

The score next to a passage is a retrieval distance. A lower number means the passage is closer to the question.

## Stack

| Layer | Choice |
| --- | --- |
| Interface | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| API | FastAPI, Uvicorn |
| Parsing | LangChain loaders, `pypdf` |
| Retrieval | Sentence Transformers, FAISS |
| Generation | Hugging Face Transformers, Flan-T5 Small |

## Repository

```text
dataset/                 Source files loaded at startup
backend/
  main.py                API entry point and model startup
  api/routes.py          Upload, document list, and chat
  services/              Parsing, embeddings, FAISS, answer generation
  requirements.txt
frontend/
  src/app/               App shell
  src/components/        Library, chat, and retrieval trace
  src/utils/api.ts       Calls to the local API
```

## Requirements

- Python 3.11
- Node.js 20 or newer
- Enough disk space for PyTorch and the two Hugging Face models

The first backend start downloads `all-MiniLM-L6-v2` and `google/flan-t5-small`. That can take a few minutes.

## Setup

From the project root.

### Backend

Create a virtual environment and install the dependencies:

```bash
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Frontend

```bash
cd frontend
npm install
```

## Run

Use two terminals.

```bash
cd backend
source venv/bin/activate
python main.py
```

Wait until the log says `Application startup complete`. The API listens on [http://127.0.0.1:8000](http://127.0.0.1:8000).

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Use the app

1. Confirm the library lists the files from `dataset/`.
2. Add a `.pdf`, `.md`, or `.txt` file if you want another source. Other extensions are rejected.
3. Ask a question, or use one of the suggestions. The trace on the right follows embedding, search, passage selection, and answer generation.
4. Read the cited passages under the answer. On a narrow screen, open **Library** and **Trace** from the top bar.

The included corpus is a short machine-learning primer, so the suggestions are about supervised learning, neural networks, and deep learning.

## API

Base URL: `http://127.0.0.1:8000/api`

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/documents` | List indexed files |
| `POST` | `/upload` | Upload and index a document (`file` form field) |
| `POST` | `/chat` | Answer a question. Body: `{ "question": "..." }` |

A chat response looks like this:

```json
{
  "answer": "Supervised learning trains a model on labeled examples.",
  "sources": [
    {
      "source": "02_supervised_learning.md",
      "content": "Supervised learning is the most common paradigm...",
      "score": 0.61
    }
  ]
}
```

Interactive API docs are at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) while the backend is running.

## Checks

From `frontend/`:

```bash
npx tsc --noEmit
npm run lint
```

## Notes

- The FAISS index lives in memory. Restarting the API rebuilds it from `dataset/`.
- Uploaded files stay in `dataset/`. If indexing fails, the saved file is removed.
- Flan-T5 Small is fast and local, and its answers are short. The retrieved passages are the reliable record of what the library contains.
- The frontend expects the API at `http://localhost:8000/api`.
