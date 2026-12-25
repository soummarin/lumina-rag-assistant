import os
import glob
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import router
from services.document_parser import DocumentParser
from services.embedding_service import EmbeddingService
from services.retrieval_service import RetrievalService
from services.qa_service import QAService

DATASET_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dataset")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize services
    print("Initializing NLP models...")
    doc_parser = DocumentParser()
    embedding_service = EmbeddingService()
    retrieval_service = RetrievalService(embedding_service)
    qa_service = QAService(retrieval_service)
    
    # In-memory document registry, seeded from dataset folder
    document_registry = []
    
    # Load default dataset
    dataset_dir = os.path.abspath(DATASET_DIR)
    if os.path.exists(dataset_dir):
        print(f"Loading datasets from {dataset_dir}...")
        files = glob.glob(os.path.join(dataset_dir, "*.md")) + \
                glob.glob(os.path.join(dataset_dir, "*.txt")) + \
                glob.glob(os.path.join(dataset_dir, "*.pdf"))
        all_docs = []
        for i, file in enumerate(sorted(files)):
            docs = doc_parser.load_and_split(file)
            for d in docs:
                d.metadata['source'] = os.path.basename(file)
            all_docs.extend(docs)
            document_registry.append({"id": i, "name": os.path.basename(file)})
        if all_docs:
            retrieval_service.add_documents(all_docs)
            print(f"Added {len(all_docs)} chunks from {len(files)} files.")
    
    # Attach to app state
    app.state.doc_parser = doc_parser
    app.state.embedding_service = embedding_service
    app.state.retrieval_service = retrieval_service
    app.state.qa_service = qa_service
    app.state.document_registry = document_registry
    app.state.dataset_dir = dataset_dir
    app.state.next_doc_id = len(document_registry)
    yield

app = FastAPI(title="Smart Document Q&A System", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
