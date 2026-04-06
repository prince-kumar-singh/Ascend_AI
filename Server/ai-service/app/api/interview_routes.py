"""
Two-Round Interview API routes
- Round 1: Technical (12 questions from roadmap context)
- Round 2: HR / Behavioral (8 questions)
"""
from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from app.schemas.interview import (
    # New two-round schemas
    TechnicalQuestionsRequest, TechnicalQuestionsResponse,
    HRQuestionsRequest, HRQuestionsResponse,
    RoundFeedbackRequest, RoundFeedbackResponse,
    CombinedFeedbackRequest, CombinedFeedbackResponse,
    # Shared
    TranscribeRequest, TranscribeResponse,
    SynthesizeRequest, SynthesizeResponse,
    AnalyzeResponseRequest, AnalyzeResponseResult,
    # Legacy
    InterviewQuestionsRequest, InterviewQuestionsResponse,
    FinalFeedbackRequest, FinalFeedbackResponse,
)
from app.services.interview_generator import interview_generator
from app.services.voice_stt import voice_stt
from app.services.voice_tts import voice_tts
import json

router = APIRouter()


# ─────────────────────────────────────────────
# ROUND 1: TECHNICAL QUESTIONS (12)
# ─────────────────────────────────────────────

@router.post("/interview/generate-technical-questions", response_model=TechnicalQuestionsResponse)
async def generate_technical_questions(request: TechnicalQuestionsRequest):
    """Generate 12 technical questions from Phase 2 roadmap context"""
    try:
        questions = await interview_generator.generate_technical_questions(
            recommended_career=request.recommended_career,
            roadmap_context=request.roadmap_context,
            riasec=request.riasec,
        )
        return TechnicalQuestionsResponse(
            questions=questions,
            career=request.recommended_career,
            round="technical",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate technical questions: {str(e)}")


# ─────────────────────────────────────────────
# ROUND 2: HR QUESTIONS (8)
# ─────────────────────────────────────────────

@router.post("/interview/generate-hr-questions", response_model=HRQuestionsResponse)
async def generate_hr_questions(request: HRQuestionsRequest):
    """Generate 8 HR/behavioral questions personalized via Big Five"""
    try:
        questions = await interview_generator.generate_hr_questions(
            recommended_career=request.recommended_career,
            big_five=request.bigFive,
            riasec=request.riasec,
        )
        return HRQuestionsResponse(
            questions=questions,
            career=request.recommended_career,
            round="hr",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate HR questions: {str(e)}")


# ─────────────────────────────────────────────
# ANALYZE RESPONSE (shared between rounds)
# ─────────────────────────────────────────────

@router.post("/interview/analyze-response", response_model=AnalyzeResponseResult)
async def analyze_response(request: AnalyzeResponseRequest):
    """Analyze user's interview response with completeness checking"""
    try:
        result = await interview_generator.analyze_response(
            question=request.question,
            answer=request.answer,
            career=request.career,
            round_type=request.round_type,
        )
        return AnalyzeResponseResult(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


# ─────────────────────────────────────────────
# PER-ROUND FEEDBACK
# ─────────────────────────────────────────────

@router.post("/interview/round-feedback", response_model=RoundFeedbackResponse)
async def round_feedback(request: RoundFeedbackRequest):
    """Generate comprehensive feedback for a single round"""
    try:
        transcript_dicts = [{"speaker": e.speaker, "text": e.text} for e in request.transcript]
        result = await interview_generator.generate_round_feedback(
            round_type=request.round_type,
            career=request.career,
            transcript=transcript_dicts,
        )
        return RoundFeedbackResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Round feedback failed: {str(e)}")


# ─────────────────────────────────────────────
# COMBINED FINAL FEEDBACK
# ─────────────────────────────────────────────

@router.post("/interview/combined-feedback", response_model=CombinedFeedbackResponse)
async def combined_feedback(request: CombinedFeedbackRequest):
    """Combine Technical + HR round feedbacks into final report"""
    try:
        result = await interview_generator.generate_combined_feedback(
            career=request.career,
            tech_feedback=request.tech_feedback,
            hr_feedback=request.hr_feedback,
        )
        return CombinedFeedbackResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Combined feedback failed: {str(e)}")


# ─────────────────────────────────────────────
# AUDIO: STT / TTS
# ─────────────────────────────────────────────

@router.post("/interview/transcribe", response_model=TranscribeResponse)
async def transcribe_audio(request: TranscribeRequest):
    """Transcribe audio chunk using faster-whisper"""
    try:
        if not voice_stt.is_available():
            raise HTTPException(status_code=503, detail="STT service not available.")
        text, confidence = await voice_stt.transcribe(request.audio_data)
        return TranscribeResponse(text=text, confidence=confidence)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")


@router.post("/interview/synthesize", response_model=SynthesizeResponse)
async def synthesize_speech(request: SynthesizeRequest):
    """Generate speech from text using Piper TTS"""
    try:
        audio_data = await voice_tts.synthesize(request.text, request.voice)
        if audio_data is None:
            return SynthesizeResponse(audio_data="", duration=0.0)
        return SynthesizeResponse(audio_data=audio_data, duration=0.0)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Speech synthesis failed: {str(e)}")


# ─────────────────────────────────────────────
# HEALTH
# ─────────────────────────────────────────────

@router.get("/interview/health")
async def interview_health():
    """Check availability of voice services"""
    return {
        "stt_available": voice_stt.is_available(),
        "tts_available": voice_tts.is_available(),
        "llm_available": True,
        "rounds": ["technical (12 questions)", "hr (8 questions)"],
    }


# ─────────────────────────────────────────────
# LEGACY ENDPOINTS (kept for old VoiceInterview.tsx)
# ─────────────────────────────────────────────

@router.post("/interview/generate-questions", response_model=InterviewQuestionsResponse)
async def generate_questions_legacy(request: InterviewQuestionsRequest):
    """Legacy: Generate general questions (old VoiceInterview.tsx)"""
    try:
        questions = await interview_generator.generate_questions(
            recommended_career=request.recommended_career,
            riasec=request.riasec,
            big_five=request.bigFive,
            reading_answers=request.readingAnswers,
        )
        return InterviewQuestionsResponse(questions=questions, career=request.recommended_career)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate questions: {str(e)}")


@router.post("/interview/final-feedback", response_model=FinalFeedbackResponse)
async def final_feedback_legacy(request: FinalFeedbackRequest):
    """Legacy: Single-round final feedback (old VoiceInterview.tsx)"""
    try:
        transcript_dicts = [{"speaker": e.speaker, "text": e.text} for e in request.transcript]
        result = await interview_generator.generate_final_feedback(
            career=request.career,
            transcript=transcript_dicts,
        )
        return FinalFeedbackResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Final feedback failed: {str(e)}")


# ─────────────────────────────────────────────
# WebSocket Voice Stream (unchanged)
# ─────────────────────────────────────────────

@router.websocket("/interview/voice-stream")
async def voice_stream(websocket: WebSocket):
    """WebSocket for real-time voice streaming"""
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            if message.get("type") == "audio":
                if voice_stt.is_available():
                    text, confidence = await voice_stt.transcribe(message["data"])
                    await websocket.send_json({"type": "transcript", "text": text, "confidence": confidence})
                else:
                    await websocket.send_json({"type": "error", "message": "STT not available"})
            elif message.get("type") == "synthesize":
                audio = await voice_tts.synthesize(message["text"])
                await websocket.send_json({"type": "audio", "data": audio or "", "text": message["text"]})
            elif message.get("type") == "ping":
                await websocket.send_json({"type": "pong"})
    except WebSocketDisconnect:
        pass
    except Exception as e:
        try:
            await websocket.close()
        except:
            pass
