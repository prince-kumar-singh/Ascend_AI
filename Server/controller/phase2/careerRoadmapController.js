import CareerRoadmap from '../../model/phase2/careerRoadmapModel.js';
import Roadmap from '../../model/phase2/roadmapModel.js';
import { runProfilerAgent, runArchitectAgent } from '../../services/agenticService.js';
import { getQuizzesForRole } from '../../data/quizTemplates.js';
import { getTemplateByRole } from '../../data/roadmapTemplates.js';
import { ApiError } from '../../helper/ApiError.js';
import { ApiResponse } from '../../helper/ApiResponse.js';

// Helper: Map career_domain from 10-day roadmap to role
const domainToRole = {
  'software developer': 'Software Developer',
  'software development': 'Software Developer',
  'data scientist': 'Data Scientist',
  'data science': 'Data Scientist',
  'project manager': 'Project Manager',
  'project management': 'Project Manager'
};

// Helper: Map career path to role name (legacy)
const careerPathToRole = {
  'software-developer': 'Software Developer',
  'data-scientist': 'Data Scientist', 
  'project-manager': 'Project Manager'
};

/**
 * 🚀 Career Roadmap Controller (Phase 3)
 * Handles 6-month AI-powered career roadmaps
 */

// ============================================
// 🎯 GENERATE NEW ROADMAP
// ============================================
export const generateAgenticRoadmap = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { careerPath } = req.body || {};

    // Try to inherit career from completed 10-day roadmap (optional)
    const completedRoadmap = await Roadmap.findOne({ 
      userId, 
      status: 'completed' 
    }).sort({ updatedAt: -1 });

    // Use provided careerPath, or auto-inherit from completed roadmap, or default
    let role;
    if (careerPath) {
      role = careerPath;
    } else if (completedRoadmap) {
      const careerDomain = completedRoadmap.career_domain?.toLowerCase() || '';
      role = domainToRole[careerDomain] || 'Software Developer';
    } else {
      role = 'Software Developer';
    }

    console.log(`🎓 Generating 6-month roadmap for role: ${role}`);

    // Check if user already has an active career roadmap
    const existingRoadmap = await CareerRoadmap.findOne({ 
      user: userId, 
      status: { $in: ['active', 'paused'] } 
    });

    if (existingRoadmap) {
      return res.status(200).json(
        new ApiResponse(200, existingRoadmap, "You already have an active career roadmap")
      );
    }

    console.log("🚀 Starting 6-month roadmap generation...");

    // Use template for the role
    const template = getTemplateByRole(role);
    const curriculum = template.curriculum;
    const rationale = completedRoadmap 
      ? `Based on your completed 10-day ${completedRoadmap.career_domain} roadmap`
      : `Based on your selected career path: ${role}`;

    console.log(`📚 Generated ${curriculum.length} phases for ${role}`);

    // Get phase quizzes for this role
    const quizzes = getQuizzesForRole(role);

    // Enhance curriculum with quizzes
    const enhancedCurriculum = curriculum.map((phase, index) => {
      const phaseKey = `phase${index + 1}`;
      const phaseQuiz = quizzes[phaseKey];
      
      return {
        ...phase,
        status: index === 0 ? 'in_progress' : 'locked',
        startedAt: index === 0 ? new Date() : null,
        progress: 0,
        quiz: phaseQuiz ? {
          title: phaseQuiz.title,
          description: phaseQuiz.description,
          timeLimit: phaseQuiz.timeLimit,
          passThreshold: phaseQuiz.passThreshold,
          questions: phaseQuiz.questions,
          attempts: [],
          passed: false,
          bestScore: 0
        } : null,
        capstoneProject: phase.capstoneProject ? {
          ...phase.capstoneProject,
          status: 'locked'
        } : null
      };
    });

    // Create the roadmap document
    const roadmap = new CareerRoadmap({
      user: userId,
      role: role,
      rationale: rationale,
      assessmentScores: null,
      timeframe: "6 months",
      curriculum: enhancedCurriculum,
      currentPhase: 1,
      overallProgress: 0,
      streak: {
        currentStreak: 1,
        longestStreak: 1,
        lastActivityDate: new Date()
      },
      status: 'active',
      startedAt: new Date()
    });

    await roadmap.save();
    console.log("✅ Career roadmap created successfully!");

    return res.status(201).json(
      new ApiResponse(201, roadmap, "Career roadmap generated successfully!")
    );

  } catch (error) {
    console.error("❌ Error generating roadmap:", error);
    next(error);
  }
};

// ============================================
// 📖 GET USER'S CAREER ROADMAP
// ============================================
export const getCareerRoadmap = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const roadmap = await CareerRoadmap.findOne({ 
      user: userId,
      status: { $in: ['active', 'paused'] }
    });

    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found. Generate one first!");
    }

    // Update last accessed
    roadmap.lastAccessedAt = new Date();
    await roadmap.save();

    return res.status(200).json(
      new ApiResponse(200, roadmap, "Career roadmap fetched successfully")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// ✅ COMPLETE A LEARNING STEP
// ============================================
export const completeStep = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { phaseIndex, stepIndex, timeSpentMinutes } = req.body;

    const roadmap = await CareerRoadmap.findOne({ user: userId, status: 'active' });
    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    // Validate indices
    if (phaseIndex < 0 || phaseIndex >= roadmap.curriculum.length) {
      throw new ApiError(400, "Invalid phase index");
    }

    const phase = roadmap.curriculum[phaseIndex];
    if (phase.status === 'locked') {
      throw new ApiError(400, "This phase is locked. Complete previous phases first.");
    }

    if (stepIndex < 0 || stepIndex >= phase.learningSteps.length) {
      throw new ApiError(400, "Invalid step index");
    }

    const step = phase.learningSteps[stepIndex];
    
    // Mark step as completed
    if (!step.completed) {
      step.completed = true;
      step.completedAt = new Date();
      roadmap.stats.stepsCompleted += 1;
      roadmap.stats.totalXpEarned += 50; // 50 XP per step
    }

    // Update time spent
    if (timeSpentMinutes) {
      step.timeSpentMinutes = (step.timeSpentMinutes || 0) + timeSpentMinutes;
      roadmap.totalTimeSpentMinutes += timeSpentMinutes;
    }

    // Update streak
    roadmap.updateStreak();

    // Calculate phase progress
    const completedSteps = phase.learningSteps.filter(s => s.completed).length;
    phase.progress = Math.round((completedSteps / phase.learningSteps.length) * 100);

    // Check if all steps completed to unlock quiz
    if (completedSteps === phase.learningSteps.length && phase.quiz) {
      phase.quiz.unlockedAt = new Date();
      console.log(`🎯 Phase ${phaseIndex + 1} quiz unlocked!`);
    }

    // Update overall progress
    roadmap.overallProgress = roadmap.calculateProgress();

    await roadmap.save();

    return res.status(200).json(
      new ApiResponse(200, {
        step,
        phaseProgress: phase.progress,
        overallProgress: roadmap.overallProgress,
        quizUnlocked: completedSteps === phase.learningSteps.length
      }, "Step completed successfully!")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// 📚 COMPLETE A RESOURCE
// ============================================
export const completeResource = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { phaseIndex, stepIndex, resourceIndex, notes } = req.body;

    const roadmap = await CareerRoadmap.findOne({ user: userId, status: 'active' });
    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    const phase = roadmap.curriculum[phaseIndex];
    if (!phase || phase.status === 'locked') {
      throw new ApiError(400, "Invalid or locked phase");
    }

    const step = phase.learningSteps[stepIndex];
    if (!step) {
      throw new ApiError(400, "Invalid step index");
    }

    const resource = step.resources[resourceIndex];
    if (!resource) {
      throw new ApiError(400, "Invalid resource index");
    }

    // Mark resource as completed
    if (!resource.completed) {
      resource.completed = true;
      resource.completedAt = new Date();
      roadmap.stats.resourcesCompleted += 1;
      roadmap.stats.totalXpEarned += 20; // 20 XP per resource
    }

    // Add notes if provided
    if (notes) {
      resource.notes = notes;
    }

    // Update streak
    roadmap.updateStreak();

    await roadmap.save();

    return res.status(200).json(
      new ApiResponse(200, {
        resource,
        totalResourcesCompleted: roadmap.stats.resourcesCompleted
      }, "Resource completed!")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// 📝 SUBMIT QUIZ
// ============================================
export const submitQuiz = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { phaseIndex, answers, timeTakenSeconds } = req.body;

    const roadmap = await CareerRoadmap.findOne({ user: userId, status: 'active' });
    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    const phase = roadmap.curriculum[phaseIndex];
    if (!phase || !phase.quiz) {
      throw new ApiError(400, "Invalid phase or no quiz available");
    }

    if (!phase.quiz.unlockedAt) {
      throw new ApiError(400, "Quiz is not unlocked. Complete all learning steps first.");
    }

    // Grade the quiz
    const questions = phase.quiz.questions;
    let correctCount = 0;
    const gradedAnswers = answers.map((selectedAnswer, idx) => {
      const isCorrect = selectedAnswer === questions[idx].correctAnswer;
      if (isCorrect) correctCount++;
      return {
        questionIndex: idx,
        selectedAnswer,
        correct: isCorrect
      };
    });

    const score = Math.round((correctCount / questions.length) * 100);
    const passed = score >= phase.quiz.passThreshold;

    // Create attempt record
    const attempt = {
      attemptNumber: phase.quiz.attempts.length + 1,
      score,
      passed,
      answers: gradedAnswers,
      timeTakenSeconds,
      attemptedAt: new Date()
    };

    phase.quiz.attempts.push(attempt);

    // Update best score
    if (score > phase.quiz.bestScore) {
      phase.quiz.bestScore = score;
    }

    // Handle passing
    if (passed && !phase.quiz.passed) {
      phase.quiz.passed = true;
      phase.quiz.passedAt = new Date();
      roadmap.stats.quizzesPassed += 1;
      roadmap.stats.totalXpEarned += 200; // 200 XP for passing quiz

      // Unlock capstone project
      if (phase.capstoneProject && phase.capstoneProject.status === 'locked') {
        phase.capstoneProject.status = 'unlocked';
        phase.capstoneProject.unlockedAt = new Date();
        console.log(`🎨 Phase ${phaseIndex + 1} capstone project unlocked!`);
      }
    }

    // Update streak
    roadmap.updateStreak();

    // Recalculate progress
    roadmap.overallProgress = roadmap.calculateProgress();

    await roadmap.save();

    return res.status(200).json(
      new ApiResponse(200, {
        attempt,
        passed,
        correctCount,
        totalQuestions: questions.length,
        bestScore: phase.quiz.bestScore,
        capstoneUnlocked: passed && phase.capstoneProject?.status === 'unlocked'
      }, passed ? "🎉 Congratulations! Quiz passed!" : "Quiz submitted. Keep practicing!")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// 🎨 SUBMIT CAPSTONE PROJECT
// ============================================
export const submitCapstone = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { phaseIndex, repositoryUrl, liveUrl, notes } = req.body;

    const roadmap = await CareerRoadmap.findOne({ user: userId, status: 'active' });
    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    const phase = roadmap.curriculum[phaseIndex];
    if (!phase || !phase.capstoneProject) {
      throw new ApiError(400, "Invalid phase or no capstone project");
    }

    if (phase.capstoneProject.status === 'locked') {
      throw new ApiError(400, "Capstone project is locked. Pass the quiz first.");
    }

    // Update capstone submission
    phase.capstoneProject.status = 'submitted';
    phase.capstoneProject.submission = {
      repositoryUrl,
      liveUrl,
      notes,
      submittedAt: new Date()
    };

    await roadmap.save();

    return res.status(200).json(
      new ApiResponse(200, phase.capstoneProject, "Capstone project submitted for review!")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// ✅ COMPLETE CAPSTONE & UNLOCK NEXT PHASE
// ============================================
export const completeCapstone = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { phaseIndex, rating, comments } = req.body;

    const roadmap = await CareerRoadmap.findOne({ user: userId, status: 'active' });
    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    const phase = roadmap.curriculum[phaseIndex];
    if (!phase || !phase.capstoneProject) {
      throw new ApiError(400, "Invalid phase or no capstone project");
    }

    // Mark capstone as completed
    phase.capstoneProject.status = 'completed';
    phase.capstoneProject.completedAt = new Date();
    phase.capstoneProject.feedback = {
      rating: rating || 5,
      comments: comments || "Great work!",
      reviewedAt: new Date()
    };

    // Mark phase as completed
    phase.status = 'completed';
    phase.completedAt = new Date();
    phase.progress = 100;

    // Award XP
    roadmap.stats.capstoneProjectsCompleted += 1;
    roadmap.stats.totalXpEarned += 500; // 500 XP for capstone

    // Unlock next phase if exists
    const nextPhaseIndex = phaseIndex + 1;
    if (nextPhaseIndex < roadmap.curriculum.length) {
      roadmap.curriculum[nextPhaseIndex].status = 'in_progress';
      roadmap.curriculum[nextPhaseIndex].startedAt = new Date();
      roadmap.currentPhase = nextPhaseIndex + 1;
      console.log(`🔓 Phase ${nextPhaseIndex + 1} unlocked!`);
    } else {
      // All phases completed!
      roadmap.status = 'completed';
      roadmap.completedAt = new Date();
      roadmap.stats.totalXpEarned += 1000; // Bonus XP for completing roadmap
      console.log("🎓 Career roadmap completed!");
    }

    // Update streak and progress
    roadmap.updateStreak();
    roadmap.overallProgress = roadmap.calculateProgress();

    await roadmap.save();

    return res.status(200).json(
      new ApiResponse(200, {
        phase,
        nextPhaseUnlocked: nextPhaseIndex < roadmap.curriculum.length,
        roadmapCompleted: roadmap.status === 'completed',
        overallProgress: roadmap.overallProgress
      }, nextPhaseIndex < roadmap.curriculum.length 
        ? `🎉 Phase ${phaseIndex + 1} completed! Phase ${nextPhaseIndex + 1} unlocked!`
        : "🎓 Congratulations! You've completed your career roadmap!")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// 📊 GET PROGRESS STATS
// ============================================
export const getProgressStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const roadmap = await CareerRoadmap.findOne({ 
      user: userId,
      status: { $in: ['active', 'paused', 'completed'] }
    });

    if (!roadmap) {
      throw new ApiError(404, "No career roadmap found");
    }

    const stats = {
      role: roadmap.role,
      timeframe: roadmap.timeframe,
      currentPhase: roadmap.currentPhase,
      overallProgress: roadmap.overallProgress,
      daysActive: roadmap.daysActive,
      streak: roadmap.streak,
      stats: roadmap.stats,
      totalTimeSpentHours: Math.round(roadmap.totalTimeSpentMinutes / 60 * 10) / 10,
      status: roadmap.status,
      phaseProgress: roadmap.curriculum.map((phase, idx) => ({
        phase: idx + 1,
        title: phase.title,
        status: phase.status,
        progress: phase.progress,
        quizPassed: phase.quiz?.passed || false,
        capstoneCompleted: phase.capstoneProject?.status === 'completed'
      }))
    };

    return res.status(200).json(
      new ApiResponse(200, stats, "Progress stats fetched")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// 🔄 RESET ROADMAP (Start Over)
// ============================================
export const resetRoadmap = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const result = await CareerRoadmap.findOneAndUpdate(
      { user: userId, status: 'active' },
      { status: 'abandoned' }
    );

    if (!result) {
      throw new ApiError(404, "No active career roadmap to reset");
    }

    return res.status(200).json(
      new ApiResponse(200, null, "Career roadmap reset. You can generate a new one.")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// 📋 GET ALL USER ROADMAPS (History)
// ============================================
export const getAllRoadmaps = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const roadmaps = await CareerRoadmap.find({ user: userId })
      .select('role status overallProgress startedAt completedAt createdAt')
      .sort({ createdAt: -1 });

    return res.status(200).json(
      new ApiResponse(200, roadmaps, "Roadmap history fetched")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// 🔥 UPDATE STREAK
// ============================================
export const updateStreak = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const roadmap = await CareerRoadmap.findOne({ 
      user: userId, 
      status: 'active' 
    });

    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    // Update streak using model method
    roadmap.updateStreak();
    await roadmap.save();

    return res.status(200).json(
      new ApiResponse(200, roadmap.streak, "Streak updated")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// 🎬 VIDEO PROGRESS TRACKING
// ============================================

// Helper: Extract YouTube video ID from URL
const extractYouTubeVideoId = (url) => {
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
};

/**
 * Update video watch progress
 * POST /api/career-roadmap/video/progress
 */
export const updateVideoProgress = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { 
      phaseIndex, 
      stepIndex, 
      resourceIndex, 
      watchedSeconds, 
      totalDuration,
      watchedSegment // Optional: { start, end } to track watched portions
    } = req.body;

    const roadmap = await CareerRoadmap.findOne({ 
      user: userId, 
      status: 'active' 
    });

    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    // Validate indices
    const phase = roadmap.curriculum[phaseIndex];
    if (!phase) {
      throw new ApiError(400, "Invalid phase index");
    }

    const step = phase.learningSteps[stepIndex];
    if (!step) {
      throw new ApiError(400, "Invalid step index");
    }

    const resource = step.resources[resourceIndex];
    if (!resource) {
      throw new ApiError(400, "Invalid resource index");
    }

    if (resource.type !== 'youtube') {
      throw new ApiError(400, "Resource is not a video");
    }

    // Initialize video progress if not exists
    if (!resource.videoProgress) {
      resource.videoProgress = {
        watchedSeconds: 0,
        totalDuration: totalDuration || 0,
        percentWatched: 0,
        watchedSegments: [],
        lastWatchedAt: new Date(),
        bookmarks: []
      };
    }

    // Extract and store videoId if not set
    if (!resource.videoId) {
      resource.videoId = extractYouTubeVideoId(resource.url);
    }

    // Update progress
    resource.videoProgress.watchedSeconds = watchedSeconds;
    resource.videoProgress.lastWatchedAt = new Date();
    
    if (totalDuration > 0) {
      resource.videoProgress.totalDuration = totalDuration;
      resource.videoProgress.percentWatched = Math.min(100, Math.round((watchedSeconds / totalDuration) * 100));
    }

    // Track watched segments if provided
    if (watchedSegment && watchedSegment.start !== undefined && watchedSegment.end !== undefined) {
      // Merge overlapping segments
      const segments = resource.videoProgress.watchedSegments || [];
      segments.push(watchedSegment);
      resource.videoProgress.watchedSegments = mergeWatchedSegments(segments);
    }

    // Auto-complete if watched >90%
    if (resource.videoProgress.percentWatched >= 90 && !resource.completed) {
      resource.completed = true;
      resource.completedAt = new Date();
      roadmap.stats.resourcesCompleted = (roadmap.stats.resourcesCompleted || 0) + 1;
    }

    // Update streak
    roadmap.updateStreak();
    roadmap.lastAccessedAt = new Date();
    
    await roadmap.save();

    return res.status(200).json(
      new ApiResponse(200, {
        videoProgress: resource.videoProgress,
        completed: resource.completed
      }, "Video progress updated")
    );

  } catch (error) {
    next(error);
  }
};

// Helper: Merge overlapping watched segments
const mergeWatchedSegments = (segments) => {
  if (!segments.length) return [];
  
  // Sort by start time
  const sorted = segments.sort((a, b) => a.start - b.start);
  const merged = [sorted[0]];
  
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    const current = sorted[i];
    
    // If segments overlap or are adjacent, merge them
    if (current.start <= last.end + 1) {
      last.end = Math.max(last.end, current.end);
    } else {
      merged.push(current);
    }
  }
  
  return merged;
};

/**
 * Add a video bookmark (timestamped note)
 * POST /api/career-roadmap/video/bookmark
 */
export const addVideoBookmark = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { phaseIndex, stepIndex, resourceIndex, timestamp, note } = req.body;

    if (!note || timestamp === undefined) {
      throw new ApiError(400, "Timestamp and note are required");
    }

    const roadmap = await CareerRoadmap.findOne({ 
      user: userId, 
      status: 'active' 
    });

    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    const resource = roadmap.curriculum[phaseIndex]?.learningSteps[stepIndex]?.resources[resourceIndex];
    if (!resource || resource.type !== 'youtube') {
      throw new ApiError(400, "Invalid video resource");
    }

    // Initialize video progress if not exists
    if (!resource.videoProgress) {
      resource.videoProgress = {
        watchedSeconds: 0,
        totalDuration: 0,
        percentWatched: 0,
        watchedSegments: [],
        lastWatchedAt: new Date(),
        bookmarks: []
      };
    }

    // Add bookmark
    resource.videoProgress.bookmarks.push({
      timestamp,
      note,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Sort bookmarks by timestamp
    resource.videoProgress.bookmarks.sort((a, b) => a.timestamp - b.timestamp);

    await roadmap.save();

    return res.status(201).json(
      new ApiResponse(201, {
        bookmarks: resource.videoProgress.bookmarks
      }, "Bookmark added")
    );

  } catch (error) {
    next(error);
  }
};

/**
 * Update a video bookmark
 * PUT /api/career-roadmap/video/bookmark/:bookmarkId
 */
export const updateVideoBookmark = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { bookmarkId } = req.params;
    const { phaseIndex, stepIndex, resourceIndex, note, timestamp } = req.body;

    const roadmap = await CareerRoadmap.findOne({ 
      user: userId, 
      status: 'active' 
    });

    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    const resource = roadmap.curriculum[phaseIndex]?.learningSteps[stepIndex]?.resources[resourceIndex];
    if (!resource?.videoProgress?.bookmarks) {
      throw new ApiError(404, "No bookmarks found");
    }

    const bookmark = resource.videoProgress.bookmarks.id(bookmarkId);
    if (!bookmark) {
      throw new ApiError(404, "Bookmark not found");
    }

    if (note) bookmark.note = note;
    if (timestamp !== undefined) bookmark.timestamp = timestamp;
    bookmark.updatedAt = new Date();

    // Re-sort bookmarks
    resource.videoProgress.bookmarks.sort((a, b) => a.timestamp - b.timestamp);

    await roadmap.save();

    return res.status(200).json(
      new ApiResponse(200, {
        bookmark,
        bookmarks: resource.videoProgress.bookmarks
      }, "Bookmark updated")
    );

  } catch (error) {
    next(error);
  }
};

/**
 * Delete a video bookmark
 * DELETE /api/career-roadmap/video/bookmark/:bookmarkId
 */
export const deleteVideoBookmark = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { bookmarkId } = req.params;
    const { phaseIndex, stepIndex, resourceIndex } = req.body;

    const roadmap = await CareerRoadmap.findOne({ 
      user: userId, 
      status: 'active' 
    });

    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    const resource = roadmap.curriculum[phaseIndex]?.learningSteps[stepIndex]?.resources[resourceIndex];
    if (!resource?.videoProgress?.bookmarks) {
      throw new ApiError(404, "No bookmarks found");
    }

    resource.videoProgress.bookmarks = resource.videoProgress.bookmarks.filter(
      b => b._id.toString() !== bookmarkId
    );

    await roadmap.save();

    return res.status(200).json(
      new ApiResponse(200, {
        bookmarks: resource.videoProgress.bookmarks
      }, "Bookmark deleted")
    );

  } catch (error) {
    next(error);
  }
};

/**
 * Get video progress for a specific resource
 * GET /api/career-roadmap/video/progress
 */
export const getVideoProgress = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { phaseIndex, stepIndex, resourceIndex } = req.query;

    const roadmap = await CareerRoadmap.findOne({ 
      user: userId, 
      status: 'active' 
    });

    if (!roadmap) {
      throw new ApiError(404, "No active career roadmap found");
    }

    const resource = roadmap.curriculum[phaseIndex]?.learningSteps[stepIndex]?.resources[resourceIndex];
    if (!resource) {
      throw new ApiError(404, "Resource not found");
    }

    return res.status(200).json(
      new ApiResponse(200, {
        videoId: resource.videoId || extractYouTubeVideoId(resource.url),
        videoProgress: resource.videoProgress || {
          watchedSeconds: 0,
          totalDuration: 0,
          percentWatched: 0,
          watchedSegments: [],
          bookmarks: []
        },
        completed: resource.completed || false
      }, "Video progress retrieved")
    );

  } catch (error) {
    next(error);
  }
};

// ============================================
// 🔓 CHECK ELIGIBILITY FOR 6-MONTH ROADMAP
// ============================================
export const checkEligibility = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Check for completed 10-day roadmap (optional, no longer blocks access)
    const completedRoadmap = await Roadmap.findOne({ 
      userId, 
      status: 'completed' 
    }).sort({ updatedAt: -1 });

    // Always eligible - no gating
    return res.status(200).json(
      new ApiResponse(200, {
        eligible: true,
        reason: null,
        careerDomain: completedRoadmap?.career_domain || null
      }, "Eligible for 6-month career roadmap")
    );

  } catch (error) {
    next(error);
  }
};

export default {
  generateAgenticRoadmap,
  getCareerRoadmap,
  completeStep,
  completeResource,
  submitQuiz,
  submitCapstone,
  completeCapstone,
  getProgressStats,
  resetRoadmap,
  getAllRoadmaps,
  updateStreak,
  checkEligibility,
  // Video progress
  updateVideoProgress,
  addVideoBookmark,
  updateVideoBookmark,
  deleteVideoBookmark,
  getVideoProgress
};
