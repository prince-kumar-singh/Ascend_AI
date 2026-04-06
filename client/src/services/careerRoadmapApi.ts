// API service for 6-month Career Roadmap (Phase 3)

const API_BASE = '/api/career-roadmap';

// ============== Type Definitions ==============

export interface Resource {
    _id?: string;
    title: string;
    type: 'video' | 'article' | 'docs' | 'interactive' | 'tool' | 'youtube' | 'course' | 'practice' | 'github' | 'book';
    url: string;
    duration: string;
    completed: boolean;
    completedAt?: Date;
    notes?: string;
    // YouTube-specific fields
    videoId?: string;
    videoProgress?: {
        watchedSeconds: number;
        totalDuration: number;
        percentWatched: number;
        watchedSegments: { start: number; end: number }[];
        lastWatchedAt?: Date;
        bookmarks: {
            _id: string;
            timestamp: number;
            note: string;
            createdAt: Date;
            updatedAt: Date;
        }[];
    };
}

export interface LearningStep {
    _id: string;
    title: string;
    description: string;
    weekNumber: number;
    dayNumber: number;
    estimatedHours: number;
    skillType: 'technical' | 'soft' | 'domain';
    resources: Resource[];
    completed: boolean;
    completedAt?: Date;
    notes?: string;
}

export interface QuizQuestion {
    _id: string;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
    difficulty: 'easy' | 'medium' | 'hard';
    userAnswer?: number;
}

export interface Quiz {
    _id: string;
    title: string;
    questions: QuizQuestion[];
    passingScore: number;
    attempts: number;
    bestScore: number;
    passed: boolean;
    lastAttemptAt?: Date;
}

export interface CapstoneProject {
    _id: string;
    title: string;
    description: string;
    requirements: string[];
    deliverables?: string[];
    submissionUrl?: string;
    feedbackNotes?: string;
    status: 'locked' | 'unlocked' | 'in_progress' | 'submitted' | 'completed';
    submittedAt?: Date;
    approvedAt?: Date;
}

export interface Phase {
    _id: string;
    phaseNumber: 1 | 2 | 3;
    title: string;
    description: string;
    durationWeeks: number;
    learningSteps: LearningStep[];
    quiz: Quiz;
    capstone: CapstoneProject;
    unlocked: boolean;
    progress: number;
    completedAt?: Date;
}

export interface StreakData {
    currentStreak: number;
    longestStreak: number;
    lastActiveDate?: Date;
    totalActiveDays: number;
}

export interface CareerRoadmap {
    _id: string;
    userId: string;
    role: string;
    careerPath?: string; // deprecated, use role
    rationale?: string;
    personalizedTitle?: string;
    phases: Phase[];
    curriculum?: any[]; // backend uses curriculum
    currentPhase: 1 | 2 | 3;
    overallProgress: number;
    totalXP: number;
    streak: StreakData;
    status: 'active' | 'completed' | 'paused';
    startedAt: Date;
    estimatedCompletionDate?: Date;
    completedAt?: Date;
    aiInsights?: {
        strengths: string[];
        areasToImprove: string[];
        recommendations: string[];
    };
}

export interface RoadmapStats {
    daysActive: number;
    currentStreak: number;
    longestStreak: number;
    totalXP: number;
    stepsCompleted: number;
    totalSteps: number;
    quizzesPassed: number;
    totalQuizzes: number;
    capstonesCompleted: number;
    averageQuizScore: number;
    estimatedDaysRemaining: number;
}

export interface GenerateRoadmapRequest {
    careerPath: 'software-developer' | 'data-scientist' | 'project-manager';
    priorExperience?: string;
    learningPreferences?: string[];
    weeklyHoursAvailable?: number;
}

export interface StepCompleteRequest {
    phaseIndex: number;  // 0-based
    stepIndex: number;   // 0-based
    timeSpentMinutes?: number;
}

export interface ResourceCompleteRequest {
    phaseIndex: number;  // 0-based
    stepIndex: number;   // 0-based
    resourceIndex: number;
    notes?: string;
}

export interface QuizSubmitRequest {
    phaseIndex: number;  // 0-based
    answers: number[];
    timeTakenSeconds?: number;
}

export interface QuizSubmitResponse {
    attempt: {
        attemptNumber: number;
        score: number;
        passed: boolean;
        answers: {
            questionIndex: number;
            selectedAnswer: number;
            correct: boolean;
        }[];
        timeTakenSeconds?: number;
        attemptedAt: string;
    };
    passed: boolean;
    correctCount: number;
    totalQuestions: number;
    bestScore: number;
    capstoneUnlocked?: boolean;
}

export interface CapstoneSubmitRequest {
    phaseIndex: number;  // 0-based
    repositoryUrl: string;
    liveUrl?: string;
    notes?: string;
}

export interface EligibilityResponse {
    eligible: boolean;
    reason: string | null;
    careerDomain: string | null;
}

// ============== API Functions ==============

/**
 * Check eligibility for 6-month career roadmap (requires completed 10-day roadmap)
 */
export async function checkCareerRoadmapEligibility(): Promise<EligibilityResponse> {
    const response = await fetch(`${API_BASE}/eligibility`, {
        credentials: 'include'
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to check eligibility');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Generate a new AI-powered 6-month career roadmap
 */
export async function generateCareerRoadmap(data?: GenerateRoadmapRequest): Promise<CareerRoadmap> {
    const response = await fetch(`${API_BASE}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data || {})
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to generate roadmap');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Get the user's active career roadmap
 */
export async function getCareerRoadmap(): Promise<CareerRoadmap | null> {
    const response = await fetch(API_BASE, {
        credentials: 'include'
    });

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch roadmap');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Get a specific phase details
 */
export async function getPhase(phaseNumber: number): Promise<Phase> {
    const response = await fetch(`${API_BASE}/phase/${phaseNumber}`, {
        credentials: 'include'
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch phase');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Mark a learning step as complete
 */
export async function completeStep(data: StepCompleteRequest): Promise<{ xpEarned: number; step: LearningStep }> {
    const response = await fetch(`${API_BASE}/step/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to complete step');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Mark a resource as complete
 */
export async function completeResource(data: ResourceCompleteRequest): Promise<{ xpEarned: number }> {
    const response = await fetch(`${API_BASE}/resource/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to complete resource');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Submit quiz answers
 */
export async function submitQuiz(data: QuizSubmitRequest): Promise<QuizSubmitResponse> {
    const response = await fetch(`${API_BASE}/quiz/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit quiz');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Submit capstone project for review
 */
export async function submitCapstone(data: CapstoneSubmitRequest): Promise<{ capstone: CapstoneProject }> {
    const response = await fetch(`${API_BASE}/capstone/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit capstone');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Complete capstone and unlock next phase
 */
export async function completeCapstone(phaseIndex: number, comments?: string): Promise<{ nextPhaseUnlocked: boolean; xpEarned: number }> {
    const response = await fetch(`${API_BASE}/capstone/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phaseIndex, comments })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to complete capstone');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Get roadmap statistics
 */
export async function getRoadmapStats(): Promise<RoadmapStats> {
    const response = await fetch(`${API_BASE}/stats`, {
        credentials: 'include'
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch stats');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Reset/abandon current career roadmap to switch to a different one
 */
export async function resetCareerRoadmap(): Promise<void> {
    const response = await fetch(`${API_BASE}/reset`, {
        method: 'POST',
        credentials: 'include'
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to reset roadmap');
    }
}

/**
 * Update streak (called when user visits)
 */
export async function updateStreak(): Promise<StreakData> {
    const response = await fetch(`${API_BASE}/streak`, {
        method: 'POST',
        credentials: 'include'
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update streak');
    }

    const result = await response.json();
    return result.data;
}

// ============== Utility Functions ==============

/**
 * Calculate phase progress percentage
 */
export function calculatePhaseProgress(phase: Phase): number {
    const totalSteps = phase.learningSteps.length;
    const completedSteps = phase.learningSteps.filter(s => s.completed).length;
    const quizWeight = phase.quiz.passed ? 1 : 0;
    const capstoneWeight = phase.capstone.status === 'completed' ? 1 : 0;
    
    // Steps = 60%, Quiz = 20%, Capstone = 20%
    const stepProgress = (completedSteps / totalSteps) * 60;
    const quizProgress = quizWeight * 20;
    const capstoneProgress = capstoneWeight * 20;
    
    return Math.round(stepProgress + quizProgress + capstoneProgress);
}

/**
 * Get current week number based on start date
 */
export function getCurrentWeek(startedAt: Date): number {
    const now = new Date();
    const start = new Date(startedAt);
    const diffTime = Math.abs(now.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.ceil(diffDays / 7);
}

/**
 * Format hours to readable string
 */
export function formatHours(hours: number): string {
    if (hours < 1) return `${Math.round(hours * 60)} min`;
    if (hours === 1) return '1 hour';
    return `${hours} hours`;
}

/**
 * Get phase color based on phase number
 */
export function getPhaseColor(phaseNumber: number): { bg: string; text: string; border: string } {
    const colors = {
        1: { bg: 'bg-emerald-500', text: 'text-emerald-600', border: 'border-emerald-500' },
        2: { bg: 'bg-blue-500', text: 'text-blue-600', border: 'border-blue-500' },
        3: { bg: 'bg-purple-500', text: 'text-purple-600', border: 'border-purple-500' }
    };
    return colors[phaseNumber as 1 | 2 | 3] || colors[1];
}

/**
 * Get resource type icon
 */
export function getResourceTypeIcon(type: Resource['type']): string {
    const icons: Record<Resource['type'], string> = {
        video: '🎬',
        youtube: '▶️',
        article: '📄',
        docs: '📚',
        interactive: '🎮',
        tool: '🔧',
        course: '🎓',
        practice: '💻',
        github: '🐙',
        book: '📖'
    };
    return icons[type] || '📎';
}

// ============== Video Progress Types ==============

export interface VideoBookmark {
    _id: string;
    timestamp: number; // Seconds into the video
    note: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface WatchedSegment {
    start: number;
    end: number;
}

export interface VideoProgress {
    watchedSeconds: number;
    totalDuration: number;
    percentWatched: number;
    watchedSegments: WatchedSegment[];
    lastWatchedAt?: Date;
    bookmarks: VideoBookmark[];
}

export interface VideoProgressRequest {
    phaseIndex: number;
    stepIndex: number;
    resourceIndex: number;
    watchedSeconds: number;
    totalDuration: number;
    watchedSegment?: WatchedSegment;
}

export interface VideoProgressResponse {
    videoId: string | null;
    videoProgress: VideoProgress;
    completed: boolean;
}

export interface BookmarkRequest {
    phaseIndex: number;
    stepIndex: number;
    resourceIndex: number;
    timestamp: number;
    note: string;
}

// ============== Video Progress API Functions ==============

/**
 * Update video watch progress
 */
export async function updateVideoProgress(data: VideoProgressRequest): Promise<{ videoProgress: VideoProgress; completed: boolean }> {
    const response = await fetch(`${API_BASE}/video/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update video progress');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Get video progress for a resource
 */
export async function getVideoProgress(phaseIndex: number, stepIndex: number, resourceIndex: number): Promise<VideoProgressResponse> {
    const params = new URLSearchParams({
        phaseIndex: phaseIndex.toString(),
        stepIndex: stepIndex.toString(),
        resourceIndex: resourceIndex.toString()
    });

    const response = await fetch(`${API_BASE}/video/progress?${params}`, {
        credentials: 'include'
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get video progress');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Add a timestamped bookmark to a video
 */
export async function addVideoBookmark(data: BookmarkRequest): Promise<{ bookmarks: VideoBookmark[] }> {
    const response = await fetch(`${API_BASE}/video/bookmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add bookmark');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Update a video bookmark
 */
export async function updateBookmark(
    bookmarkId: string, 
    data: { phaseIndex: number; stepIndex: number; resourceIndex: number; note?: string; timestamp?: number }
): Promise<{ bookmark: VideoBookmark; bookmarks: VideoBookmark[] }> {
    const response = await fetch(`${API_BASE}/video/bookmark/${bookmarkId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update bookmark');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Delete a video bookmark
 */
export async function deleteBookmark(
    bookmarkId: string,
    data: { phaseIndex: number; stepIndex: number; resourceIndex: number }
): Promise<{ bookmarks: VideoBookmark[] }> {
    const response = await fetch(`${API_BASE}/video/bookmark/${bookmarkId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete bookmark');
    }

    const result = await response.json();
    return result.data;
}

/**
 * Extract YouTube video ID from URL
 */
export function extractYouTubeVideoId(url: string): string | null {
    if (!url) return null;
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
        /^([a-zA-Z0-9_-]{11})$/
    ];
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) return match[1];
    }
    return null;
}

/**
 * Format seconds to timestamp string (mm:ss or hh:mm:ss)
 */
export function formatTimestamp(seconds: number): string {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hrs > 0) {
        return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Parse timestamp string to seconds
 */
export function parseTimestamp(timestamp: string): number {
    const parts = timestamp.split(':').map(Number);
    if (parts.length === 3) {
        return parts[0] * 3600 + parts[1] * 60 + parts[2];
    } else if (parts.length === 2) {
        return parts[0] * 60 + parts[1];
    }
    return 0;
}
