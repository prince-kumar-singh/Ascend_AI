import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Phase, LearningStep, Resource } from '../../services/careerRoadmapApi';
import { 
    getPhaseColor, 
    getResourceTypeIcon, 
    formatHours,
    completeStep,
    completeResource
} from '../../services/careerRoadmapApi';
import YouTubePlayer from './YouTubePlayer';
import { Code2, ArrowRight } from 'lucide-react';

interface VideoPlayerState {
    isOpen: boolean;
    videoUrl: string;
    resourceTitle: string;
    phaseIndex: number;
    stepIndex: number;
    resourceIndex: number;
}

interface CareerPhaseCardProps {
    phase: Phase;
    isCurrentPhase: boolean;
    onQuizStart: () => void;
    onCapstoneStart: () => void;
    onProgressUpdate: () => void;
    role?: string;
}

const CareerPhaseCard: React.FC<CareerPhaseCardProps> = ({
    phase,
    isCurrentPhase,
    onQuizStart,
    onCapstoneStart,
    onProgressUpdate,
    role
}) => {
    const navigate = useNavigate();
    const [expandedStep, setExpandedStep] = useState<string | null>(null);
    const [loadingStep, setLoadingStep] = useState<string | null>(null);
    const [loadingResource, setLoadingResource] = useState<string | null>(null);
    const [videoPlayer, setVideoPlayer] = useState<VideoPlayerState>({
        isOpen: false,
        videoUrl: '',
        resourceTitle: '',
        phaseIndex: 0,
        stepIndex: 0,
        resourceIndex: 0
    });
    
    const colors = getPhaseColor(phase.phaseNumber);
    const completedSteps = (phase.learningSteps || []).filter(s => s.completed).length;
    const totalSteps = (phase.learningSteps || []).length;
    
    // Check if quiz can be taken (all steps completed)
    const canTakeQuiz = completedSteps === totalSteps && !phase.quiz.passed;
    
    // Check if capstone can be started (quiz passed)
    const canStartCapstone = phase.quiz.passed && (phase.capstone.status === 'unlocked' || phase.capstone.status === 'locked');

    // Check if resource is a video type
    const isVideoResource = (resource: Resource): boolean => {
        return resource.type === 'video' || resource.type === 'youtube';
    };

    // Open video player for a resource
    const openVideoPlayer = (resource: Resource, stepIdx: number, resourceIdx: number) => {
        setVideoPlayer({
            isOpen: true,
            videoUrl: resource.url,
            resourceTitle: resource.title,
            phaseIndex: phase.phaseNumber - 1,
            stepIndex: stepIdx,
            resourceIndex: resourceIdx
        });
    };

    // Close video player
    const closeVideoPlayer = () => {
        setVideoPlayer(prev => ({ ...prev, isOpen: false }));
        onProgressUpdate(); // Refresh to show updated progress
    };

    const handleCompleteStep = async (step: LearningStep, stepIndex: number) => {
        if (step.completed || loadingStep) return;
        
        setLoadingStep(step._id);
        try {
            await completeStep({
                phaseIndex: phase.phaseNumber - 1,  // Convert to 0-based
                stepIndex: stepIndex
            });
            onProgressUpdate();
        } catch (error) {
            console.error('Failed to complete step:', error);
        } finally {
            setLoadingStep(null);
        }
    };

    const handleCompleteResource = async (stepIndex: number, resourceIndex: number) => {
        const resourceKey = `${stepIndex}-${resourceIndex}`;
        if (loadingResource) return;
        
        setLoadingResource(resourceKey);
        try {
            await completeResource({
                phaseIndex: phase.phaseNumber - 1,  // Convert to 0-based
                stepIndex,
                resourceIndex
            });
            onProgressUpdate();
        } catch (error) {
            console.error('Failed to complete resource:', error);
        } finally {
            setLoadingResource(null);
        }
    };

    return (
        <div className={`bg-white rounded-xl shadow-lg overflow-hidden border-l-4 ${colors.border} ${!phase.unlocked ? 'opacity-60' : ''}`}>
            {/* Phase Header */}
            <div className={`${colors.bg} text-white p-6`}>
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
                                Phase {phase.phaseNumber}
                            </span>
                            {isCurrentPhase && (
                                <span className="text-sm font-medium bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full">
                                    Current
                                </span>
                            )}
                            {!phase.unlocked && (
                                <span className="text-sm font-medium bg-gray-600 px-3 py-1 rounded-full">
                                    🔒 Locked
                                </span>
                            )}
                        </div>
                        <h3 className="text-2xl font-bold mb-1">{phase.title}</h3>
                        <p className="text-white/80">{phase.description}</p>
                    </div>
                    <div className="text-right">
                        <div className="text-3xl font-bold">{phase.progress}%</div>
                        <div className="text-sm text-white/80">{phase.durationWeeks} weeks</div>
                    </div>
                </div>
                
                {/* Progress Bar */}
                <div className="mt-4 bg-white/20 rounded-full h-3">
                    <div 
                        className="bg-white rounded-full h-3 transition-all duration-500"
                        style={{ width: `${phase.progress}%` }}
                    />
                </div>
            </div>

            {/* Phase Content */}
            {phase.unlocked && (
                <div className="p-6">
                    {/* Learning Steps */}
                    <div className="mb-6">
                        <h4 className={`text-lg font-semibold ${colors.text} mb-4 flex items-center gap-2`}>
                            <span>📚</span>
                            Learning Steps ({completedSteps}/{totalSteps})
                        </h4>
                        
                        <div className="space-y-3">
                            {(phase.learningSteps || []).map((step, idx) => (
                                <div key={step._id} className="border rounded-lg overflow-hidden">
                                    {/* Step Header */}
                                    <div 
                                        className={`flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors ${step.completed ? 'bg-green-50' : ''}`}
                                        onClick={() => setExpandedStep(expandedStep === step._id ? null : step._id)}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step.completed ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                                {step.completed ? '✓' : idx + 1}
                                            </div>
                                            <div>
                                                <h5 className="font-medium text-gray-900">{step.title}</h5>
                                                <div className="flex items-center gap-3 text-sm text-gray-500">
                                                    <span>Week {step.weekNumber}, Day {step.dayNumber}</span>
                                                    <span>•</span>
                                                    <span>{formatHours(step.estimatedHours)}</span>
                                                    <span className={`px-2 py-0.5 rounded text-xs ${
                                                        step.skillType === 'technical' ? 'bg-blue-100 text-blue-700' :
                                                        step.skillType === 'soft' ? 'bg-pink-100 text-pink-700' :
                                                        'bg-amber-100 text-amber-700'
                                                    }`}>
                                                        {step.skillType}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {!step.completed && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleCompleteStep(step, idx);
                                                    }}
                                                    disabled={loadingStep === step._id}
                                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                                        loadingStep === step._id 
                                                            ? 'bg-gray-200 text-gray-500' 
                                                            : `${colors.bg} text-white hover:opacity-90`
                                                    }`}
                                                >
                                                    {loadingStep === step._id ? 'Completing...' : 'Mark Complete'}
                                                </button>
                                            )}
                                            <svg 
                                                className={`w-5 h-5 text-gray-400 transition-transform ${expandedStep === step._id ? 'rotate-180' : ''}`}
                                                fill="none" 
                                                viewBox="0 0 24 24" 
                                                stroke="currentColor"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </div>
                                    </div>
                                    
                                    {/* Expanded Content */}
                                    {expandedStep === step._id && (
                                        <div className="border-t p-4 bg-gray-50">
                                            <p className="text-gray-600 mb-4">{step.description}</p>
                                            
                                            {/* Resources */}
                                            <div className="space-y-2">
                                                <h6 className="font-medium text-gray-700 mb-2">Resources:</h6>
                                                {step.resources.map((resource, rIdx) => (
                                                    <div 
                                                        key={rIdx}
                                                        className={`flex items-center justify-between p-3 rounded-lg border ${resource.completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}
                                                    >
                                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                                            <span className="text-xl">{getResourceTypeIcon(resource.type)}</span>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-2">
                                                                    {isVideoResource(resource) ? (
                                                                        <button
                                                                            onClick={() => openVideoPlayer(resource, idx, rIdx)}
                                                                            className="font-medium text-blue-600 hover:underline text-left truncate"
                                                                        >
                                                                            {resource.title}
                                                                        </button>
                                                                    ) : (
                                                                        <a 
                                                                            href={resource.url}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="font-medium text-blue-600 hover:underline truncate"
                                                                        >
                                                                            {resource.title}
                                                                        </a>
                                                                    )}
                                                                    {isVideoResource(resource) && (
                                                                        <span className="shrink-0 px-1.5 py-0.5 bg-red-100 text-red-600 text-xs rounded">
                                                                            ▶ Video
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                                    <span>{resource.duration}</span>
                                                                    {/* Video progress indicator */}
                                                                    {isVideoResource(resource) && resource.videoProgress?.percentWatched !== undefined && resource.videoProgress.percentWatched > 0 && (
                                                                        <span className="flex items-center gap-1">
                                                                            <span>•</span>
                                                                            <span className="text-emerald-600">{resource.videoProgress.percentWatched}% watched</span>
                                                                            {resource.videoProgress.bookmarks?.length > 0 && (
                                                                                <span className="text-yellow-600">
                                                                                    • 🔖 {resource.videoProgress.bookmarks.length}
                                                                                </span>
                                                                            )}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2 ml-2">
                                                            {isVideoResource(resource) && (
                                                                <button
                                                                    onClick={() => openVideoPlayer(resource, idx, rIdx)}
                                                                    className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors flex items-center gap-1"
                                                                >
                                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                                        <path d="M8 5v14l11-7z"/>
                                                                    </svg>
                                                                    Watch
                                                                </button>
                                                            )}
                                                            {!resource.completed ? (
                                                                <button
                                                                    onClick={() => handleCompleteResource(idx, rIdx)}
                                                                    disabled={loadingResource === `${idx}-${rIdx}`}
                                                                    className="text-sm px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 transition-colors"
                                                                >
                                                                    {loadingResource === `${idx}-${rIdx}` ? '...' : '✓ Done'}
                                                                </button>
                                                            ) : (
                                                                <span className="text-green-600 text-sm font-medium">✓ Completed</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quiz Section */}
                    <div className={`p-4 rounded-lg border-2 mb-4 ${phase.quiz.passed ? 'border-green-200 bg-green-50' : canTakeQuiz ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-gray-50'}`}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">{phase.quiz.passed ? '✅' : '📝'}</span>
                                <div>
                                    <h5 className="font-semibold text-gray-900">{phase.quiz.title}</h5>
                                    <p className="text-sm text-gray-600">
                                        {phase.quiz.passed 
                                            ? `Passed with ${phase.quiz.bestScore}%` 
                                            : `${phase.quiz.questions.length} questions • ${phase.quiz.passingScore}% to pass`}
                                        {phase.quiz.attempts > 0 && !phase.quiz.passed && ` • ${phase.quiz.attempts} attempt(s)`}
                                    </p>
                                </div>
                            </div>
                            {!phase.quiz.passed && (
                                <button
                                    onClick={onQuizStart}
                                    disabled={!canTakeQuiz}
                                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                        canTakeQuiz 
                                            ? 'bg-blue-600 text-white hover:bg-blue-700' 
                                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                    }`}
                                >
                                    {canTakeQuiz ? 'Start Quiz' : 'Complete all steps first'}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Capstone Section */}
                    <div className={`p-4 rounded-lg border-2 ${
                        phase.capstone.status === 'completed' ? 'border-purple-200 bg-purple-50' :
                        phase.capstone.status === 'submitted' ? 'border-yellow-200 bg-yellow-50' :
                        canStartCapstone ? 'border-purple-200 bg-purple-50' : 'border-gray-200 bg-gray-50'
                    }`}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">
                                    {phase.capstone.status === 'completed' ? '🏆' : 
                                     phase.capstone.status === 'submitted' ? '⏳' : '🎯'}
                                </span>
                                <div>
                                    <h5 className="font-semibold text-gray-900">{phase.capstone.title}</h5>
                                    <p className="text-sm text-gray-600">
                                        {phase.capstone.status === 'completed' && 'Completed!'}
                                        {phase.capstone.status === 'submitted' && 'Submitted - Under Review'}
                                        {phase.capstone.status === 'in_progress' && 'In Progress'}
                                        {phase.capstone.status === 'unlocked' && 'Ready to start'}
                                        {phase.capstone.status === 'locked' && 'Pass the quiz first'}
                                    </p>
                                </div>
                            </div>
                            {phase.capstone.status !== 'completed' && (
                                <button
                                    onClick={onCapstoneStart}
                                    disabled={phase.capstone.status === 'locked'}
                                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                        phase.capstone.status !== 'locked'
                                            ? 'bg-purple-600 text-white hover:bg-purple-700' 
                                            : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                    }`}
                                >
                                    {(phase.capstone.status === 'locked' || phase.capstone.status === 'unlocked') && 'Start Capstone'}
                                    {phase.capstone.status === 'in_progress' && 'Continue'}
                                    {phase.capstone.status === 'submitted' && 'View Submission'}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Code Challenges Section - only for technical roles */}
                    {!role?.toLowerCase().includes('project manager') && (
                    <div 
                        className="mt-4 p-4 rounded-xl border border-indigo-100 bg-linear-to-r from-indigo-50 to-white cursor-pointer hover:shadow-md hover:border-indigo-300 transition-all duration-300 group"
                        onClick={() => navigate('/code-challenges')}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-white rounded-lg shadow-sm border border-indigo-100 group-hover:scale-110 transition-transform">
                                    <Code2 size={24} className="text-indigo-600" />
                                </div>
                                <div>
                                    <h5 className="font-bold text-gray-900 group-hover:text-indigo-700 transition-colors">Code Challenges</h5>
                                    <p className="text-xs text-gray-600 font-medium">
                                        Practice algorithms & data structures
                                    </p>
                                </div>
                            </div>
                            <button
                                className="pl-4 pr-3 py-2 rounded-lg font-bold text-xs transition-colors bg-indigo-600 text-white hover:bg-indigo-700 shadow-md flex items-center gap-1.5"
                            >
                                Start Coding <ArrowRight size={14} />
                            </button>
                        </div>
                    </div>
                    )}
                </div>
            )}

            {/* Locked Phase Message */}
            {!phase.unlocked && (
                <div className="p-8 text-center text-gray-500">
                    <span className="text-4xl mb-3 block">🔒</span>
                    <p className="font-medium">Complete previous phase to unlock</p>
                    <p className="text-sm mt-1">Pass the quiz and complete the capstone project</p>
                </div>
            )}

            {/* YouTube Video Player Modal */}
            {videoPlayer.isOpen && (
                <YouTubePlayer
                    videoUrl={videoPlayer.videoUrl}
                    resourceTitle={videoPlayer.resourceTitle}
                    phaseIndex={videoPlayer.phaseIndex}
                    stepIndex={videoPlayer.stepIndex}
                    resourceIndex={videoPlayer.resourceIndex}
                    onClose={closeVideoPlayer}
                    onComplete={onProgressUpdate}
                />
            )}
        </div>
    );
};

export default CareerPhaseCard;
