# Testing Instructions

To test the application locally, please follow these steps:

### 1. Start the Backend API
The backend requires Python and running a FastAPI server.
```bash
# Navigate to backend directory
cd backend

# Activate virtual environment
source venv/bin/activate

# Start the backend server
python main.py
```
*Wait for the console to output `Application startup complete` on port `8000`. Note that on the first run, it might take a few minutes to download the HuggingFace models (e.g. `all-MiniLM-L6-v2` and `flan-t5-small`).*

### 2. Start the Frontend
The frontend is a Next.js React application.
```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Start the development server
npm run dev
```
*The frontend will be available at `http://localhost:3000`.*

### 3. Usage & Testing
1. **Open** `http://localhost:3000` in your web browser.
2. **Upload a Document** using the sidebar on the left. The backend will process the file, split the text, and generate embeddings.
3. **Ask a Question** in the chat interface. The application will retrieve the relevant text chunks and use the local LLM (`flan-t5-small`) to generate an answer.
4. If you face any timeouts or errors, check the terminal running the backend for detailed logs.
