import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import Navbar from "./homepage/Navbar";

interface Scores {
    fullname: string;
    bigFive: Record<string, number> | null;
    riasec: Record<string, number> | null;
    careerPrediction: any | null;
}

interface RoadmapSummary {
    _id: string;
    career_domain: string;
    status: 'generated' | 'in_progress' | 'completed';
    current_day: number;
    total_days: number;
    progress: number;
    createdAt: string;
}

interface CareerRoadmapDashboard {
    _id: string;
    role: string;
    currentPhase: number;
    overallProgress: number;
    totalXP: number;
    status: 'active' | 'completed' | 'paused';
    startedAt: string;
    streak: {
        currentStreak: number;
        longestStreak: number;
        totalActiveDays: number;
    };
    phases: Array<{
        title: string;
        progress: number;
        status: string;
        learningSteps: Array<{ completed: boolean }>;
        quiz: { passed: boolean; bestScore: number };
        capstoneProject: { status: string } | null;
    }>;
    curriculum?: any[];
}

const Dashboard: React.FC = () => {
    const [data, setData] = useState<Scores | null>(null);
    const [roadmaps, setRoadmaps] = useState<RoadmapSummary[]>([]);
    const [careerRoadmap, setCareerRoadmap] = useState<CareerRoadmapDashboard | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Unlock long-term roadmap only after completing at least one 10-day roadmap
    const is10DayRoadmapCompleted = roadmaps.some(r => r.status === 'completed');

    useEffect(() => {
        const fetchScores = async () => {
            try {
                const res = await fetch("/api/user-scores", {
                    credentials: "include",
                });

                if (res.status === 401) {
                    alert("Please login to view dashboard");
                    navigate("/login");
                    return;
                }

                const result = await res.json();
                console.log(result);
                setData(result);
            } catch (error) {
                console.error("Error fetching scores:", error);
            } finally {
                setLoading(false);
            }
        };

        const fetchRoadmaps = async () => {
            try {
                const res = await fetch("/api/v1/roadmaps/user/all", {
                    credentials: "include",
                });

                if (res.ok) {
                    const result = await res.json();
                    console.log("User roadmaps:", result);
                    setRoadmaps(result.roadmaps || []);
                }
            } catch (error) {
                console.error("Error fetching roadmaps:", error);
            }
        };

        const fetchCareerRoadmap = async () => {
            try {
                const res = await fetch("/api/career-roadmap", {
                    credentials: "include",
                });

                if (res.ok) {
                    const result = await res.json();
                    if (result.data) {
                        setCareerRoadmap(result.data);
                    }
                }
            } catch (error) {
                console.error("Error fetching career roadmap:", error);
            }
        };

        fetchScores();
        fetchRoadmaps();
        fetchCareerRoadmap();
    }, [navigate]);

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good Morning";
        if (hour < 18) return "Good Afternoon";
        return "Good Evening";
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-linear-to-br from-[#e3f2fd] via-[#eefdf3] to-[#e7edff] dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 font-sans transition-colors duration-500">
            <Navbar />

            <div className="container mx-auto px-4 py-8 mt-20 animate-fadeIn">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent drop-shadow-sm mb-2">
                        {getGreeting()}, {data?.fullname || "User"} 👋
                    </h1>
                    <p className="text-gray-600 dark:text-gray-300 text-lg font-medium">
                        Here is your personal assessment dashboard
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto perspective-1000">
                    {/* RIASEC Card */}
                    <div
                        className="relative overflow-hidden rounded-3xl p-8 
            bg-gradient-to-br from-white via-blue-50 to-blue-100
            dark:from-gray-800 dark:via-gray-800 dark:to-blue-900/20
            border-2 border-blue-200/50 dark:border-blue-700/30
            shadow-[0_10px_40px_-10px_rgba(37,99,235,0.3)]
            hover:shadow-[0_20px_60px_-15px_rgba(37,99,235,0.5)]
            hover:-translate-y-2 hover:scale-[1.02]
            transition-all duration-500 ease-out
            animate-scaleUp group"
                        style={{ animationDelay: "0.1s" }}
                    >
                        {/* Decorative Background Blob */}
                        <div className="absolute -top-20 -right-20 w-60 h-60 bg-blue-400/20 rounded-full blur-3xl group-hover:bg-blue-400/30 transition-all duration-500"></div>

                        <div className="relative z-10 flex justify-between items-start mb-8">
                            <div>
                                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600 drop-shadow-sm">
                                    RIASEC
                                </h2>
                                <p className="text-sm font-bold text-blue-500/80 dark:text-blue-400/80 tracking-wider uppercase mt-2">
                                    Career Interest Profile
                                </p>
                            </div>
                            <div className="text-4xl">🧩</div>
                        </div>

                        {data?.riasec && Object.keys(data.riasec).length > 0 ? (
                            <div className="relative z-10 space-y-6">
                                {Object.entries(data.riasec).map(([trait, score], index) => (
                                    <div key={trait} className="relative">
                                        <div className="flex justify-between mb-2 items-end">
                                            <span className="text-lg font-bold text-gray-700 dark:text-gray-200 capitalize">
                                                {trait}
                                            </span>
                                            <span className="text-lg font-black text-blue-600 dark:text-blue-400">
                                                {score}
                                            </span>
                                        </div>
                                        <div className="w-full bg-white/50 dark:bg-gray-700/50 rounded-full h-4 shadow-inner border border-blue-100 dark:border-gray-600">
                                            <div
                                                className="bg-gradient-to-r from-blue-500 via-blue-400 to-cyan-400 h-full rounded-full shadow-[0_2px_10px_rgba(59,130,246,0.4)] relative overflow-hidden"
                                                style={{
                                                    width: `${score * 100}%`,
                                                    transition: "width 1.5s cubic-bezier(0.4, 0, 0.2, 1)",
                                                    transitionDelay: `${index * 100}ms`
                                                }}
                                            >
                                                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/30 to-transparent"></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <div className="pt-6 flex flex-col gap-3">
                                    <button
                                        onClick={() => navigate("/riasec-results", { state: { scores: data.riasec } })}
                                        className="w-full px-6 py-3 text-lg font-bold text-white rounded-xl 
                                                bg-gradient-to-r from-blue-600 to-cyan-500 
                                                shadow-[0_4px_14px_rgba(37,99,235,0.4)]
                                                hover:shadow-[0_6px_20px_rgba(37,99,235,0.6)]
                                                hover:-translate-y-1 transition-all"
                                    >
                                        View Full Results
                                    </button>

                                    <button
                                        onClick={() => {
                                            localStorage.removeItem("mcq_progress_RIASEC");
                                            navigate("/riasec-test");
                                        }}
                                        className="w-full px-6 py-2 text-sm font-bold text-blue-600 dark:text-blue-300 bg-blue-100/50 dark:bg-blue-900/30 hover:bg-blue-200/80 dark:hover:bg-blue-800/50 rounded-xl transition-colors flex items-center justify-center gap-2"
                                    >
                                        <span>↺</span> Retake Test
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="relative z-10 text-center py-12">
                                <p className="text-gray-500 dark:text-gray-400 font-medium text-lg mb-6">
                                    Discover your ideal career path today.
                                </p>
                                <button
                                    onClick={() => navigate("/riasec-test")}
                                    className="px-8 py-4 text-lg font-bold rounded-2xl 
                  bg-gradient-to-r from-blue-600 to-cyan-500 text-white 
                  shadow-[0_10px_20px_rgba(37,99,235,0.4)] 
                  hover:shadow-[0_15px_30px_rgba(37,99,235,0.6)] 
                  hover:scale-105 hover:-translate-y-1
                  transition-all duration-300 active:scale-95"
                                >
                                    Start Assessment
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Big Five Card */}
                    <div
                        className="relative overflow-hidden rounded-3xl p-8 
            bg-gradient-to-br from-white via-green-50 to-green-100
            dark:from-gray-800 dark:via-gray-800 dark:to-green-900/20
            border-2 border-green-200/50 dark:border-green-700/30
            shadow-[0_10px_40px_-10px_rgba(16,185,129,0.3)]
            hover:shadow-[0_20px_60px_-15px_rgba(16,185,129,0.5)]
            hover:-translate-y-2 hover:scale-[1.02]
            transition-all duration-500 ease-out
            animate-scaleUp group"
                        style={{ animationDelay: "0.2s" }}
                    >
                        {/* Decorative Background Blob */}
                        <div className="absolute -top-20 -right-20 w-60 h-60 bg-green-400/20 rounded-full blur-3xl group-hover:bg-green-400/30 transition-all duration-500"></div>

                        <div className="relative z-10 flex justify-between items-start mb-8">
                            <div>
                                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 drop-shadow-sm">
                                    Big Five
                                </h2>
                                <p className="text-sm font-bold text-green-600/80 dark:text-green-400/80 tracking-wider uppercase mt-2">
                                    Personality Traits
                                </p>
                            </div>
                            <div className="text-4xl">🧠</div>
                        </div>

                        {data?.bigFive && Object.keys(data.bigFive).length > 0 ? (
                            <div className="relative z-10 space-y-6">
                                {Object.entries(data.bigFive).map(([trait, score], index) => (
                                    <div key={trait} className="relative">
                                        <div className="flex justify-between mb-2 items-end">
                                            <span className="text-lg font-bold text-gray-700 dark:text-gray-200 capitalize">
                                                {trait}
                                            </span>
                                            <span className="text-lg font-black text-green-600 dark:text-green-400">
                                                {score}
                                            </span>
                                        </div>
                                        <div className="w-full bg-white/50 dark:bg-gray-700/50 rounded-full h-4 shadow-inner border border-green-100 dark:border-gray-600">
                                            <div
                                                className="bg-gradient-to-r from-green-500 via-emerald-400 to-teal-400 h-full rounded-full shadow-[0_2px_10px_rgba(16,185,129,0.4)] relative overflow-hidden"
                                                style={{
                                                    width: `${score * 100}%`,
                                                    transition: "width 1.5s cubic-bezier(0.4, 0, 0.2, 1)",
                                                    transitionDelay: `${index * 100}ms`
                                                }}
                                            >
                                                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/30 to-transparent"></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <div className="pt-6 flex flex-col gap-3">
                                    <button
                                        onClick={() => navigate("/big-five-results", { state: { scores: data.bigFive } })}
                                        className="w-full px-6 py-3 text-lg font-bold text-white rounded-xl 
                                                bg-gradient-to-r from-green-600 to-emerald-500 
                                                shadow-[0_4px_14px_rgba(16,185,129,0.4)]
                                                hover:shadow-[0_6px_20px_rgba(16,185,129,0.6)]
                                                hover:-translate-y-1 transition-all"
                                    >
                                        View Full Results
                                    </button>

                                    <button
                                        onClick={() => {
                                            localStorage.removeItem("mcq_progress_BIG_FIVE");
                                            navigate("/big-five-test");
                                        }}
                                        className="w-full px-6 py-2 text-sm font-bold text-green-600 dark:text-green-300 bg-green-100/50 dark:bg-green-900/30 hover:bg-green-200/80 dark:hover:bg-green-800/50 rounded-xl transition-colors flex items-center justify-center gap-2"
                                    >
                                        <span>↺</span> Retake Test
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="relative z-10 text-center py-12">
                                <p className="text-gray-500 dark:text-gray-400 font-medium text-lg mb-6">
                                    Understand your personality better.
                                </p>
                                <button
                                    onClick={() => navigate("/big-five-test")}
                                    className="px-8 py-4 text-lg font-bold rounded-2xl 
                  bg-gradient-to-r from-green-600 to-emerald-500 text-white 
                  shadow-[0_10px_20px_rgba(16,185,129,0.4)] 
                  hover:shadow-[0_15px_30px_rgba(16,185,129,0.6)] 
                  hover:scale-105 hover:-translate-y-1
                  transition-all duration-300 active:scale-95"
                                >
                                    Start Assessment
                                </button>
                            </div>
                        )}
                    </div>



                    {/* Reading Comprehension Card */}
                    <div
                        className="relative overflow-hidden rounded-3xl p-8 
                bg-gradient-to-br from-white via-purple-50 to-purple-100
                dark:from-gray-800 dark:via-gray-800 dark:to-purple-900/20
                border-2 border-purple-200/50 dark:border-purple-700/30
                shadow-[0_10px_40px_-10px_rgba(147,51,234,0.3)]
                hover:shadow-[0_20px_60px_-15px_rgba(147,51,234,0.5)]
                hover:-translate-y-2 hover:scale-[1.02]
                transition-all duration-500 ease-out
                animate-scaleUp group"
                        style={{ animationDelay: "0.3s" }}
                    >
                        {/* Decorative Background Blob */}
                        <div className="absolute -top-20 -right-20 w-60 h-60 bg-purple-400/20 rounded-full blur-3xl group-hover:bg-purple-400/30 transition-all duration-500"></div>

                        <div className="relative z-10 flex justify-between items-start mb-8">
                            <div>
                                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 drop-shadow-sm">
                                    Reading
                                </h2>
                                <p className="text-sm font-bold text-purple-600/80 dark:text-purple-400/80 tracking-wider uppercase mt-2">
                                    Cognitive Assessment
                                </p>
                            </div>
                            <div className="text-4xl">📚</div>
                        </div>

                        {data?.careerPrediction ? (
                            <div className="relative z-10 space-y-6">
                                <div className="bg-white/60 dark:bg-gray-700/60 rounded-2xl p-4 border border-purple-100 dark:border-purple-800/50">
                                    <p className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-1">Recommended Career</p>
                                    <p className="text-xl font-black text-gray-800 dark:text-gray-100 leading-tight">
                                        {data.careerPrediction.recommended_career}
                                    </p>
                                </div>

                                <div className="flex flex-col gap-3">
                                    <button
                                        onClick={() => navigate("/reading-comprehension-test", { state: { result: data.careerPrediction } })}
                                        className="w-full px-6 py-3 text-lg font-bold text-white rounded-xl 
                                                bg-gradient-to-r from-purple-600 to-pink-500 
                                                shadow-[0_4px_14px_rgba(147,51,234,0.4)]
                                                hover:shadow-[0_6px_20px_rgba(147,51,234,0.6)]
                                                hover:-translate-y-1 transition-all"
                                    >
                                        View Full Report
                                    </button>

                                    <button
                                        onClick={() => navigate("/reading-comprehension-test")}
                                        className="w-full px-6 py-2 text-sm font-bold text-purple-600 dark:text-purple-300 bg-purple-100/50 dark:bg-purple-900/30 hover:bg-purple-200/80 dark:hover:bg-purple-800/50 rounded-xl transition-colors flex items-center justify-center gap-2"
                                    >
                                        <span>↺</span> Retake Assessment
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="relative z-10 text-center py-12">
                                <p className="text-gray-500 dark:text-gray-400 font-medium text-lg mb-6">
                                    Analyze your cognitive processing style.
                                </p>
                                <button
                                    onClick={() => navigate("/reading-comprehension-test")}
                                    className="px-8 py-4 text-lg font-bold rounded-2xl 
                      bg-gradient-to-r from-purple-600 to-pink-500 text-white 
                      shadow-[0_10px_20px_rgba(147,51,234,0.4)] 
                      hover:shadow-[0_15px_30px_rgba(147,51,234,0.6)] 
                      hover:scale-105 hover:-translate-y-1
                      transition-all duration-300 active:scale-95"
                                >
                                    Start Assessment
                                </button>
                            </div>
                        )}
                    </div>

                    {/* AI Voice Interview Card */}
                    <div
                        className="relative overflow-hidden rounded-3xl p-8 
                bg-gradient-to-br from-white via-pink-50 to-purple-100
                dark:from-gray-800 dark:via-gray-800 dark:to-purple-900/20
                border-2 border-purple-200/50 dark:border-purple-700/30
                shadow-[0_10px_40px_-10px_rgba(168,85,247,0.3)]
                hover:shadow-[0_20px_60px_-15px_rgba(168,85,247,0.5)]
                hover:-translate-y-2 hover:scale-[1.02]
                transition-all duration-500 ease-out
                animate-scaleUp group"
                        style={{ animationDelay: "0.35s" }}
                    >
                        {/* Decorative Background Blob */}
                        <div className="absolute -top-20 -right-20 w-60 h-60 bg-purple-400/20 rounded-full blur-3xl group-hover:bg-purple-400/30 transition-all duration-500"></div>

                        <div className="relative z-10 flex justify-between items-start mb-8">
                            <div>
                                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 drop-shadow-sm">
                                    Interview
                                </h2>
                                <p className="text-sm font-bold text-purple-500/80 dark:text-purple-400/80 tracking-wider uppercase mt-2">
                                    AI Voice Interview
                                </p>
                            </div>
                            <div className="text-4xl">🎤</div>
                        </div>

                        <div className="relative z-10 text-center py-6">
                            {data?.careerPrediction ? (
                                <>
                                    <div className="bg-purple-50 dark:bg-purple-900/30 rounded-2xl p-4 mb-6 border border-purple-100 dark:border-purple-800/50">
                                        <p className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-1">Practice For</p>
                                        <p className="text-xl font-black text-gray-800 dark:text-gray-100 leading-tight">
                                            {data.careerPrediction.recommended_career}
                                        </p>
                                    </div>
                                    <p className="text-gray-500 dark:text-gray-400 font-medium text-sm mb-6">
                                        Answer AI-generated questions tailored to your career profile and get instant feedback.
                                    </p>
                                    <button
                                        onClick={() => navigate("/interview")}
                                        className="w-full px-8 py-4 text-lg font-bold rounded-2xl 
                          bg-gradient-to-r from-purple-600 to-pink-500 text-white 
                          shadow-[0_10px_20px_rgba(168,85,247,0.4)] 
                          hover:shadow-[0_15px_30px_rgba(168,85,247,0.6)] 
                          hover:scale-105 hover:-translate-y-1
                          transition-all duration-300 active:scale-95 flex items-center justify-center gap-3"
                                    >
                                        <span>🎤</span> Start Interview
                                    </button>
                                </>
                            ) : (
                                <>
                                    <p className="text-gray-500 dark:text-gray-400 font-medium text-lg mb-6">
                                        Complete your assessments first to unlock AI interviews.
                                    </p>
                                    <button
                                        disabled
                                        className="w-full px-8 py-4 text-lg font-bold rounded-2xl 
                          bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500
                          cursor-not-allowed opacity-60"
                                    >
                                        🔒 Locked
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* My Roadmaps Section - Show if user has roadmaps */}
                    {roadmaps.length > 0 && (
                        <div className="md:col-span-2 mt-6">
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                                <span className="text-2xl">📚</span> My Learning Roadmaps
                            </h2>
                            <div className="grid gap-4">
                                {roadmaps.map((roadmap) => (
                                    <div
                                        key={roadmap._id}
                                        className="relative overflow-hidden rounded-2xl p-6 
                                            bg-gradient-to-r from-white to-indigo-50 
                                            dark:from-gray-800 dark:to-indigo-900/20
                                            border-2 border-indigo-200/50 dark:border-indigo-700/30
                                            shadow-[0_10px_40px_-10px_rgba(99,102,241,0.3)]
                                            hover:shadow-[0_15px_50px_-10px_rgba(99,102,241,0.5)]
                                            hover:-translate-y-1
                                            transition-all duration-300
                                            cursor-pointer group"
                                        onClick={() => navigate(`/roadmap/${roadmap._id}/preview`)}
                                    >
                                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="text-2xl">🎯</span>
                                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white capitalize">
                                                        {roadmap.career_domain?.replace(/_/g, ' ')} Path
                                                    </h3>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${roadmap.status === 'completed'
                                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                                                        : roadmap.status === 'in_progress'
                                                            ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                                                            : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                                                        }`}>
                                                        {roadmap.status === 'completed' ? '✓ Completed' :
                                                            roadmap.status === 'in_progress' ? '▶ In Progress' : 'Not Started'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-6 text-gray-600 dark:text-gray-300">
                                                    <span className="flex items-center gap-1">
                                                        <span>📅</span> Day {roadmap.current_day} of {roadmap.total_days}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <span>📊</span> {roadmap.progress}% complete
                                                    </span>
                                                </div>
                                                {/* Progress Bar */}
                                                <div className="mt-3 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                                    <div
                                                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2.5 rounded-full transition-all duration-500"
                                                        style={{ width: `${roadmap.progress}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                            <button
                                                className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold
                                                    hover:bg-indigo-700 hover:scale-105
                                                    transition-all duration-300
                                                    flex items-center gap-2 shadow-lg shadow-indigo-200"
                                            >
                                                <span>Continue Learning</span>
                                                <span className="text-xl">→</span>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {/* Option to create new roadmap */}
                            <button
                                onClick={() => navigate('/onboarding')}
                                className="mt-4 w-full py-3 border-2 border-dashed border-indigo-300 dark:border-indigo-600 
                                    text-indigo-600 dark:text-indigo-400 rounded-xl font-medium
                                    hover:bg-indigo-50 dark:hover:bg-indigo-900/20
                                    transition-all duration-300 flex items-center justify-center gap-2"
                            >
                                <span className="text-xl">+</span>
                                Create New Roadmap
                            </button>
                        </div>
                    )}

                    {/* Phase 2 CTA - Show only when all Phase 1 tests complete AND no roadmaps exist */}
                    {data?.careerPrediction && data?.bigFive && data?.riasec && roadmaps.length === 0 && (
                        <div className="md:col-span-2 mt-6 relative overflow-hidden rounded-3xl p-8 
                            bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white
                            shadow-[0_20px_60px_-15px_rgba(99,102,241,0.5)]
                            hover:shadow-[0_25px_70px_-15px_rgba(99,102,241,0.7)]
                            transition-all duration-500 ease-out
                            group">

                            {/* Decorative Background Elements */}
                            <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-500"></div>
                            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all duration-500"></div>

                            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex-1 text-center md:text-left">
                                    <div className="flex items-center gap-3 mb-3 justify-center md:justify-start">
                                        <span className="text-4xl">🚀</span>
                                        <h2 className="text-3xl md:text-4xl font-black">
                                            Ready for Phase 2?
                                        </h2>
                                    </div>
                                    <p className="text-white/90 text-lg md:text-xl mb-2">
                                        Start your personalized 10-day learning roadmap for
                                    </p>
                                    <p className="text-2xl md:text-3xl font-bold text-yellow-300">
                                        {data.careerPrediction.recommended_career}
                                    </p>
                                    <p className="text-white/80 text-sm mt-2">
                                        ✓ AI-generated daily tasks  ✓ Video tutorials  ✓ Hands-on projects
                                    </p>
                                </div>
                                <div className="flex flex-col gap-3">
                                    <button
                                        onClick={() => navigate('/onboarding')}
                                        className="px-8 py-4 bg-white text-indigo-600 font-bold text-lg rounded-xl 
                                            hover:scale-105 hover:shadow-2xl
                                            transition-all duration-300 active:scale-95
                                            flex items-center gap-2">
                                        <span>Start Learning Path</span>
                                        <span className="text-2xl">→</span>
                                    </button>
                                    <p className="text-white/70 text-xs text-center">
                                        Takes 2 minutes to set up
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Long-Term Career Roadmap Section */}
                    <div className="md:col-span-2 mt-6 animate-fadeIn" style={{ animationDelay: '0.4s' }}>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
                            <span className="text-2xl">🎯</span> Long-Term Career Roadmap
                        </h2>

                        {!is10DayRoadmapCompleted ? (
                            /* ═══════ LOCKED STATE — 10-DAY ROADMAP NOT COMPLETED ═══════ */
                            <div className="relative overflow-hidden rounded-3xl border-2 border-gray-200/50 dark:border-gray-700/30 bg-white dark:bg-gray-800 shadow-xl animate-scaleUp" style={{ animationDelay: '0.4s' }}>
                                {/* Animated gradient top bar */}
                                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-gray-300 via-indigo-300 to-gray-300 dark:from-gray-600 dark:via-indigo-500 dark:to-gray-600 animate-shimmer bg-[length:200%_100%]"></div>

                                <div className="relative min-h-[420px]">
                                    {/* Blurred/grayed career cards underneath */}
                                    <div className="p-8 opacity-[0.15] blur-[3px] pointer-events-none select-none">
                                        <div className="text-center mb-6">
                                            <p className="text-gray-600 dark:text-gray-300 text-lg">
                                                Build a comprehensive 6-month career plan with phases, quizzes & capstone projects
                                            </p>
                                        </div>
                                        <div className="grid md:grid-cols-3 gap-5">
                                            {[
                                                { icon: '💻', title: 'Software Development', desc: 'Full-stack, APIs & deployment', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                                                { icon: '📊', title: 'Data Science', desc: 'Python, ML & data visualization', bg: 'bg-purple-50 dark:bg-purple-900/20' },
                                                { icon: '📋', title: 'Project Management', desc: 'Agile, Scrum & leadership', bg: 'bg-amber-50 dark:bg-amber-900/20' }
                                            ].map((career) => (
                                                <div key={career.title} className={`rounded-2xl p-6 ${career.bg} border-2 border-transparent text-left`}>
                                                    <div className="text-4xl mb-3">{career.icon}</div>
                                                    <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">{career.title}</h3>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{career.desc}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Decorative background orbs */}
                                    <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-200/30 dark:bg-indigo-500/10 rounded-full blur-3xl"></div>
                                    <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-purple-200/30 dark:bg-purple-500/10 rounded-full blur-3xl"></div>

                                    {/* Lock overlay */}
                                    <div className="absolute inset-0 z-20 flex items-start justify-center bg-white/70 dark:bg-gray-900/70 backdrop-blur-[2px] rounded-3xl">
                                        <div className="relative text-center px-6 pt-16 pb-10 max-w-lg w-full flex flex-col items-center">
                                            {/* Animated lock icon, absolutely centered above card */}
                                            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/40 dark:to-purple-900/40 flex items-center justify-center shadow-lg border border-indigo-200/50 dark:border-indigo-700/30 animate-float">
                                                <span className="text-5xl">🔒</span>
                                            </div>

                                            <h3 className="text-2xl md:text-3xl font-black text-gray-800 dark:text-white mb-3 mt-2">
                                                Complete Your 10-Day Roadmap First
                                            </h3>
                                            <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed text-sm md:text-base">
                                                Finish your 10-day learning roadmap to unlock a comprehensive 6-month career plan with guided phases, quizzes, and capstone projects.
                                            </p>

                                            {/* Step progress indicator */}
                                            <div className="flex items-center justify-center gap-2 mb-8">
                                                {[
                                                    { label: 'Assessments', done: !!(data?.riasec && data?.bigFive && data?.careerPrediction) },
                                                    { label: '10-Day Roadmap', done: is10DayRoadmapCompleted },
                                                    { label: 'Career Plan', done: false }
                                                ].map((step, idx) => (
                                                    <React.Fragment key={step.label}>
                                                        <div className="flex flex-col items-center gap-1.5">
                                                            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 ${step.done
                                                                ? 'bg-green-500 border-green-500 text-white shadow-md shadow-green-200 dark:shadow-green-900/30'
                                                                : idx === 1 && roadmaps.length > 0
                                                                    ? 'bg-indigo-100 dark:bg-indigo-900/40 border-indigo-400 text-indigo-600 dark:text-indigo-300 animate-pulse-soft'
                                                                    : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500'
                                                                }`}>
                                                                {step.done ? '✓' : idx + 1}
                                                            </div>
                                                            <span className={`text-[10px] md:text-xs font-semibold tracking-wide ${step.done ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-500'
                                                                }`}>
                                                                {step.label}
                                                            </span>
                                                        </div>
                                                        {idx < 2 && (
                                                            <div className={`w-10 md:w-16 h-0.5 rounded-full mb-5 ${step.done ? 'bg-green-400' : 'bg-gray-200 dark:bg-gray-700'
                                                                }`}></div>
                                                        )}
                                                    </React.Fragment>
                                                ))}
                                            </div>

                                            {/* Progress bar for active roadmap */}
                                            {roadmaps.length > 0 && (
                                                <div className="mb-6 max-w-xs mx-auto">
                                                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                                                        <span className="text-gray-500 dark:text-gray-400">Roadmap Progress</span>
                                                        <span className="text-indigo-600 dark:text-indigo-400">{roadmaps[0].progress}%</span>
                                                    </div>
                                                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                                                        <div
                                                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000 relative"
                                                            style={{ width: `${roadmaps[0].progress}%` }}
                                                        >
                                                            <div className="absolute top-0 right-0 w-2 h-full bg-white/40 rounded-full animate-pulse"></div>
                                                        </div>
                                                    </div>
                                                    <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5">
                                                        Day {roadmaps[0].current_day} of {roadmaps[0].total_days} — keep going!
                                                    </p>
                                                </div>
                                            )}

                                            {/* CTA button */}
                                            {roadmaps.length > 0 ? (
                                                <button
                                                    onClick={() => navigate(`/roadmap/${roadmaps[0]._id}/preview`)}
                                                    className="group px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl
                                                    shadow-[0_4px_14px_rgba(99,102,241,0.4)]
                                                    hover:shadow-[0_8px_25px_rgba(99,102,241,0.5)]
                                                    hover:-translate-y-1 hover:scale-105
                                                    transition-all duration-300 active:scale-95
                                                    inline-flex items-center gap-2"
                                                >
                                                    <span>Continue 10-Day Roadmap</span>
                                                    <span className="text-xl group-hover:translate-x-1 transition-transform duration-200">→</span>
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => navigate('/onboarding')}
                                                    className="group px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl
                                                    shadow-[0_4px_14px_rgba(99,102,241,0.4)]
                                                    hover:shadow-[0_8px_25px_rgba(99,102,241,0.5)]
                                                    hover:-translate-y-1 hover:scale-105
                                                    transition-all duration-300 active:scale-95
                                                    inline-flex items-center gap-2"
                                                >
                                                    <span>Start 10-Day Roadmap</span>
                                                    <span className="text-xl group-hover:translate-x-1 transition-transform duration-200">→</span>
                                                </button>
                                            )}

                                            {/* Feature preview tags */}
                                            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                                                {['Guided Phases', 'Quizzes', 'Capstone Projects', 'XP & Streaks'].map(tag => (
                                                    <span key={tag} className="px-3 py-1 text-[11px] font-semibold rounded-full bg-gray-100 dark:bg-gray-700/60 text-gray-500 dark:text-gray-400 border border-gray-200/80 dark:border-gray-600/50">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : careerRoadmap ? (
                            /* ═══════ ACTIVE ROADMAP PROGRESS VIEW ═══════ */
                            <div className="relative overflow-hidden rounded-3xl border-2 border-gray-200/50 dark:border-gray-700/30 bg-white dark:bg-gray-800 shadow-xl">
                                <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${careerRoadmap.role?.toLowerCase().includes('software') ? 'from-blue-500 to-indigo-600' :
                                    careerRoadmap.role?.toLowerCase().includes('data') ? 'from-purple-500 to-pink-600' :
                                        'from-amber-500 to-orange-600'
                                    }`}></div>

                                <div className="p-8">
                                    {/* Header Row */}
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg ${careerRoadmap.role?.toLowerCase().includes('software') ? 'bg-blue-100 dark:bg-blue-900/40' :
                                                careerRoadmap.role?.toLowerCase().includes('data') ? 'bg-purple-100 dark:bg-purple-900/40' :
                                                    'bg-amber-100 dark:bg-amber-900/40'
                                                }`}>
                                                {careerRoadmap.role?.toLowerCase().includes('software') ? '💻' :
                                                    careerRoadmap.role?.toLowerCase().includes('data') ? '📊' : '📋'}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                                    {careerRoadmap.role}
                                                </h3>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    Started {new Date(careerRoadmap.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    <span className="mx-2">·</span>
                                                    Phase {careerRoadmap.currentPhase} of 3
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${careerRoadmap.status === 'completed'
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                                                : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300'
                                                }`}>
                                                {careerRoadmap.status === 'completed' ? '✓ Completed' : '▶ In Progress'}
                                            </span>
                                            <button
                                                onClick={() => navigate('/career-roadmap')}
                                                className={`px-5 py-2.5 rounded-xl font-bold text-sm text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl bg-gradient-to-r ${careerRoadmap.role?.toLowerCase().includes('software') ? 'from-blue-500 to-indigo-600 shadow-blue-200 dark:shadow-blue-900/30' :
                                                    careerRoadmap.role?.toLowerCase().includes('data') ? 'from-purple-500 to-pink-600 shadow-purple-200 dark:shadow-purple-900/30' :
                                                        'from-amber-500 to-orange-600 shadow-amber-200 dark:shadow-amber-900/30'
                                                    }`}
                                            >
                                                Continue Learning →
                                            </button>
                                        </div>
                                    </div>

                                    {/* Overall Progress Bar */}
                                    <div className="mb-8">
                                        <div className="flex justify-between text-sm font-semibold mb-2">
                                            <span className="text-gray-600 dark:text-gray-300">Overall Progress</span>
                                            <span className={`${careerRoadmap.role?.toLowerCase().includes('software') ? 'text-blue-600 dark:text-blue-400' :
                                                careerRoadmap.role?.toLowerCase().includes('data') ? 'text-purple-600 dark:text-purple-400' :
                                                    'text-amber-600 dark:text-amber-400'
                                                }`}>{Math.round(careerRoadmap.overallProgress || 0)}%</span>
                                        </div>
                                        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-1000 bg-gradient-to-r ${careerRoadmap.role?.toLowerCase().includes('software') ? 'from-blue-500 to-indigo-500' :
                                                    careerRoadmap.role?.toLowerCase().includes('data') ? 'from-purple-500 to-pink-500' :
                                                        'from-amber-500 to-orange-500'
                                                    }`}
                                                style={{ width: `${careerRoadmap.overallProgress || 0}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    {/* Quick Stats Row */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 text-center">
                                            <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{careerRoadmap.totalXP || 0}</div>
                                            <div className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-1">Total XP</div>
                                        </div>
                                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 text-center">
                                            <div className="text-2xl font-black text-orange-500 flex items-center justify-center gap-1">
                                                {careerRoadmap.streak?.currentStreak || 0} <span className="text-lg">🔥</span>
                                            </div>
                                            <div className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-1">Streak</div>
                                        </div>
                                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 text-center">
                                            <div className="text-2xl font-black text-green-600 dark:text-green-400">{careerRoadmap.streak?.totalActiveDays || 0}</div>
                                            <div className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-1">Days Active</div>
                                        </div>
                                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 text-center">
                                            <div className="text-2xl font-black text-purple-600 dark:text-purple-400">{careerRoadmap.currentPhase}/3</div>
                                            <div className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-1">Phase</div>
                                        </div>
                                    </div>

                                    {/* Phase Progress Cards */}
                                    <div className="grid md:grid-cols-3 gap-4">
                                        {(careerRoadmap.phases || careerRoadmap.curriculum || []).slice(0, 3).map((phase: any, idx: number) => {
                                            const phaseNum = idx + 1;
                                            const isActive = phaseNum === careerRoadmap.currentPhase;
                                            const isCompleted = phase.status === 'completed' || (phase.progress && phase.progress >= 100);
                                            const isLocked = phase.status === 'locked';
                                            const stepsTotal = phase.learningSteps?.length || 0;
                                            const stepsDone = phase.learningSteps?.filter((s: any) => s.completed).length || 0;
                                            const quizPassed = phase.quiz?.passed || false;
                                            const capstoneStatus = phase.capstoneProject?.status || 'locked';
                                            const phaseProgress = stepsTotal > 0 ? Math.round((stepsDone / stepsTotal) * 100) : (phase.progress || 0);

                                            const colors = [
                                                { bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', bar: 'from-emerald-400 to-emerald-600', text: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' },
                                                { bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800', bar: 'from-blue-400 to-blue-600', text: 'text-blue-600 dark:text-blue-400', dot: 'bg-blue-500' },
                                                { bg: 'bg-purple-50 dark:bg-purple-900/20', border: 'border-purple-200 dark:border-purple-800', bar: 'from-purple-400 to-purple-600', text: 'text-purple-600 dark:text-purple-400', dot: 'bg-purple-500' }
                                            ][idx];

                                            return (
                                                <div
                                                    key={idx}
                                                    className={`relative rounded-2xl p-5 border-2 transition-all duration-300 ${isLocked
                                                        ? 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-60'
                                                        : isActive
                                                            ? `${colors.bg} ${colors.border} shadow-md`
                                                            : isCompleted
                                                                ? `${colors.bg} ${colors.border}`
                                                                : `${colors.bg} ${colors.border}`
                                                        }`}
                                                >
                                                    {/* Phase header */}
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${isCompleted ? 'bg-green-500' : isActive ? colors.dot : 'bg-gray-400'
                                                                }`}>
                                                                {isCompleted ? '✓' : phaseNum}
                                                            </span>
                                                            <span className={`text-sm font-bold ${isLocked ? 'text-gray-400 dark:text-gray-500' : colors.text
                                                                }`}>Phase {phaseNum}</span>
                                                        </div>
                                                        {isActive && (
                                                            <span className="px-2 py-0.5 bg-white dark:bg-gray-700 rounded-full text-[10px] font-bold text-gray-600 dark:text-gray-300 shadow-sm border border-gray-200 dark:border-gray-600">
                                                                CURRENT
                                                            </span>
                                                        )}
                                                        {isLocked && (
                                                            <span className="text-gray-400 text-sm">🔒</span>
                                                        )}
                                                    </div>

                                                    {/* Phase title */}
                                                    <h4 className={`text-sm font-semibold mb-3 ${isLocked ? 'text-gray-400 dark:text-gray-500' : 'text-gray-800 dark:text-gray-200'
                                                        }`}>
                                                        {phase.title || `Phase ${phaseNum}`}
                                                    </h4>

                                                    {/* Mini progress bar */}
                                                    <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1.5 mb-3">
                                                        <div
                                                            className={`h-full rounded-full transition-all duration-700 bg-gradient-to-r ${isLocked ? 'from-gray-300 to-gray-400' : colors.bar}`}
                                                            style={{ width: `${isLocked ? 0 : phaseProgress}%` }}
                                                        ></div>
                                                    </div>

                                                    {/* Micro stats */}
                                                    {!isLocked && (
                                                        <div className="flex items-center gap-3 text-[11px] font-medium text-gray-500 dark:text-gray-400">
                                                            <span className="flex items-center gap-1">
                                                                📖 {stepsDone}/{stepsTotal}
                                                            </span>
                                                            <span className={`flex items-center gap-1 ${quizPassed ? 'text-green-600' : ''}`}>
                                                                {quizPassed ? '✅' : '📝'} Quiz
                                                            </span>
                                                            <span className={`flex items-center gap-1 ${capstoneStatus === 'completed' ? 'text-green-600' : ''}`}>
                                                                {capstoneStatus === 'completed' ? '✅' : '🏗️'} Project
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Switch Career Footer */}
                                    <div className="mt-6 pt-5 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                                        <p className="text-xs text-gray-400 dark:text-gray-500">
                                            Want a different career path?
                                        </p>
                                        <button
                                            onClick={() => navigate('/career-roadmap')}
                                            className="text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors flex items-center gap-1"
                                        >
                                            Switch Career Path ↗
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* ═══════ NO ACTIVE ROADMAP — CAREER SELECTION ═══════ */
                            <div className="relative overflow-hidden rounded-3xl border-2 border-gray-200/50 dark:border-gray-700/30 bg-white dark:bg-gray-800 shadow-lg">
                                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-purple-500 to-amber-500"></div>
                                <div className="p-8">
                                    <div className="text-center mb-6">
                                        <p className="text-gray-600 dark:text-gray-300 text-lg">
                                            Build a comprehensive 6-month career plan with phases, quizzes & capstone projects
                                        </p>
                                    </div>
                                    <div className="grid md:grid-cols-3 gap-5">
                                        {[
                                            { path: 'Software Developer', icon: '💻', title: 'Software Development', desc: 'Full-stack, APIs & deployment', gradient: 'from-blue-500 to-indigo-600', hoverShadow: 'hover:shadow-blue-200 dark:hover:shadow-blue-900/30', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                                            { path: 'Data Scientist', icon: '📊', title: 'Data Science', desc: 'Python, ML & data visualization', gradient: 'from-purple-500 to-pink-600', hoverShadow: 'hover:shadow-purple-200 dark:hover:shadow-purple-900/30', bg: 'bg-purple-50 dark:bg-purple-900/20' },
                                            { path: 'Project Manager', icon: '📋', title: 'Project Management', desc: 'Agile, Scrum & leadership', gradient: 'from-amber-500 to-orange-600', hoverShadow: 'hover:shadow-amber-200 dark:hover:shadow-amber-900/30', bg: 'bg-amber-50 dark:bg-amber-900/20' }
                                        ].map((career) => (
                                            <button
                                                key={career.path}
                                                onClick={() => navigate('/career-roadmap', { state: { selectedCareer: career.path } })}
                                                className={`group relative rounded-2xl p-6 ${career.bg} border-2 border-transparent
                                                hover:border-gray-300 dark:hover:border-gray-600 hover:-translate-y-1 hover:shadow-xl ${career.hoverShadow}
                                                transition-all duration-300 text-left`}
                                            >
                                                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{career.icon}</div>
                                                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">{career.title}</h3>
                                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{career.desc}</p>
                                                <span className={`inline-flex items-center gap-1 text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r ${career.gradient}`}>
                                                    Start Journey <span className="text-base">→</span>
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
