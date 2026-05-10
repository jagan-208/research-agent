# Research Agent

A unified AI Equity Research Terminal application with a React frontend and FastAPI backend.

## Structure
- `backend/`: FastAPI application.
- `frontend/`: React (Vite) application.

## Getting Started

### 1. Prerequisites
- Python 3.8+
- Node.js & npm

### 2. Setup Backend
1. Navigate to `backend/`:
   ```bash
   cd backend
   ```
2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `backend/` directory and add your API keys:
   ```
   OPENROUTER_API_KEY=your_api_key_here
   ```

### 3. Setup Frontend (Development)
1. Navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run in development mode:
   ```bash
   npm run dev
   ```

### 4. Production Build & Serving
1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```
2. Run the backend to serve the frontend:
   ```bash
   cd ../backend
   python main.py
   ```
3. Open `http://localhost:8000` in your browser.
