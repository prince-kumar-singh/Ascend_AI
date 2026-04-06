"""
Pydantic schemas for two-round voice interview system
- Round 1: Technical (12 questions from roadmap context)
- Round 2: HR / Behavioral (8 questions)
"""
from pydantic import BaseModel
from typing import List, Optional, Dict, Any


# ─────────────────────────────────────────────
# SESSION START
# ─────────────────────────────────────────────

class InterviewQuestionsRequest(BaseModel):
    """Legacy: Request to generate general interview questions"""
    recommended_career: str
    riasec: Dict[str, Any] = {}
    bigFive: Dict[str, Any] = {}
    readingAnswers: Dict[str, Any] = {}


class InterviewQuestionsResponse(BaseModel):
    """Legacy: Response with generated questions"""
    questions: List[str]
    career: str


# ─────────────────────────────────────────────
# TECHNICAL ROUND
# ─────────────────────────────────────────────

class TechnicalQuestionsRequest(BaseModel):
    """Request to generate 12 technical questions from roadmap context"""
    recommended_career: str
    roadmap_context: Optional[Dict[str, Any]] = None  # Phase 2 roadmap data
    riasec: Dict[str, Any] = {}


class TechnicalQuestionsResponse(BaseModel):
    """Response with 12 technical questions"""
    questions: List[str]
    career: str
    round: str = "technical"


# ─────────────────────────────────────────────
# HR ROUND
# ─────────────────────────────────────────────

class HRQuestionsRequest(BaseModel):
    """Request to generate 8 HR/behavioral questions"""
    recommended_career: str
    bigFive: Dict[str, Any] = {}
    riasec: Dict[str, Any] = {}


class HRQuestionsResponse(BaseModel):
    """Response with 8 HR questions"""
    questions: List[str]
    career: str
    round: str = "hr"


# ─────────────────────────────────────────────
# AUDIO / TRANSCRIPTION
# ─────────────────────────────────────────────

class TranscribeRequest(BaseModel):
    """Request to transcribe audio chunk"""
    audio_data: str  # base64-encoded audio


class TranscribeResponse(BaseModel):
    """Response with transcribed text"""
    text: str
    confidence: float = 1.0


class SynthesizeRequest(BaseModel):
    """Request to generate speech"""
    text: str
    voice: str = "default"


class SynthesizeResponse(BaseModel):
    """Response with generated speech"""
    audio_data: str  # base64-encoded audio
    duration: float = 0.0


# ─────────────────────────────────────────────
# RESPONSE ANALYSIS
# ─────────────────────────────────────────────

class AnalyzeResponseRequest(BaseModel):
    """Request to analyze user's interview response"""
    question: str
    answer: str
    career: str
    round_type: str = "technical"  # "technical" or "hr"


class AnalyzeResponseResult(BaseModel):
    """AI analysis of user's response with completeness checking"""
    is_complete: bool = True
    parts_addressed: List[str] = []
    parts_missing: List[str] = []
    feedback: str
    follow_up: Optional[str] = None
    score: float = 0.0


# ─────────────────────────────────────────────
# ROUND FEEDBACK
# ─────────────────────────────────────────────

class TranscriptEntry(BaseModel):
    """Single transcript entry"""
    speaker: str  # "ai" or "user"
    text: str


class RoundFeedbackRequest(BaseModel):
    """Request for per-round feedback"""
    round_type: str  # "technical" or "hr"
    career: str
    transcript: List[TranscriptEntry]


class QuestionScore(BaseModel):
    """Score for a single question"""
    question: str = ""
    score: float = 0.0
    brief_comment: str = ""


class RoundFeedbackResponse(BaseModel):
    """Comprehensive feedback for one round"""
    round_score: float = 5.0
    round_rating: str = "Good"
    strengths: List[str] = []
    weaknesses: List[str] = []
    question_scores: List[QuestionScore] = []
    summary: str = ""
    tips: List[str] = []


# ─────────────────────────────────────────────
# COMBINED FINAL FEEDBACK
# ─────────────────────────────────────────────

class CombinedFeedbackRequest(BaseModel):
    """Request to generate combined final feedback from both rounds"""
    career: str
    tech_feedback: Dict[str, Any]
    hr_feedback: Dict[str, Any]


class CombinedFeedbackResponse(BaseModel):
    """Full two-round interview report"""
    technical_score: float = 5.0
    hr_score: float = 5.0
    overall_score: float = 5.0
    overall_rating: str = "Good"
    hire_recommendation: str = "Borderline"
    combined_strengths: List[str] = []
    combined_improvements: List[str] = []
    technical_summary: str = ""
    hr_summary: str = ""
    overall_summary: str = ""
    career_fit_assessment: str = ""
    learning_roadmap: List[str] = []
    interview_tips: List[str] = []


# ─────────────────────────────────────────────
# LEGACY (kept for old VoiceInterview.tsx)
# ─────────────────────────────────────────────

class FinalFeedbackRequest(BaseModel):
    """Legacy: Request for final interview feedback"""
    career: str
    transcript: List[TranscriptEntry]


class FinalFeedbackResponse(BaseModel):
    """Legacy: Comprehensive final interview feedback"""
    overall_score: float = 5.0
    overall_rating: str = "Good"
    strengths: List[str] = []
    areas_to_improve: List[str] = []
    question_scores: List[QuestionScore] = []
    summary: str = ""
    career_fit_assessment: str = ""
    tips: List[str] = []
