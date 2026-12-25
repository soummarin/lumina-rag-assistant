from langchain_community.llms import HuggingFacePipeline
from langchain.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer, pipeline
from services.retrieval_service import RetrievalService

class QAService:
    def __init__(self, retrieval_service: RetrievalService, model_id: str = "google/flan-t5-small"):
        self.retrieval_service = retrieval_service
        
        # Initialize local LLM
        tokenizer = AutoTokenizer.from_pretrained(model_id)
        model = AutoModelForSeq2SeqLM.from_pretrained(model_id)
        
        pipe = pipeline(
            "text2text-generation",
            model=model,
            tokenizer=tokenizer,
            max_new_tokens=120, # Limit generation to ~120 words
        )
        self.llm = HuggingFacePipeline(pipeline=pipe)
        
        self.prompt = PromptTemplate.from_template(
            "Read the context below and answer the question in 2-3 sentences. "
            "Be concise. Do not repeat yourself. Do not copy sentences from the context verbatim.\n\n"
            "Context: {context}\n\n"
            "Question: {question}\n\n"
            "Answer:"
        )
        
    def generate_answer(self, question: str):
        # Retrieve context (Top 3)
        results = self.retrieval_service.search(question, k=3)
        
        # Deduplication and source tracking
        seen_content = set()
        context_texts = []
        sources = []
        
        for doc, score in results:
            content = doc.page_content.strip()
            if content not in seen_content:
                seen_content.add(content)
                context_texts.append(content)
                sources.append({
                    "source": doc.metadata.get("source", "Unknown"),
                    "content": content,
                    "score": float(score)
                })
            
        if not context_texts:
            return {
                "answer": "The document does not contain enough information to answer this question.",
                "sources": []
            }
            
        context = "\n\n".join(context_texts)
        
        # Run prompt -> LLM
        formatted_prompt = self.prompt.format(context=context, question=question)
        answer = self.llm.invoke(formatted_prompt).strip()
        
        # Format output structure
        source_names = list(set([str(s["source"]) for s in sources]))
        formatted_answer = f"{answer}\n\nSources:\n" + "\n".join(source_names)
        
        return {
            "answer": answer, # Return raw answer for UI bubble, sources separately
            "sources": sources
        }

