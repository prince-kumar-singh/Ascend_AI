import mongoose from "mongoose";

/**
 * 📚 6-Month Career Roadmap Model (Phase 3)
 * Separate from the 10-day beginner roadmap (Phase 2)
 * Features: AI-generated curriculum, quizzes, resources, capstone projects
 */

// Video Bookmark Schema - Timestamped notes for videos
const VideoBookmarkSchema = new mongoose.Schema({
  timestamp: { type: Number, required: true }, // Seconds into the video
  note: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { _id: true });

// Video Progress Schema - Track watch progress for video resources
const VideoProgressSchema = new mongoose.Schema({
  watchedSeconds: { type: Number, default: 0 }, // Current position in seconds
  totalDuration: { type: Number, default: 0 }, // Total video duration in seconds
  percentWatched: { type: Number, default: 0 }, // 0-100 percentage watched
  watchedSegments: [{ // Track which parts of the video were watched
    start: { type: Number },
    end: { type: Number }
  }],
  lastWatchedAt: { type: Date },
  bookmarks: [VideoBookmarkSchema] // Timestamped notes
}, { _id: false });

// Resource Schema - Individual learning resources
const ResourceSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['course', 'youtube', 'documentation', 'practice', 'article', 'github', 'book'],
    required: true 
  },
  title: { type: String, required: true },
  url: { type: String, required: true },
  platform: { type: String },
  duration: { type: String }, // e.g., "2h", "30m", "6 weeks"
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  notes: { type: String }, // User notes for this resource
  // YouTube-specific fields
  videoId: { type: String }, // YouTube video ID (extracted from URL)
  videoProgress: VideoProgressSchema // Progress tracking for video resources
}, { _id: true });

// Learning Step Schema - Individual learning modules within a phase
const LearningStepSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  difficulty: { 
    type: String, 
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  resources: [ResourceSchema],
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  timeSpentMinutes: { type: Number, default: 0 }
}, { _id: true });

// Quiz Attempt Schema - Track quiz history
const QuizAttemptSchema = new mongoose.Schema({
  attemptNumber: { type: Number, required: true },
  score: { type: Number, required: true }, // Percentage 0-100
  passed: { type: Boolean, required: true },
  answers: [{
    questionIndex: Number,
    selectedAnswer: Number,
    correct: Boolean
  }],
  timeTakenSeconds: { type: Number },
  attemptedAt: { type: Date, default: Date.now }
}, { _id: true });

// Phase Quiz Schema - Quiz for each phase
const PhaseQuizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  timeLimit: { type: Number, default: 900 }, // 15 minutes in seconds
  passThreshold: { type: Number, default: 80 }, // 80% to pass
  questions: [{
    question: { type: String, required: true },
    options: [{ type: String }],
    correctAnswer: { type: Number, required: true },
    explanation: { type: String },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'] }
  }],
  attempts: [QuizAttemptSchema],
  passed: { type: Boolean, default: false },
  bestScore: { type: Number, default: 0 },
  unlockedAt: { type: Date },
  passedAt: { type: Date }
}, { _id: true });

// Capstone Project Schema - Final project for each phase
const CapstoneProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  status: {
    type: String,
    enum: ['locked', 'unlocked', 'in_progress', 'submitted', 'completed'],
    default: 'locked'
  },
  submission: {
    repositoryUrl: { type: String },
    liveUrl: { type: String },
    notes: { type: String },
    submittedAt: { type: Date }
  },
  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    comments: { type: String },
    reviewedAt: { type: Date }
  },
  unlockedAt: { type: Date },
  completedAt: { type: Date }
}, { _id: true });

// Phase Schema - Major milestone (e.g., Month 1-2)
const PhaseSchema = new mongoose.Schema({
  order: { type: Number, required: true },
  title: { type: String, required: true }, // e.g., "Phase 1: Foundations"
  objective: { type: String }, // What the user will learn
  learningSteps: [LearningStepSchema],
  quiz: PhaseQuizSchema,
  capstoneProject: CapstoneProjectSchema,
  status: {
    type: String,
    enum: ['locked', 'in_progress', 'completed'],
    default: 'locked'
  },
  progress: { type: Number, default: 0 }, // 0-100 percentage
  startedAt: { type: Date },
  completedAt: { type: Date }
}, { _id: true });

// Main Career Roadmap Schema
const CareerRoadmapSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  
  // AI-determined career path
  role: { 
    type: String, 
    required: true,
    enum: ['Software Developer', 'Data Scientist', 'Project Manager']
  },
  rationale: { type: String }, // AI explanation for role choice
  
  // Input scores used for AI profiling
  assessmentScores: {
    bigFive: {
      Openness: { type: Number, default: 0 },
      Conscientiousness: { type: Number, default: 0 },
      Extraversion: { type: Number, default: 0 },
      Agreeableness: { type: Number, default: 0 },
      Neuroticism: { type: Number, default: 0 }
    },
    riasec: {
      R: { type: Number, default: 0 },
      I: { type: Number, default: 0 },
      A: { type: Number, default: 0 },
      S: { type: Number, default: 0 },
      E: { type: Number, default: 0 },
      C: { type: Number, default: 0 }
    }
  },
  
  // The full curriculum
  timeframe: { type: String, default: "6 months" },
  curriculum: [PhaseSchema],
  
  // Overall progress tracking
  currentPhase: { type: Number, default: 1 }, // 1, 2, or 3
  overallProgress: { type: Number, default: 0 }, // 0-100 percentage
  
  // Gamification & Engagement
  streak: {
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastActivityDate: { type: Date }
  },
  totalTimeSpentMinutes: { type: Number, default: 0 },
  
  // Statistics
  stats: {
    stepsCompleted: { type: Number, default: 0 },
    resourcesCompleted: { type: Number, default: 0 },
    quizzesPassed: { type: Number, default: 0 },
    capstoneProjectsCompleted: { type: Number, default: 0 },
    totalXpEarned: { type: Number, default: 0 }
  },
  
  // Lifecycle tracking
  status: {
    type: String,
    enum: ['active', 'paused', 'completed', 'abandoned'],
    default: 'active'
  },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  lastAccessedAt: { type: Date, default: Date.now }
  
}, { timestamps: true });

// Indexes for efficient queries
CareerRoadmapSchema.index({ user: 1 });
CareerRoadmapSchema.index({ user: 1, status: 1 });
CareerRoadmapSchema.index({ role: 1 });
CareerRoadmapSchema.index({ 'streak.lastActivityDate': 1 });

// Virtual for calculating days active
CareerRoadmapSchema.virtual('daysActive').get(function() {
  const now = new Date();
  const started = new Date(this.startedAt);
  return Math.floor((now - started) / (1000 * 60 * 60 * 24));
});

// Method to calculate overall progress
CareerRoadmapSchema.methods.calculateProgress = function() {
  if (!this.curriculum || this.curriculum.length === 0) return 0;
  
  let totalSteps = 0;
  let completedSteps = 0;
  
  this.curriculum.forEach(phase => {
    if (phase.learningSteps) {
      totalSteps += phase.learningSteps.length;
      completedSteps += phase.learningSteps.filter(s => s.completed).length;
    }
    // Add quiz as a step
    totalSteps += 1;
    if (phase.quiz?.passed) completedSteps += 1;
    
    // Add capstone as a step
    totalSteps += 1;
    if (phase.capstoneProject?.status === 'completed') completedSteps += 1;
  });
  
  return totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
};

// Method to update streak
CareerRoadmapSchema.methods.updateStreak = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const lastActivity = this.streak.lastActivityDate ? new Date(this.streak.lastActivityDate) : null;
  
  if (!lastActivity) {
    this.streak.currentStreak = 1;
    this.streak.longestStreak = 1;
  } else {
    lastActivity.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      // Same day, no change
    } else if (diffDays === 1) {
      // Consecutive day
      this.streak.currentStreak += 1;
      if (this.streak.currentStreak > this.streak.longestStreak) {
        this.streak.longestStreak = this.streak.currentStreak;
      }
    } else {
      // Streak broken
      this.streak.currentStreak = 1;
    }
  }
  
  this.streak.lastActivityDate = today;
};

// Ensure virtuals are included in JSON
CareerRoadmapSchema.set('toJSON', { virtuals: true });
CareerRoadmapSchema.set('toObject', { virtuals: true });

const CareerRoadmap = mongoose.model("CareerRoadmap", CareerRoadmapSchema);

export default CareerRoadmap;
