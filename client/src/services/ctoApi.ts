/**
 * CTO Dashboard API client
 * Fetches career predictions and user details
 */

export interface PredictionEntry {
    _id: string;
    userId: string;
    fullname: string;
    riasec: Record<string, number> | null;
    bigFive: Record<string, number> | null;
    careerPrediction: {
        recommended_career: string;
        all_jobs_confidences: Record<string, number>;
        breakdown: any;
        timestamp: string;
    } | null;
    interviewData: {
        sessionId: string | null;
        status: string;
        transcript: Array<{ speaker: string; text: string; timestamp: string }>;
        questions: string[];
        completedAt: string | null;
    } | null;
    updatedAt: string;
}

export interface PaginationInfo {
    total: number;
    page: number;
    totalPages: number;
    hasMore: boolean;
}

export const ctoApi = {
    /**
     * Fetch all career predictions (paginated)
     */
    async getPredictions(
        page: number = 1,
        limit: number = 10,
        search: string = "",
        status: string = ""
    ): Promise<{ predictions: PredictionEntry[]; pagination: PaginationInfo }> {
        const params = new URLSearchParams({
            page: String(page),
            limit: String(limit),
        });
        if (search) params.set("search", search);
        if (status) params.set("status", status);

        const res = await fetch(`/api/cto/predictions?${params}`, {
            credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch predictions");
        return res.json();
    },

    /**
     * Get detailed data for a specific user
     */
    async getUserDetail(userId: string): Promise<PredictionEntry> {
        const res = await fetch(`/api/cto/predictions/${userId}`, {
            credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch user data");
        return res.json();
    },
};
