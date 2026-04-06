import express from "express";
import jwt from "jsonwebtoken";
import Score from "../model/scoreModel.js";

const router = express.Router();

// 🔹 Auth middleware (any logged-in user can access)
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
// 📌 Get All Career Predictions (Paginated)
// -------------------------------------------------------------------
router.get("/predictions", auth, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || "";
        const statusFilter = req.query.status || "";

        const query = {
            "careerPrediction.recommended_career": { $ne: null },
        };

        // Search by fullname
        if (search) {
            query.fullname = { $regex: search, $options: "i" };
        }

        // Filter by interview status
        if (statusFilter) {
            query["interviewData.status"] = statusFilter;
        }

        const total = await Score.countDocuments(query);
        const predictions = await Score.find(query)
            .sort({ updatedAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .select(
                "userId fullname riasec bigFive careerPrediction interviewData updatedAt"
            );

        res.json({
            predictions,
            pagination: {
                total,
                page,
                totalPages: Math.ceil(total / limit),
                hasMore: page * limit < total,
            },
        });
    } catch (error) {
        console.error("Error fetching predictions:", error);
        res.status(500).json({ error: "Failed to fetch predictions" });
    }
});

// -------------------------------------------------------------------
// 📌 Get Single User's Full Data
// -------------------------------------------------------------------
router.get("/predictions/:userId", auth, async (req, res) => {
    try {
        const scoreDoc = await Score.findOne({ userId: req.params.userId });
        if (!scoreDoc) {
            return res.status(404).json({ error: "User data not found" });
        }

        res.json({
            fullname: scoreDoc.fullname,
            userId: scoreDoc.userId,
            riasec: scoreDoc.riasec,
            bigFive: scoreDoc.bigFive,
            careerPrediction: scoreDoc.careerPrediction,
            interviewData: scoreDoc.interviewData,
            updatedAt: scoreDoc.updatedAt,
        });
    } catch (error) {
        console.error("Error fetching user data:", error);
        res.status(500).json({ error: "Failed to fetch user data" });
    }
});

export default router;
