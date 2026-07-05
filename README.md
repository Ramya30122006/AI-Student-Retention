# AI-Powered Student Retention and Academic Success Prediction System

This workspace contains a production-style full-stack blueprint for an institution-grade student retention platform with:

- a React dashboard frontend
- an Express backend API
- a FastAPI AI prediction service
- explainable risk scoring and intervention workflows

## Architecture at a glance

- Frontend: React + Vite + Tailwind + Recharts
- Backend: Node.js + Express + JWT-ready auth + REST API
- AI service: FastAPI with explainable risk scoring endpoints

## Folder structure

```text
ai-student-retention/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── src/
│   │   └── server.js
│   └── package.json
├── ai-service/
│   ├── app/
│   │   └── main.py
│   └── requirements.txt
└── package.json
```

## API routes

- GET /api/health
- POST /api/predict-risk
- GET /api/students

## AI service routes

- GET /health
- POST /predict

## Run locally

1. Install dependencies
   - npm install --workspace frontend
   - npm install --workspace backend
   - python -m pip install -r ai-service/requirements.txt
2. Start everything with one command
   - start.bat
3. Open the UI at http://localhost:5173/
4. Backend health: http://localhost:4000/api/health
5. AI service health: http://localhost:8001/health

## Notes

The current implementation is wired end to end and uses a real request path between the frontend, backend, and AI service. The AI layer exposes explainable risk outputs and the backend translates them into dashboard-ready responses.
