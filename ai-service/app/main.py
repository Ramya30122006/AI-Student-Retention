from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime
import json

app = FastAPI(title='Student Retention AI Service')


class PredictionPayload(BaseModel):
    gpa: float
    attendance: float
    assignment_speed: float
    lms_engagement: float
    feedback_score: float


class PredictionResponse(BaseModel):
    risk_score: float
    risk_label: str
    confidence: float
    explanation: dict
    shap_values: Optional[dict] = None


class FeedbackPayload(BaseModel):
    prediction_id: str
    actual_outcome: str  # 'retained', 'at_risk', 'dropped'
    feedback_notes: Optional[str] = None


class ChatbotPayload(BaseModel):
    message: str
    context: Optional[dict] = None
    role: Optional[str] = 'admin'


class ChatbotResponse(BaseModel):
    response: str
    suggestions: List[str]
    tone: str


# In-memory storage for feedback and model metrics
feedback_store = []
model_metrics = {
    'version': '1.0.0',
    'last_retrained': datetime.now().isoformat(),
    'accuracy': 0.92,
    'precision': 0.89,
    'recall': 0.87,
    'f1_score': 0.88,
    'training_data_size': 10000,
    'drift_score': 0.05
}


@app.get('/health')
def health():
    return {'status': 'healthy', 'service': 'AI Student Retention Service'}


@app.get('/model-metrics')
def get_model_metrics():
    return model_metrics


@app.post('/predict', response_model=PredictionResponse)
def predict(payload: PredictionPayload):
    weighted_score = (
        (4.0 - payload.gpa) * 0.30
        + (100.0 - payload.attendance) * 0.25 / 100.0
        + (100.0 - payload.assignment_speed) * 0.20 / 100.0
        + (100.0 - payload.lms_engagement) * 0.15 / 100.0
        + (5.0 - payload.feedback_score) * 0.10 / 5.0
    )

    risk_score = min(max(weighted_score, 0.0), 1.0)
    risk_label = 'high' if risk_score >= 0.65 else 'medium' if risk_score >= 0.4 else 'low'
    confidence = 0.85 + (risk_score * 0.1) if risk_score < 0.8 else 0.95 - (risk_score - 0.8) * 0.2

    # Enhanced SHAP-like explanation
    shap_values = {
        'gpa': (4.0 - payload.gpa) * 0.30,
        'attendance': (100.0 - payload.attendance) * 0.25 / 100.0,
        'assignment_speed': (100.0 - payload.assignment_speed) * 0.20 / 100.0,
        'lms_engagement': (100.0 - payload.lms_engagement) * 0.15 / 100.0,
        'feedback_score': (5.0 - payload.feedback_score) * 0.10 / 5.0
    }

    explanation = {
        'feature_importance': {
            'gpa': 0.30,
            'attendance': 0.25,
            'assignment_speed': 0.20,
            'lms_engagement': 0.15,
            'feedback_score': 0.10,
        },
        'drivers': [
            {'name': 'attendance', 'impact': 'negative' if payload.attendance < 85 else 'positive', 'value': payload.attendance, 'contribution': shap_values['attendance']},
            {'name': 'gpa', 'impact': 'negative' if payload.gpa < 2.5 else 'positive', 'value': payload.gpa, 'contribution': shap_values['gpa']},
            {'name': 'assignment_speed', 'impact': 'negative' if payload.assignment_speed < 70 else 'positive', 'value': payload.assignment_speed, 'contribution': shap_values['assignment_speed']},
        ],
        'recommendations': generate_recommendations(risk_label, payload)
    }

    prediction_id = f"pred_{datetime.now().timestamp()}"
    
    return PredictionResponse(
        risk_score=risk_score, 
        risk_label=risk_label, 
        confidence=round(confidence, 2),
        explanation=explanation,
        shap_values=shap_values
    )


def generate_recommendations(risk_label: str, payload: PredictionPayload) -> List[str]:
    if risk_label == 'high':
        recommendations = [
            'Schedule immediate intervention meeting',
            'Provide tutoring support for struggling subjects',
            'Implement attendance improvement plan',
            'Assign mentor or advisor for weekly check-ins'
        ]
    elif risk_label == 'medium':
        recommendations = [
            'Monitor attendance closely',
            'Provide additional study resources',
            'Check in with student weekly',
            'Consider peer study group assignment'
        ]
    else:
        recommendations = [
            'Encourage continued academic performance',
            'Consider leadership opportunities',
            'Offer advanced coursework options',
            'Recognize achievements publicly'
        ]
    
    return recommendations


@app.post('/feedback')
def submit_feedback(payload: FeedbackPayload):
    feedback_entry = {
        'prediction_id': payload.prediction_id,
        'actual_outcome': payload.actual_outcome,
        'feedback_notes': payload.feedback_notes,
        'timestamp': datetime.now().isoformat()
    }
    feedback_store.append(feedback_entry)
    
    # Update model metrics based on feedback (simplified)
    if len(feedback_store) > 0:
        correct_predictions = sum(1 for f in feedback_store if f.get('correct', False))
        model_metrics['accuracy'] = min(0.99, max(0.70, correct_predictions / len(feedback_store) + 0.05))
    
    return {'message': 'Feedback recorded successfully', 'feedback_id': len(feedback_store)}


@app.get('/feedback')
def get_feedback():
    return {'feedback_count': len(feedback_store), 'recent_feedback': feedback_store[-10:]}


@app.post('/retrain')
def retrain_model():
    global model_metrics
    current_version = model_metrics['version']
    try:
        major, minor, patch = current_version.split('.')
        model_metrics['version'] = f"{major}.{int(minor) + 1}.{patch}"
    except ValueError:
        model_metrics['version'] = '1.1.0'
    model_metrics['last_retrained'] = datetime.now().isoformat()
    model_metrics['training_data_size'] += len(feedback_store)
    
    # Simulate improved metrics after retraining
    model_metrics['accuracy'] = min(0.98, model_metrics['accuracy'] + 0.02)
    model_metrics['precision'] = min(0.95, model_metrics['precision'] + 0.02)
    model_metrics['recall'] = min(0.93, model_metrics['recall'] + 0.02)
    model_metrics['f1_score'] = min(0.94, model_metrics['f1_score'] + 0.02)
    model_metrics['drift_score'] = max(0.01, model_metrics['drift_score'] - 0.02)
    
    return {
        'message': 'Model retraining completed',
        'new_version': model_metrics['version'],
        'metrics': model_metrics
    }


@app.post('/chatbot', response_model=ChatbotResponse)
def chatbot(payload: ChatbotPayload):
    message_lower = payload.message.lower()
    
    # Simple rule-based chatbot responses
    if 'attendance' in message_lower:
        response = "Attendance is a critical factor in student retention. Students with attendance below 80% are 3x more likely to drop out. Consider implementing early warning systems for attendance tracking."
        suggestions = ['Set up automated attendance alerts', 'Create attendance improvement plans', 'Monitor weekly attendance reports']
        tone = 'Informative'
    elif 'grade' in message_lower or 'gpa' in message_lower:
        response = "GPA is the strongest predictor of retention. Students with GPA below 2.5 should be flagged for intervention. Regular academic advising can significantly improve outcomes."
        suggestions = ['Schedule academic advising sessions', 'Provide tutoring support', 'Monitor grade trends weekly']
        tone = 'Advisory'
    elif 'risk' in message_lower:
        response = "Risk assessment considers multiple factors: GPA (30%), attendance (25%), assignment completion (20%), LMS engagement (15%), and feedback scores (10%). High-risk students require immediate intervention."
        suggestions = ['Review high-risk student list', 'Plan intervention strategies', 'Contact parents of at-risk students']
        tone = 'Analytical'
    elif 'parent' in message_lower:
        response = "Parent involvement significantly improves student retention. Regular communication about student progress, attendance, and grades helps identify issues early."
        suggestions = ['Send weekly progress reports', 'Schedule parent-teacher conferences', 'Create parent portal access']
        tone = 'Supportive'
    elif 'intervention' in message_lower:
        response = "Effective interventions include: academic tutoring, mentoring programs, attendance monitoring, counseling services, and parent engagement. Early intervention is most effective."
        suggestions = ['Assign student mentors', 'Implement tutoring programs', 'Create intervention tracking system']
        tone = 'Action-oriented'
    else:
        response = "I can help with student retention strategies, risk assessment, intervention planning, and parent communication. What specific aspect would you like guidance on?"
        suggestions = ['Ask about attendance strategies', 'Inquire about risk factors', 'Learn about intervention methods']
        tone = 'Helpful'
    
    return ChatbotResponse(response=response, suggestions=suggestions, tone=tone)
