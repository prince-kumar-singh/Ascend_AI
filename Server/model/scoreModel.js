import mongoose from "mongoose";

const scoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fullname: { type: String },

    bigFive: {
      E_score: { type: Number, min: 0, max: 1, default: null },
      N_score: { type: Number, min: 0, max: 1, default: null },
      A_score: { type: Number, min: 0, max: 1, default: null },
      C_score: { type: Number, min: 0, max: 1, default: null },
      O_score: { type: Number, min: 0, max: 1, default: null }
    },

    riasec: {
      R: { type: Number, min: 0, max: 1, default: null },
      I: { type: Number, min: 0, max: 1, default: null },
      A: { type: Number, min: 0, max: 1, default: null },
      S: { type: Number, min: 0, max: 1, default: null },
      E: { type: Number, min: 0, max: 1, default: null },
      C: { type: Number, min: 0, max: 1, default: null },
      holland_code: { type: String, maxlength: 3, default: null }
    },

    careerPrediction: {
      recommended_career: { type: String, default: null },
      all_jobs_confidences: {
        type: Map,
        of: Number,
        default: new Map()
      },
      breakdown: {
        personality_model: {
          type: Map,
          of: Number,
          default: new Map()
        },
        reading_model: {
          type: Map,
          of: Number,
          default: new Map()
        }
      },
      timestamp: { type: Date, default: Date.now }
    },

    // ─────────────────────────────────────────────────────────
    // TWO-ROUND INTERVIEW DATA
    // ─────────────────────────────────────────────────────────
    interviewData: {
      sessionId: { type: String, default: null },
      status: {
        type: String,
        enum: ['not_started', 'round1_in_progress', 'round1_complete', 'round2_in_progress', 'completed', 'failed'],
        default: 'not_started'
      },

      // Round 1: Technical (12 questions)
      technicalRound: {
        questions: [{ type: String }],
        transcript: [
          {
            speaker: { type: String, enum: ['ai', 'user'] },
            text: { type: String },
            timestamp: { type: Date, default: Date.now }
          }
        ],
        score: { type: Number, default: null },
        feedback: { type: mongoose.Schema.Types.Mixed, default: null },
        completedAt: { type: Date, default: null }
      },

      // Round 2: HR / Behavioral (8 questions)
      hrRound: {
        questions: [{ type: String }],
        transcript: [
          {
            speaker: { type: String, enum: ['ai', 'user'] },
            text: { type: String },
            timestamp: { type: Date, default: Date.now }
          }
        ],
        score: { type: Number, default: null },
        feedback: { type: mongoose.Schema.Types.Mixed, default: null },
        completedAt: { type: Date, default: null }
      },

      // Combined final report
      combinedFeedback: { type: mongoose.Schema.Types.Mixed, default: null },
      overallScore: { type: Number, default: null },

      startedAt: { type: Date, default: null },
      completedAt: { type: Date, default: null },

      // ── Legacy fields (kept for old VoiceInterview.tsx) ──
      transcript: [
        {
          speaker: { type: String, enum: ['ai', 'user'] },
          text: { type: String },
          timestamp: { type: Date, default: Date.now }
        }
      ],
      questions: [{ type: String }],
      audioSummary: { type: String, default: null },
      finalFeedback: { type: mongoose.Schema.Types.Mixed, default: null }
    }
  },
  { timestamps: true }
);

const Score = mongoose.models.Score || mongoose.model("Score", scoreSchema);

export default Score;
