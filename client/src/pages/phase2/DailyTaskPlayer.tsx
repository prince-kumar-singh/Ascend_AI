import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    CheckCircle,
    Video,
    BookOpen,
    Code2,
    ChevronRight,
    Clock,
    Loader2
} from 'lucide-react';
import { getDayTask, markResourceComplete } from '../../services/taskApi';
import type { Day, Task } from '../../types/phase2/roadmap.types';
import VideoPlayer from '../../components/phase2/VideoPlayer';
import ArticleRenderer from '../../components/phase2/ArticleRenderer';
import CodeEditor from '../../components/phase2/CodeEditor';
import TextExercise from '../../components/phase2/TextExercise';

/**
 * Helper to determine if exercise should use text-based UI based on career domain
 * Writing domains: UX, Product Management, Project Management, etc.
 */
const isWritingExercise = (careerDomain?: string): boolean => {
    if (!careerDomain) return false;
    const domain = careerDomain.toLowerCase();
    const writingDomains = [
        'product_management',
        'project_management',
        'ux',
        'ux_design',
        'ui_ux',
        'design',
        'business',
        'marketing'
    ];
    return writingDomains.some(d => domain.includes(d));
};

/**
 * Helper to determine the programming language based on career domain
 * Python domains: Data Science, AI, ML, Analytics, etc.
 * JavaScript domains: Web Development, Software Engineering, Frontend, etc.
 */
const getProgrammingLanguage = (careerDomain?: string): 'python' | 'javascript' => {
    if (!careerDomain) return 'javascript';
    const domain = careerDomain.toLowerCase();
    const pythonDomains = [
        'data_science',
        'data science',
        'ai',
        'artificial_intelligence',
        'artificial intelligence',
        'machine_learning',
        'machine learning',
        'ml',
        'analytics',
        'data_analytics',
        'data analytics',
        'python',
        'deep_learning',
        'deep learning'
    ];
    return pythonDomains.some(d => domain.includes(d)) ? 'python' : 'javascript';
};

type ResourceTab = 'video' | 'article' | 'exercise';

const DailyTaskPlayer: React.FC = () => {
    const { roadmapId, dayNumber } = useParams<{ roadmapId: string; dayNumber: string }>();
    const navigate = useNavigate();

    const [day, setDay] = useState<Day | null>(null);
    const [roadmapInfo, setRoadmapInfo] = useState<{ career_domain: string; total_days: number } | null>(null);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [activeTab, setActiveTab] = useState<ResourceTab>('video');
    const [isLoading, setIsLoading] = useState(true);
    const [completingResource, setCompletingResource] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Fetch day data
    useEffect(() => {
        if (!roadmapId || !dayNumber) return;

        const fetchDay = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const response = await getDayTask(roadmapId, parseInt(dayNumber));
                setDay(response.day);
                setRoadmapInfo({
                    career_domain: response.roadmap.career_domain,
                    total_days: response.roadmap.total_days
                });

                // Auto-select first task
                if (response.day.tasks?.length > 0) {
                    setSelectedTask(response.day.tasks[0]);
                    // Set active tab based on first task type
                    const firstType = response.day.tasks[0].type;
                    if (firstType === 'video') setActiveTab('video');
                    else if (firstType === 'article') setActiveTab('article');
                    else setActiveTab('exercise');
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load day');
            } finally {
                setIsLoading(false);
            }
        };

        fetchDay();
    }, [roadmapId, dayNumber]);

    // Handle resource completion
    const handleResourceComplete = async (taskId: string, resourceId: string) => {
        if (!roadmapId || !dayNumber) return;

        setCompletingResource(resourceId);
        try {
            await markResourceComplete(roadmapId, {
                dayNumber: parseInt(dayNumber),
                taskId,
                resourceId
            });

            // Update local state
            setDay(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    tasks: prev.tasks.map(task => {
                        if (task.task_id !== taskId) return task;
                        return {
                            ...task,
                            resources: task.resources.map(res => {
                                if (res.id !== resourceId) return res;
                                return { ...res, completed: true };
                            })
                        };
                    })
                };
            });

            // Update selected task if applicable
            if (selectedTask?.task_id === taskId) {
                setSelectedTask(prev => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        resources: prev.resources.map(res => {
                            if (res.id !== resourceId) return res;
                            return { ...res, completed: true };
                        })
                    };
                });
            }
        } catch (err) {
            console.error('Failed to mark resource complete:', err);
        } finally {
            setCompletingResource(null);
        }
    };

    // Get icon for task type
    const getTaskIcon = (type: string) => {
        switch (type) {
            case 'video': return <Video size={16} />;
            case 'article': return <BookOpen size={16} />;
            case 'exercise':
            case 'project': return <Code2 size={16} />;
            default: return <BookOpen size={16} />;
        }
    };

    // Calculate completion for a task
    const getTaskCompletion = (task: Task): { completed: number; total: number } => {
        const total = task.resources?.length || 0;
        const completed = task.resources?.filter(r => r.completed).length || 0;
        return { completed, total };
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
                    <p className="text-gray-600">Loading today's tasks...</p>
                </div>
            </div>
        );
    }

    if (error || !day) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center max-w-md">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">
                        {error || 'Day not found'}
                    </h2>
                    <button
                        onClick={() => navigate(-1)}
                        className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex overflow-hidden">
            {/* Sidebar - Premium frosted glass effect */}
            <div className="w-96 bg-white/80 backdrop-blur-xl border-r border-white/50 shadow-2xl z-20 flex flex-col h-screen">
                {/* Sidebar Header */}
                <div className="p-8 border-b border-gray-100/50 bg-gradient-to-b from-white/50 to-transparent">
                    <button
                        onClick={() => navigate(`/roadmap/${roadmapId}/preview`)}
                        className="group flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-6 transition-colors"
                    >
                        <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-gray-200 flex items-center justify-center transition-colors">
                            <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                        </div>
                        <span className="text-sm font-semibold tracking-wide">Back to Roadmap</span>
                    </button>
                    
                    <div className="flex items-center gap-3 mb-3">
                        <span className="px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full text-xs font-bold shadow-lg shadow-blue-500/20">
                            DAY {dayNumber}
                        </span>
                        <span className="text-sm font-medium text-gray-400">
                            of {roadmapInfo?.total_days || 10}
                        </span>
                    </div>
                    <h1 className="text-2xl font-black text-gray-900 leading-tight">{day.title}</h1>
                </div>

                {/* Progress Card */}
                <div className="p-6 mx-6 mt-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100">
                    <div className="flex items-center justify-between text-sm mb-3">
                        <span className="font-bold text-indigo-900">Day Progress</span>
                        <span className="font-black text-indigo-600">{day.progress || 0}%</span>
                    </div>
                    <div className="h-2.5 bg-white rounded-full overflow-hidden shadow-inner">
                        <div
                            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-1000 ease-out relative"
                            style={{ width: `${day.progress || 0}%` }}
                        >
                            <div className="absolute inset-0 bg-white/30 animate-pulse" />
                        </div>
                    </div>
                </div>

                {/* Take Assessment Button */}
                <div className="px-6 py-4">
                    <button
                        onClick={() => navigate(`/roadmap/${roadmapId}/day/${dayNumber}/assessment`)}
                        className="group w-full py-4 px-6 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:shadow-emerald-500/30 transition-all transform hover:scale-[1.02] flex items-center justify-between"
                    >
                        <div className="flex items-center gap-3">
                            <span className="text-xl group-hover:rotate-12 transition-transform duration-300">📝</span>
                            <div className="text-left">
                                <div className="text-sm font-bold opacity-90">Daily Quiz</div>
                                <div className="text-xs font-medium opacity-75">Unlock next day</div>
                            </div>
                        </div>
                        <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center group-hover:translate-x-1 transition-transform">
                            <ChevronRight size={16} />
                        </div>
                    </button>
                </div>

                {/* Tasks List */}
                <div className="flex-1 overflow-y-auto px-6 py-2 space-y-3 custom-scrollbar">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2 mb-2">
                        Today's Tasks
                    </h3>
                    <div className="space-y-3 pb-6">

                        {day.tasks.map((task, idx) => {
                            const completion = getTaskCompletion(task);
                            const isSelected = selectedTask?.task_id === task.task_id;
                            const isComplete = completion.total > 0 && completion.completed === completion.total;

                            return (
                                <button
                                    key={task.task_id || idx}
                                    onClick={() => {
                                        setSelectedTask(task);
                                        if (task.type === 'video') setActiveTab('video');
                                        else if (task.type === 'article') setActiveTab('article');
                                        else setActiveTab('exercise');
                                    }}
                                    className={`
                                        w-full text-left p-4 rounded-xl transition-all duration-300 relative overflow-hidden group
                                        ${isSelected
                                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30 ring-2 ring-blue-500 ring-offset-2'
                                            : 'bg-white hover:bg-gray-50 border border-gray-100 hover:border-gray-200 shadow-sm hover:shadow-md'
                                        }
                                    `}
                                >
                                    <div className="flex items-start gap-3 relative z-10">
                                        <div className={`
                                            p-2 rounded-lg backdrop-blur-sm transition-colors
                                            ${isSelected 
                                                ? 'bg-white/20 text-white' 
                                                : isComplete 
                                                    ? 'bg-green-100 text-green-600' 
                                                    : 'bg-gray-100 text-gray-500 group-hover:bg-white group-hover:text-blue-600 group-hover:shadow-sm'
                                            }
                                        `}>
                                            {isComplete ? <CheckCircle size={18} /> : getTaskIcon(task.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className={`font-bold truncate text-sm mb-1 ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                                                {task.title}
                                            </h4>
                                            <div className={`flex items-center gap-2 text-xs ${isSelected ? 'text-blue-100' : 'text-gray-400'}`}>
                                                <span className="capitalize font-medium tracking-wide">{task.type}</span>
                                                {task.estimated_time_minutes && (
                                                    <>
                                                        <span className="opacity-50">•</span>
                                                        <span className="flex items-center gap-1">
                                                            <Clock size={10} />
                                                            {task.estimated_time_minutes}m
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                            {completion.total > 0 && (
                                                <div className="mt-3 flex items-center gap-2">
                                                    <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${isSelected ? 'bg-black/20' : 'bg-gray-100'}`}>
                                                        <div
                                                            className={`h-full transition-all duration-500 ${isSelected ? 'bg-white' : 'bg-green-500'}`}
                                                            style={{ width: `${(completion.completed / completion.total) * 100}%` }}
                                                        />
                                                    </div>
                                                    <span className={`text-[10px] font-bold ${isSelected ? 'text-blue-100' : 'text-gray-400'}`}>
                                                        {completion.completed}/{completion.total}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Day Navigation */}
                <div className="p-6 border-t border-gray-100 bg-gray-50/50 backdrop-blur-sm flex gap-3">
                    <button
                        onClick={() => navigate(`/roadmap/${roadmapId}/day/${parseInt(dayNumber!) - 1}`)}
                        disabled={parseInt(dayNumber!) <= 1}
                        className="flex-1 py-3 px-4 bg-white border border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
                    >
                        ← Prev
                    </button>
                    <button
                        onClick={() => navigate(`/roadmap/${roadmapId}/day/${parseInt(dayNumber!) + 1}`)}
                        disabled={parseInt(dayNumber!) >= (roadmapInfo?.total_days || 10)}
                        className="flex-1 py-3 px-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-black shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
                    >
                        Next →
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto w-full h-screen scroll-smooth">
                {selectedTask ? (
                    <div className="max-w-5xl mx-auto p-8 lg:p-12 pb-24">
                        {/* Task Header */}
                        <div className="mb-10 animate-fade-in-up">
                            <h2 className="text-4xl font-black text-gray-900 mb-4 leading-tight tracking-tight">
                                {selectedTask.title}
                            </h2>
                            {selectedTask.description && (
                                <p className="text-gray-600 text-xl leading-relaxed max-w-3xl">
                                    {selectedTask.description}
                                </p>
                            )}
                        </div>

                        {/* Resource Tabs */}
                        <div className="flex gap-3 mb-8 p-1.5 bg-white/60 backdrop-blur-sm border border-white/50 rounded-2xl w-fit shadow-sm">
                            {(['video', 'article', 'exercise'] as ResourceTab[]).map(tab => {
                                const isActive = activeTab === tab;
                                const hasResources = selectedTask.type === tab ||
                                    (tab === 'exercise' && selectedTask.type === 'project');

                                if (!hasResources && selectedTask.resources.length === 0) return null;

                                return (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`
                                            flex items-center gap-2.5 px-6 py-3 rounded-xl font-bold transition-all relative overflow-hidden
                                            ${isActive
                                                ? 'text-white shadow-lg transform scale-100'
                                                : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
                                            }
                                        `}
                                    >
                                        {isActive && (
                                            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600" />
                                        )}
                                        <div className="relative z-10 flex items-center gap-2">
                                            {tab === 'video' && <Video size={18} strokeWidth={2.5} />}
                                            {tab === 'article' && <BookOpen size={18} strokeWidth={2.5} />}
                                            {tab === 'exercise' && <Code2 size={18} strokeWidth={2.5} />}
                                            <span className="capitalize tracking-wide">{tab}</span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>


                        {/* Resource Content */}
                        <div className="space-y-6">
                            {selectedTask.resources.map((resource, idx) => {
                                const resourceId = resource.id || `res_${idx + 1}`;
                                const isCompleting = completingResource === resourceId;

                                // Render based on task type (resources inherit task type)
                                if (activeTab === 'video' && selectedTask.type === 'video') {
                                    return (
                                        <VideoPlayer
                                            key={resourceId}
                                            title={resource.title}
                                            url={resource.url}
                                            platform={resource.platform}
                                            completed={resource.completed}
                                            onComplete={() => handleResourceComplete(selectedTask.task_id, resourceId)}
                                            isLoading={isCompleting}
                                        />
                                    );
                                }

                                if (activeTab === 'article' && selectedTask.type === 'article') {
                                    return (
                                        <ArticleRenderer
                                            key={resourceId}
                                            title={resource.title}
                                            url={resource.url}
                                            platform={resource.platform}
                                            description={resource.description}
                                            completed={resource.completed}
                                            onComplete={() => handleResourceComplete(selectedTask.task_id, resourceId)}
                                            isLoading={isCompleting}
                                        />
                                    );
                                }

                                if (activeTab === 'exercise' && (selectedTask.type === 'exercise' || selectedTask.type === 'project')) {
                                    // Route to appropriate component based on career domain
                                    if (isWritingExercise(roadmapInfo?.career_domain)) {
                                        return (
                                            <TextExercise
                                                key={resourceId}
                                                title={resource.title}
                                                description={resource.description || selectedTask.description}
                                                placeholder="Write your response here. Take your time to think through each point carefully..."
                                                completed={resource.completed}
                                                onComplete={() => handleResourceComplete(selectedTask.task_id, resourceId)}
                                                isLoading={isCompleting}
                                            />
                                        );
                                    }
                                    // Default to CodeEditor for technical domains
                                    const codeLanguage = getProgrammingLanguage(roadmapInfo?.career_domain);
                                    return (
                                        <CodeEditor
                                            key={resourceId}
                                            title={resource.title}
                                            description={resource.description || selectedTask.description}
                                            language={codeLanguage}
                                            allowLanguageSwitch={true}
                                            completed={resource.completed}
                                            onComplete={() => handleResourceComplete(selectedTask.task_id, resourceId)}
                                            isLoading={isCompleting}
                                        />
                                    );
                                }

                                return null;
                            })}

                            {/* Empty state for tab */}
                            {selectedTask.resources.length === 0 && (
                                <div className="bg-gray-50 rounded-2xl p-12 text-center">
                                    <div className="max-w-md mx-auto">
                                        {activeTab === 'video' && <Video size={48} className="mx-auto text-gray-400 mb-4" />}
                                        {activeTab === 'article' && <BookOpen size={48} className="mx-auto text-gray-400 mb-4" />}
                                        {activeTab === 'exercise' && <Code2 size={48} className="mx-auto text-gray-400 mb-4" />}
                                        <h3 className="text-lg font-semibold text-gray-700 mb-2">
                                            No {activeTab} resources
                                        </h3>
                                        <p className="text-gray-500">
                                            This task doesn't have any {activeTab} content. Try another tab!
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center text-gray-500">
                            <BookOpen size={48} className="mx-auto mb-4 opacity-50" />
                            <p>Select a task from the sidebar to get started</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DailyTaskPlayer;
