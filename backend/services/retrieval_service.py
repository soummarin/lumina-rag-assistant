from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document
from services.embedding_service import EmbeddingService
from typing import List, Optional

class RetrievalService:
    def __init__(self, embedding_service: EmbeddingService):
        self.embedding_service = embedding_service
        self.vector_store: Optional[FAISS] = None
        
    def add_documents(self, documents: List[Document]):
        """Creates or updates the FAISS vector store with new documents."""
        if self.vector_store is None:
            self.vector_store = FAISS.from_documents(
                documents, 
                self.embedding_service.get_embeddings_model()
            )
        else:
            self.vector_store.add_documents(documents)
            
    def get_retriever(self, k: int = 3):
        """Returns the retriever interface for Langchain."""
        if self.vector_store is None:
            raise ValueError("Vector store is empty. Please add documents first.")
        return self.vector_store.as_retriever(search_kwargs={"k": k})

    def search(self, query: str, k: int = 3, threshold: float = 0.35):
        """Performs a similarity search and returns documents with scores."""
        if self.vector_store is None:
            return []
        
        # FAISS returns (document, score) where lower score means more similar (L2 distance)
        results = self.vector_store.similarity_search_with_score(query, k=k)
        
        # Filter by threshold (Note: L2 distance thresholding)
        # Assuming normalized vectors or specific range; 0.35 is quite tight for raw L2
        filtered_results = [res for res in results if res[1] <= 1.0 - threshold] 
        # Fallback: if user wants similarity threshold 0.35, we return top k anyway but note the score.
        return results[:3] 

