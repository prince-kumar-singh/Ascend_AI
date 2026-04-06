import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type {
    CareerRoadmap,
    RoadmapStats,
    Phase,
    QuizSubmitResponse,
    EligibilityResponse
} from '../../services/careerRoadmapApi';
import {
    getCareerRoadmap,
    getRoadmapStats,
    generateCareerRoadmap,
    updateStreak,
    checkCareerRoadmapEligibility,
    resetCareerRoadmap
} from '../../services/careerRoadmapApi';
import CareerPhaseCard from '../../components/phase2/CareerPhaseCard';
import CareerQuizModal from '../../components/phase2/CareerQuizModal';
import CareerCapstoneModal from '../../components/phase2/CareerCapstoneModal';

// Helper to normalize backend data to frontend structure
const normalizeRoadmap = (data: any): CareerRoadmap | null => {
    if (!data) return null;
    
    // Handle curriculum -> phases transformation
    const phases = data.phases || (data.curriculum || []).map((phase: any, idx: number) => ({
        _id: phase._id || `phase-${idx + 1}`,
        phaseNumber: phase.order || idx + 1,
        title: phase.title || `Phase ${idx + 1}`,
        description: phase.objective || phase.description || '',
        durationWeeks: 8,
        learningSteps: (phase.learningSteps || []).map((step: any, sIdx: number) => ({
            _id: step._id || `step-${idx}-${sIdx}`,
            title: step.title || '',
            description: step.description || '',
            weekNumber: Math.ceil((sIdx + 1) / 2),
            dayNumber: (sIdx % 7) + 1,
            estimatedHours: 2,
            skillType: 'technical' as const,
            resources: (step.resources || []).map((r: any) => ({
                title: r.title || '',
                type: r.type || 'article',
                url: r.url || '#',
                duration: r.duration || '30 min',
                completed: r.completed || false
            })),
            completed: step.completed || false
        })),
        quiz: phase.quiz ? {
            _id: phase.quiz._id || `quiz-${idx}`,
            title: phase.quiz.title || `Phase ${idx + 1} Quiz`,
            questions: (phase.quiz.questions || []).map((q: any, qIdx: number) => ({
                _id: q._id || `q-${qIdx}`,
                question: q.question || q.text || '',
                options: q.options || [],
                correctAnswer: q.correctAnswer ?? q.correct ?? 0,
                explanation: q.explanation || '',
                difficulty: q.difficulty || 'medium'
            })),
            passingScore: phase.quiz.passThreshold || 70,
            attempts: phase.quiz.attempts?.length || 0,
            bestScore: phase.quiz.bestScore || 0,
            passed: phase.quiz.passed || false
        } : {
            _id: `quiz-${idx}`,
            title: `Phase ${idx + 1} Assessment`,
            questions: [],
            passingScore: 70,
            attempts: 0,
            bestScore: 0,
            passed: false
        },
        capstone: phase.capstoneProject ? {
            _id: phase.capstoneProject._id || `capstone-${idx}`,
            title: phase.capstoneProject.title || 'Capstone Project',
            description: phase.capstoneProject.description || '',
            requirements: phase.capstoneProject.requirements || [],
            deliverables: phase.capstoneProject.deliverables || [],
            status: phase.capstoneProject.status || 'locked'
        } : {
            _id: `capstone-${idx}`,
            title: 'Capstone Project',
            description: 'Complete a hands-on project',
            requirements: [],
            deliverables: [],
            status: 'locked' as const
        },
        unlocked: phase.status !== 'locked',
        progress: phase.progress || 0
    }));

    return {
        ...data,
        phases,
        currentPhase: data.currentPhase || 1,
        overallProgress: data.overallProgress || 0,
        totalXP: data.totalXP || 0,
        streak: data.streak || { currentStreak: 0, longestStreak: 0, totalActiveDays: 0 }
    };
};

const getPhaseGradient = (phaseNumber: number) => {
    const gradients = {
        1: { from: 'from-emerald-400', to: 'to-emerald-600', bg: 'bg-emerald-500' },
        2: { from: 'from-blue-400', to: 'to-blue-600', bg: 'bg-blue-500' },
        3: { from: 'from-purple-400', to: 'to-purple-600', bg: 'bg-purple-500' }
    };
    return gradients[phaseNumber as 1 | 2 | 3] || gradients[1];
};

const CareerRoadmapPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);
    const [stats, setStats] = useState<RoadmapStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Modal states
    const [quizModalOpen, setQuizModalOpen] = useState(false);
    const [capstoneModalOpen, setCapstoneModalOpen] = useState(false);
    const [selectedPhase, setSelectedPhase] = useState<Phase | null>(null);

    // Eligibility & Onboarding states
    const [eligibility, setEligibility] = useState<EligibilityResponse | null>(null);
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [selectedCareer, setSelectedCareer] = useState<string | null>(
        (location.state as any)?.selectedCareer || null
    );
    const [showSwitchConfirm, setShowSwitchConfirm] = useState(false);
    const [isSwitching, setIsSwitching] = useState(false);

    const handleSwitchCareer = async () => {
        setIsSwitching(true);
        try {
            await resetCareerRoadmap();
            setRoadmap(null);
            setShowOnboarding(true);
            setShowSwitchConfirm(false);
            setSelectedCareer(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to reset roadmap');
        } finally {
            setIsSwitching(false);
        }
    };

    const fetchRoadmapData = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            // First check if user has existing roadmap
            const [roadmapData, statsData] = await Promise.all([
                getCareerRoadmap(),
                getRoadmapStats().catch(() => null)
            ]);

            if (roadmapData) {
                setRoadmap(normalizeRoadmap(roadmapData));
                setStats(statsData);
                updateStreak().catch(console.error);
            } else {
                // No roadmap - check eligibility (completed 10-day roadmap?)
                const eligibilityData = await checkCareerRoadmapEligibility();
                setEligibility(eligibilityData);
                setShowOnboarding(true);
            }
        } catch (err) {
            console.error('Failed to fetch roadmap:', err);
            setShowOnboarding(true);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRoadmapData();
    }, [fetchRoadmapData]);

    const handleGenerateRoadmap = async (careerPath: string) => {
        setIsGenerating(true);
        setError(null);

        try {
            const newRoadmap = await generateCareerRoadmap({ careerPath } as any);
            setRoadmap(normalizeRoadmap(newRoadmap));
            setShowOnboarding(false);
            fetchRoadmapData();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to generate roadmap');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleQuizStart = (phase: Phase) => {
        setSelectedPhase(phase);
        setQuizModalOpen(true);
    };

    const handleCapstoneStart = (phase: Phase) => {
        setSelectedPhase(phase);
        setCapstoneModalOpen(true);
    };

    const handleQuizComplete = (result: QuizSubmitResponse) => {
        if (result.passed) {
            // Refresh data to get updated state
            fetchRoadmapData();
        }
    };

    const handleCapstoneUpdate = () => {
        fetchRoadmapData();
    };

    // Loading state
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-indigo-50 via-white to-purple-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">Loading your career roadmap...</p>
                </div>
            </div>
        );
    }

    // Onboarding / No roadmap state
    if (showOnboarding || !roadmap) {
        const careerOptions = [
            {
                key: 'Software Developer',
                icon: '💻',
                title: 'Software Development',
                description: 'Full-stack web development, APIs, databases, and deployment',
                gradient: 'from-blue-500 to-indigo-600',
                hoverBorder: 'hover:border-blue-400',
                bgLight: 'bg-blue-50',
                ring: 'ring-blue-500'
            },
            {
                key: 'Data Scientist',
                icon: '📊',
                title: 'Data Science',
                description: 'Python, machine learning, statistics, and data visualization',
                gradient: 'from-purple-500 to-pink-600',
                hoverBorder: 'hover:border-purple-400',
                bgLight: 'bg-purple-50',
                ring: 'ring-purple-500'
            },
            {
                key: 'Project Manager',
                icon: '📋',
                title: 'Project Management',
                description: 'Agile, Scrum, stakeholder management, and leadership',
                gradient: 'from-amber-500 to-orange-600',
                hoverBorder: 'hover:border-amber-400',
                bgLight: 'bg-amber-50',
                ring: 'ring-amber-500'
            }
        ];

        // Show start screen with career selection
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center pt-28 pb-12 px-4">
                <div className="max-w-4xl mx-auto w-full">
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold mb-6 shadow-sm border border-indigo-200">
                            🚀 6-Month Career Roadmap
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
                            Choose Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Career Path</span>
                        </h1>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            Select a career track to generate your personalized 6-month roadmap
                        </p>
                    </div>

                    {/* Career Selection Cards */}
                    <div className="grid md:grid-cols-3 gap-6 mb-8">
                        {careerOptions.map((career) => (
                            <button
                                key={career.key}
                                onClick={() => setSelectedCareer(career.key)}
                                disabled={isGenerating}
                                className={`
                                    relative text-left rounded-3xl p-8 border-2 transition-all duration-300
                                    hover:-translate-y-2 hover:shadow-xl
                                    ${selectedCareer === career.key
                                        ? `border-transparent ring-4 ${career.ring} shadow-2xl scale-[1.03]`
                                        : `border-gray-200 ${career.hoverBorder} bg-white`
                                    }
                                    ${isGenerating ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                                `}
                            >
                                {selectedCareer === career.key && (
                                    <div className="absolute top-4 right-4 w-7 h-7 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg">
                                        ✓
                                    </div>
                                )}
                                <div className={`w-16 h-16 ${career.bgLight} rounded-2xl flex items-center justify-center text-3xl mb-5`}>
                                    {career.icon}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{career.title}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{career.description}</p>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">3 Phases</span>
                                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">6 Months</span>
                                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">XP & Badges</span>
                                </div>
                            </button>
                        ))}
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-center">
                            {error}
                        </div>
                    )}

                    {/* Generate Button */}
                    <div className="text-center">
                        <button
                            onClick={() => selectedCareer && handleGenerateRoadmap(selectedCareer)}
                            disabled={!selectedCareer || isGenerating}
                            className={`
                                relative px-12 py-5 rounded-2xl font-bold text-lg transition-all transform hover:-translate-y-1 overflow-hidden
                                ${!selectedCareer
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-2 border-gray-200'
                                    : isGenerating
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-2 border-gray-200'
                                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xl hover:shadow-2xl hover:shadow-blue-500/30'
                                }
                            `}
                        >
                            {isGenerating ? (
                                <span className="flex items-center gap-3">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Building Your {selectedCareer} Roadmap...
                                </span>
                            ) : !selectedCareer ? (
                                'Select a career path above'
                            ) : (
                                `🚀 Start ${selectedCareer} Journey`
                            )}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!roadmap) return null;

    // Main roadmap view
    const overallColors = getPhaseGradient(roadmap.currentPhase);

    return (
        <div className="min-h-screen bg-gray-50 pt-28 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 mb-8 relative overflow-hidden">
                    <div className={`absolute top-0 left-0 w-full h-2 bg-linear-to-r ${overallColors.from} ${overallColors.to}`}></div>
                    
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-indigo-50 text-indigo-700`}>
                                    {(roadmap.role || roadmap.careerPath || 'Career').replace(/-/g, ' ').toUpperCase()}
                                </span>
                                <span className="flex items-center gap-1.5 text-xs font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full border border-gray-200">
                                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                                    Phase {roadmap.currentPhase} of 3
                                </span>
                            </div>
                            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
                                {roadmap.personalizedTitle || roadmap.role || 'Career Roadmap'}
                            </h1>
                            <p className="text-gray-500 flex items-center gap-2 text-sm">
                                <span>🚀 Started {roadmap.startedAt ? new Date(roadmap.startedAt).toLocaleDateString() : 'Recently'}</span>
                                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                <span>🏁 Est. Completion {roadmap.estimatedCompletionDate ? new Date(roadmap.estimatedCompletionDate).toLocaleDateString() : 'In 6 Months'}</span>
                            </p>
                        </div>

                        {/* Switch Career + Quick Stats */}
                        <div className="flex items-center gap-4">
                        <button
                            onClick={() => setShowSwitchConfirm(true)}
                            className="px-5 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold text-sm
                                hover:border-red-300 hover:text-red-600 hover:bg-red-50
                                transition-all duration-200 flex items-center gap-2 shadow-sm"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                            Switch Career
                        </button>
                        <div className="flex bg-gray-50 rounded-2xl p-2 border border-gray-100">
                            <div className="px-6 py-2 text-center border-r border-gray-200">
                                <div className="text-sm text-gray-500 font-medium mb-1">Total XP</div>
                                <div className="text-2xl font-bold text-indigo-600">{roadmap.totalXP || 0}</div>
                            </div>
                            <div className="px-6 py-2 text-center border-r border-gray-200">
                                <div className="text-sm text-gray-500 font-medium mb-1">Streak</div>
                                <div className="text-2xl font-bold text-orange-500 flex items-center justify-center gap-1">
                                    {roadmap.streak?.currentStreak || 0} <span className="text-lg">🔥</span>
                                </div>
                            </div>
                            <div className="px-6 py-2 text-center">
                                <div className="text-sm text-gray-500 font-medium mb-1">Progress</div>
                                <div className="text-2xl font-bold text-green-600">{Math.round(roadmap.overallProgress || 0)}%</div>
                            </div>
                        </div>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-8">
                        <div className="flex justify-between text-sm font-semibold text-gray-600 mb-2">
                            <span>Track Completion</span>
                            <span className="text-indigo-600">{Math.round(roadmap.overallProgress || 0)}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                            <div 
                                className={`h-3 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(99,102,241,0.3)] bg-linear-to-r ${overallColors.from} ${overallColors.to}`}
                                style={{ width: `${roadmap.overallProgress || 0}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Stats Dashboard */}
                {stats && (
                    <div className="mb-12">
                        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-indigo-100/50 border border-white/50 p-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-blue-400 via-indigo-500 to-purple-500"></div>
                            
                            {[
                                { label: 'Days Active', value: stats.daysActive, color: 'text-indigo-600' },
                                { label: 'Best Streak', value: stats.longestStreak, color: 'text-orange-500' },
                                { label: 'Steps Done', value: stats.stepsCompleted, total: stats.totalSteps, color: 'text-green-600' },
                                { label: 'Quizzes', value: stats.quizzesPassed, total: 3, color: 'text-blue-600' },
                                { label: 'Projects', value: stats.capstonesCompleted, total: 3, color: 'text-purple-600' },
                                { label: 'Avg Score', value: `${stats.averageQuizScore}%`, color: 'text-gray-800' }
                            ].map((stat, idx) => (
                                <div key={idx} className="text-center group relative p-2 rounded-xl hover:bg-white/50 transition-all duration-300">
                                    <div className={`text-4xl font-black ${stat.color} mb-2 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center gap-1`}>
                                        {stat.value}
                                        {stat.total && <span className="text-lg text-gray-300 font-bold">/{stat.total}</span>}
                                    </div>
                                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* AI Insights */}
                {roadmap.aiInsights && (
                    <div className="mb-12">
                        <div className="bg-linear-to-br from-indigo-900 via-purple-900 to-indigo-900 text-white rounded-3xl p-10 shadow-2xl relative overflow-hidden group">
                            {/* Background Effects */}
                            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -mr-32 -mt-32 animate-pulse"></div>
                            <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl -ml-32 -mb-32 animate-pulse" style={{ animationDelay: '1s' }}></div>
                            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
                            
                            <div className="relative z-10">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-inner">
                                        <span className="text-3xl">🤖</span>
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold">AI Mentor Insights</h3>
                                        <p className="text-indigo-200 text-sm font-medium uppercase tracking-wide">Personalized Analysis & Feedback</p>
                                    </div>
                                </div>
                                
                                <div className="grid md:grid-cols-3 gap-6">
                                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:bg-white/15 transition-colors">
                                        <h4 className="font-bold text-emerald-300 mb-4 flex items-center gap-2 uppercase text-sm tracking-wider">
                                            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                                            Strengths
                                        </h4>
                                        <ul className="space-y-3">
                                            {roadmap.aiInsights.strengths.map((s, i) => (
                                                <li key={i} className="text-sm text-gray-200 flex items-start gap-3 leading-relaxed">
                                                    <span className="text-emerald-400 mt-0.5">•</span>
                                                    {s}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    
                                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:bg-white/15 transition-colors">
                                        <h4 className="font-bold text-amber-300 mb-4 flex items-center gap-2 uppercase text-sm tracking-wider">
                                            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                                            Improvement Areas
                                        </h4>
                                        <ul className="space-y-3">
                                            {roadmap.aiInsights.areasToImprove.map((a, i) => (
                                                <li key={i} className="text-sm text-gray-200 flex items-start gap-3 leading-relaxed">
                                                    <span className="text-amber-400 mt-0.5">•</span>
                                                    {a}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 hover:bg-white/15 transition-colors">
                                        <h4 className="font-bold text-blue-300 mb-4 flex items-center gap-2 uppercase text-sm tracking-wider">
                                            <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                                            Recommendations
                                        </h4>
                                        <ul className="space-y-3">
                                            {roadmap.aiInsights.recommendations.map((r, i) => (
                                                <li key={i} className="text-sm text-gray-200 flex items-start gap-3 leading-relaxed">
                                                    <span className="text-blue-400 mt-0.5">•</span>
                                                    {r}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}


                {/* Phase Cards */}
                <div className="space-y-8">
                    {(roadmap.phases || []).map((phase) => (
                        <CareerPhaseCard
                            key={phase._id}
                            phase={phase}
                            isCurrentPhase={phase.phaseNumber === roadmap.currentPhase}
                            onQuizStart={() => handleQuizStart(phase)}
                            onCapstoneStart={() => handleCapstoneStart(phase)}
                            onProgressUpdate={fetchRoadmapData}
                            role={roadmap.role}
                        />
                    ))}
                </div>

                {/* Quiz Modal */}
                {selectedPhase && (
                    <CareerQuizModal
                        isOpen={quizModalOpen}
                        onClose={() => {
                            setQuizModalOpen(false);
                            setSelectedPhase(null);
                        }}
                        quiz={selectedPhase.quiz}
                        phaseNumber={selectedPhase.phaseNumber}
                        onQuizComplete={handleQuizComplete}
                    />
                )}

                {/* Capstone Modal */}
                {selectedPhase && (
                    <CareerCapstoneModal
                        isOpen={capstoneModalOpen}
                        onClose={() => {
                            setCapstoneModalOpen(false);
                            setSelectedPhase(null);
                        }}
                        capstone={selectedPhase.capstone}
                        phaseNumber={selectedPhase.phaseNumber}
                        onCapstoneUpdate={handleCapstoneUpdate}
                    />
                )}

                {/* Switch Career Confirmation Modal */}
                {showSwitchConfirm && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 animate-in">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                                    ⚠️
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">Switch Career Path?</h3>
                                <p className="text-gray-600 mb-6">
                                    Your current <span className="font-semibold text-gray-900">{roadmap?.role}</span> roadmap will be archived. 
                                    You can start a new roadmap for a different career path.
                                </p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowSwitchConfirm(false)}
                                        disabled={isSwitching}
                                        className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold
                                            hover:bg-gray-200 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSwitchCareer}
                                        disabled={isSwitching}
                                        className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl font-semibold
                                            hover:shadow-lg hover:shadow-red-200 transition-all flex items-center justify-center gap-2"
                                    >
                                        {isSwitching ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Switching...
                                            </>
                                        ) : (
                                            'Yes, Switch Career'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Back to Dashboard */}
                <div className="max-w-6xl mx-auto px-4 pb-12">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CareerRoadmapPage;
