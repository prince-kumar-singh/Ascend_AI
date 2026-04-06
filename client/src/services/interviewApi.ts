/**
 * Interview API client — Two-Round System
 * Round 1: Technical (12 questions from Phase 2 roadmap context)
 * Round 2: HR / Behavioral (8 questions personalized via Big Five)
 */

const BACKEND_URL = "";  // Same origin (proxied via vite)
const AI_SERVICE_URL = "http://localhost:7000";

// ─────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────

export interface InterviewSession {
    sessionId: string;
    careerPrediction: any;
    riasec: any;
    bigFive: any;
    roadmapContext: RoadmapContext | null;
}

export interface RoadmapContext {
    career_domain: string;
    skill_level: string;
    learning_style?: string;
    days: Array<{
        day_number: number;
        title: string;
        key_topics: string[];
        learning_objectives: string[];
    }>;
}

export interface InterviewQuestion {
    questions: string[];
    career: string;
    round: string;
}

export interface TranscribeResult {
    text: string;
    confidence: number;
}

export interface AnalysisResult {
    is_complete: boolean;
    parts_addressed: string[];
    parts_missing: string[];
    feedback: string;
    follow_up: string | null;
    score: number;
}

export interface QuestionScore {
    question: string;
    score: number;
    brief_comment: string;
}

export interface RoundFeedback {
    round_score: number;
    round_rating: string;
    strengths: string[];
    weaknesses: string[];
    question_scores: QuestionScore[];
    summary: string;
    tips: string[];
}

export interface CombinedFeedback {
    technical_score: number;
    hr_score: number;
    overall_score: number;
    overall_rating: string;
    hire_recommendation: string;
    combined_strengths: string[];
    combined_improvements: string[];
    technical_summary: string;
    hr_summary: string;
    overall_summary: string;
    career_fit_assessment: string;
    learning_roadmap: string[];
    interview_tips: string[];
}

// Legacy type
export interface FinalFeedback {
    overall_score: number;
    overall_rating: string;
    strengths: string[];
    areas_to_improve: string[];
    question_scores: QuestionScore[];
    summary: string;
    career_fit_assessment: string;
    tips: string[];
}

export type TranscriptEntry = { speaker: "ai" | "user"; text: string };

// ─────────────────────────────────────────────────────────────────────────
// API CLIENT
// ─────────────────────────────────────────────────────────────────────────

export const interviewApi = {
    // ── SESSION ────────────────────────────────────────────────────────────

    /** Start a new two-round interview session, returns career data + roadmap context */
    async startSession(): Promise<InterviewSession> {
        const res = await fetch(`${BACKEND_URL}/api/interview/start`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) throw new Error((await res.json()).error || "Failed to start");
        return res.json();
    },

    // ── ROUND 1: TECHNICAL ─────────────────────────────────────────────────

    /** Generate 12 technical questions from Phase 2 roadmap context */
    async generateTechnicalQuestions(data: {
        recommended_career: string;
        roadmap_context?: RoadmapContext | null;
        riasec?: any;
    }): Promise<InterviewQuestion> {
        const res = await fetch(
            `${AI_SERVICE_URL}/api/v1/interview/generate-technical-questions`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            }
        );
        if (!res.ok) throw new Error("Failed to generate technical questions");
        return res.json();
    },

    // ── ROUND 2: HR ─────────────────────────────────────────────────────────

    /** Generate 8 HR/behavioral questions personalized via Big Five */
    async generateHRQuestions(data: {
        recommended_career: string;
        bigFive?: any;
        riasec?: any;
    }): Promise<InterviewQuestion> {
        const res = await fetch(
            `${AI_SERVICE_URL}/api/v1/interview/generate-hr-questions`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            }
        );
        if (!res.ok) throw new Error("Failed to generate HR questions");
        return res.json();
    },

    // ── RESPONSE ANALYSIS ───────────────────────────────────────────────────

    /** Analyze a user's answer (works for both rounds) */
    async analyzeResponse(
        question: string,
        answer: string,
        career: string,
        roundType: "technical" | "hr" = "technical"
    ): Promise<AnalysisResult> {
        const res = await fetch(
            `${AI_SERVICE_URL}/api/v1/interview/analyze-response`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question, answer, career, round_type: roundType }),
            }
        );
        if (!res.ok) throw new Error("Analysis failed");
        return res.json();
    },

    // ── PER-ROUND FEEDBACK ──────────────────────────────────────────────────

    /** Get feedback for a completed round */
    async getRoundFeedback(
        roundType: "technical" | "hr",
        career: string,
        transcript: TranscriptEntry[]
    ): Promise<RoundFeedback> {
        const res = await fetch(
            `${AI_SERVICE_URL}/api/v1/interview/round-feedback`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ round_type: roundType, career, transcript }),
            }
        );
        if (!res.ok) throw new Error("Round feedback failed");
        return res.json();
    },

    // ── COMBINED FEEDBACK ───────────────────────────────────────────────────

    /** Combine Technical + HR feedbacks into a final report */
    async getCombinedFeedback(
        career: string,
        techFeedback: RoundFeedback,
        hrFeedback: RoundFeedback
    ): Promise<CombinedFeedback> {
        const res = await fetch(
            `${AI_SERVICE_URL}/api/v1/interview/combined-feedback`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    career,
                    tech_feedback: techFeedback,
                    hr_feedback: hrFeedback,
                }),
            }
        );
        if (!res.ok) throw new Error("Combined feedback failed");
        return res.json();
    },

    // ── TRANSCRIPT / QUESTIONS PERSISTENCE ─────────────────────────────────

    /** Save a transcript chunk for a specific round */
    async saveTranscript(
        sessionId: string,
        speaker: "ai" | "user",
        text: string,
        round: "technical" | "hr" = "technical"
    ) {
        const res = await fetch(`${BACKEND_URL}/api/interview/transcript`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId, speaker, text, round }),
        });
        return res.json();
    },

    /** Save questions for a round */
    async saveQuestions(
        sessionId: string,
        questions: string[],
        round: "technical" | "hr" = "technical"
    ) {
        const res = await fetch(`${BACKEND_URL}/api/interview/save-questions`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId, questions, round }),
        });
        return res.json();
    },

    /** Save a completed round's score + feedback */
    async saveRound(
        sessionId: string,
        round: "technical" | "hr",
        score: number,
        feedback: RoundFeedback
    ) {
        const res = await fetch(`${BACKEND_URL}/api/interview/save-round`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId, round, score, feedback }),
        });
        return res.json();
    },

    /** Save the combined final feedback */
    async saveFeedback(sessionId: string, feedback: CombinedFeedback) {
        const res = await fetch(`${BACKEND_URL}/api/interview/save-feedback`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId, feedback }),
        });
        return res.json();
    },

    /** Mark interview complete (legacy) */
    async completeInterview(sessionId: string) {
        const res = await fetch(`${BACKEND_URL}/api/interview/complete`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId }),
        });
        return res.json();
    },

    // ── AUDIO: STT / TTS ────────────────────────────────────────────────────

    async transcribe(audioBase64: string): Promise<TranscribeResult> {
        const res = await fetch(`${AI_SERVICE_URL}/api/v1/interview/transcribe`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audio_data: audioBase64 }),
        });
        if (!res.ok) throw new Error("Transcription failed");
        return res.json();
    },

    async synthesize(text: string): Promise<{ audio_data: string; duration: number }> {
        const res = await fetch(`${AI_SERVICE_URL}/api/v1/interview/synthesize`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text }),
        });
        if (!res.ok) throw new Error("TTS failed");
        return res.json();
    },

    // ── HEALTH / STATUS ─────────────────────────────────────────────────────

    async checkHealth(): Promise<{ stt_available: boolean; tts_available: boolean; llm_available: boolean }> {
        const res = await fetch(`${AI_SERVICE_URL}/api/v1/interview/health`);
        if (!res.ok) throw new Error("Health check failed");
        return res.json();
    },

    async getStatus() {
        const res = await fetch(`${BACKEND_URL}/api/interview/status`, {
            credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch status");
        return res.json();
    },

    // ── LEGACY (kept for VoiceInterview.tsx) ───────────────────────────────

    async generateQuestions(data: {
        recommended_career: string;
        riasec: any;
        bigFive: any;
        readingAnswers?: any;
    }): Promise<{ questions: string[]; career: string }> {
        const res = await fetch(
            `${AI_SERVICE_URL}/api/v1/interview/generate-questions`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            }
        );
        if (!res.ok) throw new Error("Failed to generate questions");
        return res.json();
    },

    async getFinalFeedback(
        career: string,
        transcript: TranscriptEntry[]
    ): Promise<FinalFeedback> {
        const res = await fetch(`${AI_SERVICE_URL}/api/v1/interview/final-feedback`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ career, transcript }),
        });
        if (!res.ok) throw new Error("Final feedback failed");
        return res.json();
    },
};
