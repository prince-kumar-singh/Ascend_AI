import express from "express";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import User from "../model/userModel.js";
import Score from "../model/scoreModel.js";
import Roadmap from "../model/phase2/roadmapModel.js";

const router = express.Router();

// 🔹 Middleware: extract userId from cookie
const auth = async (req, res, next) => {
    try {
        const token = req.cookies.session_token;
        if (!token) return res.status(401).json({ error: "Unauthorized" });
        const decoded = jwt.verify(token, process.env.JWT_SCERET);
        req.userId = decoded.id;
        next();
    } catch {
        return res.status(401).json({ error: "Invalid token" });
    }
};

// -------------------------------------------------------------------
// 📌 Start Interview Session — returns career data + roadmap context
// -------------------------------------------------------------------
router.post("/start", auth, async (req, res) => {
    try {
        const scoreDoc = await Score.findOne({ userId: req.userId });
        if (!scoreDoc || !scoreDoc.careerPrediction) {
            return res.status(400).json({
                error: "Complete all assessments before starting the interview.",
            });
        }

        const sessionId = uuidv4();

        await Score.findOneAndUpdate(
            { userId: req.userId },
            {
                "interviewData.sessionId": sessionId,
                "interviewData.status": "round1_in_progress",
                "interviewData.startedAt": new Date(),
                "interviewData.completedAt": null,
                "interviewData.technicalRound.questions": [],
                "interviewData.technicalRound.transcript": [],
                "interviewData.technicalRound.score": null,
                "interviewData.technicalRound.feedback": null,
                "interviewData.technicalRound.completedAt": null,
                "interviewData.hrRound.questions": [],
                "interviewData.hrRound.transcript": [],
                "interviewData.hrRound.score": null,
                "interviewData.hrRound.feedback": null,
                "interviewData.hrRound.completedAt": null,
                "interviewData.combinedFeedback": null,
                "interviewData.overallScore": null,
                // Legacy fields
                "interviewData.transcript": [],
                "interviewData.questions": [],
            },
            { new: true }
        );

        // Fetch the most recent Phase 2 roadmap for context
        let roadmapContext = null;
        try {
            const latestRoadmap = await Roadmap.findOne({ userId: req.userId })
                .sort({ createdAt: -1 })
                .lean();
            if (latestRoadmap) {
                roadmapContext = {
                    career_domain: latestRoadmap.career_domain,
                    skill_level: latestRoadmap.skill_level,
                    learning_style: latestRoadmap.learning_style,
                    days: (latestRoadmap.days || []).map(d => ({
                        day_number: d.day_number,
                        title: d.title,
                        key_topics: d.key_topics || [],
                        learning_objectives: d.learning_objectives || [],
                    }))
                };
            }
        } catch (err) {
            console.warn("Could not fetch roadmap context:", err.message);
        }

        res.json({
            sessionId,
            careerPrediction: scoreDoc.careerPrediction,
            riasec: scoreDoc.riasec,
            bigFive: scoreDoc.bigFive,
            roadmapContext, // null if no roadmap yet
        });
    } catch (error) {
        console.error("Error starting interview:", error);
        res.status(500).json({ error: "Failed to start interview" });
    }
});

// -------------------------------------------------------------------
// 📌 Save Round Transcript Chunk
// -------------------------------------------------------------------
router.post("/transcript", auth, async (req, res) => {
    try {
        const { sessionId, speaker, text, round } = req.body;

        if (!sessionId || !speaker || !text) {
            return res.status(400).json({ error: "Missing fields" });
        }

        const roundField = round === "hr"
            ? "interviewData.hrRound.transcript"
            : "interviewData.technicalRound.transcript";

        await Score.findOneAndUpdate(
            { userId: req.userId, "interviewData.sessionId": sessionId },
            {
                $push: {
                    [roundField]: { speaker, text, timestamp: new Date() },
                    // Legacy field too
                    "interviewData.transcript": { speaker, text, timestamp: new Date() },
                },
            }
        );

        res.json({ success: true });
    } catch (error) {
        console.error("Error saving transcript:", error);
        res.status(500).json({ error: "Failed to save transcript" });
    }
});

// -------------------------------------------------------------------
// 📌 Save Round Questions
// -------------------------------------------------------------------
router.post("/save-questions", auth, async (req, res) => {
    try {
        const { sessionId, questions, round } = req.body;

        const roundField = round === "hr"
            ? "interviewData.hrRound.questions"
            : "interviewData.technicalRound.questions";

        await Score.findOneAndUpdate(
            { userId: req.userId, "interviewData.sessionId": sessionId },
            {
                [roundField]: questions,
                "interviewData.questions": questions, // legacy
            }
        );

        res.json({ success: true });
    } catch (error) {
        console.error("Error saving questions:", error);
        res.status(500).json({ error: "Failed to save questions" });
    }
});

// -------------------------------------------------------------------
// 📌 Save Completed Round (score + feedback)
// -------------------------------------------------------------------
router.post("/save-round", auth, async (req, res) => {
    try {
        const { sessionId, round, score, feedback } = req.body;

        if (!sessionId || !round || score === undefined || !feedback) {
            return res.status(400).json({ error: "Missing sessionId, round, score or feedback" });
        }

        const isHR = round === "hr";
        const roundField = isHR ? "interviewData.hrRound" : "interviewData.technicalRound";
        const nextStatus = isHR ? "completed" : "round1_complete";

        await Score.findOneAndUpdate(
            { userId: req.userId, "interviewData.sessionId": sessionId },
            {
                [`${roundField}.score`]: score,
                [`${roundField}.feedback`]: feedback,
                [`${roundField}.completedAt`]: new Date(),
                "interviewData.status": nextStatus,
            },
            { new: true }
        );

        res.json({ success: true, round, score });
    } catch (error) {
        console.error("Error saving round:", error);
        res.status(500).json({ error: "Failed to save round" });
    }
});

// -------------------------------------------------------------------
// 📌 Save Combined Final Feedback
// -------------------------------------------------------------------
router.post("/save-feedback", auth, async (req, res) => {
    try {
        const { sessionId, feedback } = req.body;
        if (!sessionId || !feedback) {
            return res.status(400).json({ error: "Missing sessionId or feedback" });
        }
        await Score.findOneAndUpdate(
            { userId: req.userId, "interviewData.sessionId": sessionId },
            {
                "interviewData.combinedFeedback": feedback,
                "interviewData.overallScore": feedback.overall_score || null,
                "interviewData.status": "completed",
                "interviewData.completedAt": new Date(),
                // Legacy
                "interviewData.finalFeedback": feedback,
            },
            { new: true }
        );
        res.json({ success: true });
    } catch (error) {
        console.error("Error saving feedback:", error);
        res.status(500).json({ error: "Failed to save feedback" });
    }
});

// -------------------------------------------------------------------
// 📌 Complete Interview (legacy endpoint)
// -------------------------------------------------------------------
router.post("/complete", auth, async (req, res) => {
    try {
        const { sessionId } = req.body;

        const updated = await Score.findOneAndUpdate(
            { userId: req.userId, "interviewData.sessionId": sessionId },
            {
                "interviewData.status": "completed",
                "interviewData.completedAt": new Date(),
            },
            { new: true }
        );

        res.json({ success: true, interview: updated?.interviewData });
    } catch (error) {
        console.error("Error completing interview:", error);
        res.status(500).json({ error: "Failed to complete interview" });
    }
});

// -------------------------------------------------------------------
// 📌 Get Interview Status
// -------------------------------------------------------------------
router.get("/status", auth, async (req, res) => {
    try {
        const scoreDoc = await Score.findOne({ userId: req.userId });
        const d = scoreDoc?.interviewData || {};
        res.json({
            status: d.status || "not_started",
            technicalRound: d.technicalRound || null,
            hrRound: d.hrRound || null,
            combinedFeedback: d.combinedFeedback || null,
            overallScore: d.overallScore || null,
            completedAt: d.completedAt || null,
            // Legacy
            transcript: d.transcript || [],
            questions: d.questions || [],
        });
    } catch (error) {
        console.error("Error fetching interview status:", error);
        res.status(500).json({ error: "Failed to fetch status" });
    }
});

// -------------------------------------------------------------------
// 📌 Get Full Report (for report page)
// -------------------------------------------------------------------
router.get("/report", auth, async (req, res) => {
    try {
        const scoreDoc = await Score.findOne({ userId: req.userId });
        const d = scoreDoc?.interviewData || {};
        res.json({
            status: d.status || "not_started",
            combinedFeedback: d.combinedFeedback || null,
            technicalFeedback: d.technicalRound?.feedback || null,
            hrFeedback: d.hrRound?.feedback || null,
            technicalScore: d.technicalRound?.score || null,
            hrScore: d.hrRound?.score || null,
            overallScore: d.overallScore || null,
            completedAt: d.completedAt || null,
            career: scoreDoc?.careerPrediction?.recommended_career || null,
            // Legacy
            feedback: d.combinedFeedback || d.finalFeedback || null,
        });
    } catch (error) {
        console.error("Error fetching report:", error);
        res.status(500).json({ error: "Failed to fetch report" });
    }
});

export default router;
