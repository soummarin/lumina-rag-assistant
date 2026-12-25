import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export interface Source {
  source: string;
  content: string;
  score: number;
}

export interface ChatResponse {
  answer: string;
  sources: Source[];
}

export interface Document {
  id: number;
  name: string;
}

export const api = {
  uploadDocument: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await axios.post(`${API_URL}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getDocuments: async (): Promise<{ documents: Document[] }> => {
    const response = await axios.get(`${API_URL}/documents`);
    return response.data;
  },

  chat: async (question: string): Promise<ChatResponse> => {
    const response = await axios.post(`${API_URL}/chat`, { question });
    return response.data;
  }
};
