import express from 'express';
import {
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
} from '../../controller/phase2/careerRoadmapController.js';
import { verifyAuth } from '../../helper/token.js';

const router = express.Router();

/**
 * 🚀 Career Roadmap Routes (Phase 3 - 6 Month Roadmaps)
 * Base path: /api/career-roadmap
 */

// ============================================
// ROADMAP GENERATION & RETRIEVAL
// ============================================

/**
 * @route   POST /api/career-roadmap/generate
 * @desc    Generate a new AI-powered 6-month career roadmap
 * @access  Private
 * @body    { bigFive: {...}, riasec: {...} }
 */
router.post('/generate', verifyAuth, generateAgenticRoadmap);

/**
 * @route   GET /api/career-roadmap
 * @desc    Get user's active career roadmap
 * @access  Private
 */
router.get('/', verifyAuth, getCareerRoadmap);

/**
 * @route   GET /api/career-roadmap/eligibility
 * @desc    Check if user is eligible for 6-month roadmap (completed 10-day)
 * @access  Private
 */
router.get('/eligibility', verifyAuth, checkEligibility);

/**
 * @route   GET /api/career-roadmap/all
 * @desc    Get all user's roadmaps (history)
 * @access  Private
 */
router.get('/all', verifyAuth, getAllRoadmaps);

/**
 * @route   GET /api/career-roadmap/stats
 * @desc    Get progress statistics
 * @access  Private
 */
router.get('/stats', verifyAuth, getProgressStats);

// ============================================
// LEARNING PROGRESS
// ============================================

/**
 * @route   POST /api/career-roadmap/step/complete
 * @desc    Mark a learning step as completed
 * @access  Private
 * @body    { phaseIndex, stepIndex, timeSpentMinutes }
 */
router.post('/step/complete', verifyAuth, completeStep);

/**
 * @route   POST /api/career-roadmap/resource/complete
 * @desc    Mark a resource as completed
 * @access  Private
 * @body    { phaseIndex, stepIndex, resourceIndex, notes? }
 */
router.post('/resource/complete', verifyAuth, completeResource);

// ============================================
// QUIZZES
// ============================================

/**
 * @route   POST /api/career-roadmap/quiz/submit
 * @desc    Submit quiz answers for grading
 * @access  Private
 * @body    { phaseIndex, answers: [0, 1, 2, ...], timeTakenSeconds }
 */
router.post('/quiz/submit', verifyAuth, submitQuiz);

// ============================================
// CAPSTONE PROJECTS
// ============================================

/**
 * @route   POST /api/career-roadmap/capstone/submit
 * @desc    Submit capstone project for review
 * @access  Private
 * @body    { phaseIndex, repositoryUrl, liveUrl?, notes? }
 */
router.post('/capstone/submit', verifyAuth, submitCapstone);

/**
 * @route   POST /api/career-roadmap/capstone/complete
 * @desc    Mark capstone as completed and unlock next phase
 * @access  Private
 * @body    { phaseIndex, rating?, comments? }
 */
router.post('/capstone/complete', verifyAuth, completeCapstone);

// ============================================
// MANAGEMENT
// ============================================

/**
 * @route   POST /api/career-roadmap/reset
 * @desc    Reset/abandon current roadmap
 * @access  Private
 */
router.post('/reset', verifyAuth, resetRoadmap);

/**
 * @route   POST /api/career-roadmap/streak
 * @desc    Update user's streak on visit
 * @access  Private
 */
router.post('/streak', verifyAuth, updateStreak);

// ============================================
// VIDEO PROGRESS TRACKING
// ============================================

/**
 * @route   POST /api/career-roadmap/video/progress
 * @desc    Update video watch progress
 * @access  Private
 * @body    { phaseIndex, stepIndex, resourceIndex, watchedSeconds, totalDuration, watchedSegment? }
 */
router.post('/video/progress', verifyAuth, updateVideoProgress);

/**
 * @route   GET /api/career-roadmap/video/progress
 * @desc    Get video progress for a resource
 * @access  Private
 * @query   { phaseIndex, stepIndex, resourceIndex }
 */
router.get('/video/progress', verifyAuth, getVideoProgress);

/**
 * @route   POST /api/career-roadmap/video/bookmark
 * @desc    Add a timestamped bookmark to a video
 * @access  Private
 * @body    { phaseIndex, stepIndex, resourceIndex, timestamp, note }
 */
router.post('/video/bookmark', verifyAuth, addVideoBookmark);

/**
 * @route   PUT /api/career-roadmap/video/bookmark/:bookmarkId
 * @desc    Update a video bookmark
 * @access  Private
 * @body    { phaseIndex, stepIndex, resourceIndex, note?, timestamp? }
 */
router.put('/video/bookmark/:bookmarkId', verifyAuth, updateVideoBookmark);

/**
 * @route   DELETE /api/career-roadmap/video/bookmark/:bookmarkId
 * @desc    Delete a video bookmark
 * @access  Private
 * @body    { phaseIndex, stepIndex, resourceIndex }
 */
router.delete('/video/bookmark/:bookmarkId', verifyAuth, deleteVideoBookmark);

export default router;
