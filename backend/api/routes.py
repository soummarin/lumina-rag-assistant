import os
import shutil
from fastapi import APIRouter, File, UploadFile, HTTPException, Request
from pydantic import BaseModel
from typing import List

router = APIRouter()

class ChatRequest(BaseModel):
    question: str

class Source(BaseModel):
    source: str
    content: str
    score: float

class ChatResponse(BaseModel):
    answer: str
    sources: List[Source]

@router.post("/upload")
async def upload_document(request: Request, file: UploadFile = File(...)):
    """
    Upload a document, persist it to the dataset folder, index it in FAISS,
    and register it in the in-memory document list.
    """
    dataset_dir = request.app.state.dataset_dir
    os.makedirs(dataset_dir, exist_ok=True)
    
    # Save the file permanently to the dataset directory
    dest_path = os.path.join(dataset_dir, file.filename)
    
    with open(dest_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        doc_parser = request.app.state.doc_parser
        retrieval_service = request.app.state.retrieval_service

        docs = doc_parser.load_and_split(dest_path)
        for d in docs:
            d.metadata['source'] = file.filename

        retrieval_service.add_documents(docs)

        # Register in the in-memory document list
        new_id = request.app.state.next_doc_id
        request.app.state.document_registry.append({"id": new_id, "name": file.filename})
        request.app.state.next_doc_id += 1

        return {
            "message": f"Successfully uploaded and indexed {file.filename}",
            "chunks": len(docs)
        }
    except Exception as e:
        # Clean up saved file if indexing fails
        if os.path.exists(dest_path):
            os.remove(dest_path)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/documents")
async def get_documents(request: Request):
    """Return the in-memory document registry."""
    return {"documents": request.app.state.document_registry}


@router.post("/chat", response_model=ChatResponse)
async def chat(request: Request, chat_req: ChatRequest):
    try:
        qa_service = request.app.state.qa_service
        response = qa_service.generate_answer(chat_req.question)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
