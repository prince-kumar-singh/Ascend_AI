import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
    ArrowLeft,
    Code2,
    Filter,
    Trophy,
    Clock,
    CheckCircle,
    Loader2,
    Star,
    Zap,
    Search,
    Play
} from 'lucide-react';
import CodeChallengeEditor from '../../components/phase2/CodeChallengeEditor';
import { sampleChallenges, getChallengeById } from '../../data/codeChallenges';
import type { CodeChallenge, ValidationResult, ChallengeDifficulty, ChallengeLanguage } from '../../types/phase2/codeChallenge.types';

type ViewMode = 'list' | 'challenge';

const CodeChallengePage: React.FC = () => {
    const { challengeId } = useParams<{ challengeId?: string }>();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    // View state
    const [viewMode, setViewMode] = useState<ViewMode>(challengeId ? 'challenge' : 'list');
    const [selectedChallenge, setSelectedChallenge] = useState<CodeChallenge | null>(null);
    
    // Filter state
    const [languageFilter, setLanguageFilter] = useState<ChallengeLanguage | 'all'>('all');
    const [difficultyFilter, setDifficultyFilter] = useState<ChallengeDifficulty | 'all'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    
    // Progress tracking (would be from backend in production)
    const [completedChallenges, setCompletedChallenges] = useState<Set<string>>(new Set());
    const [savedCode, setSavedCode] = useState<Record<string, string>>({});

    // Load challenge if ID is in URL
    useEffect(() => {
        if (challengeId) {
            const challenge = getChallengeById(challengeId);
            if (challenge) {
                setSelectedChallenge(challenge);
                setViewMode('challenge');
            } else {
                navigate('/code-challenges');
            }
        } else {
            setViewMode('list');
            setSelectedChallenge(null);
        }
    }, [challengeId, navigate]);

    // Apply filters from URL
    useEffect(() => {
        const lang = searchParams.get('language');
        const diff = searchParams.get('difficulty');
        if (lang === 'javascript' || lang === 'python') setLanguageFilter(lang);
        if (diff === 'beginner' || diff === 'intermediate' || diff === 'advanced') setDifficultyFilter(diff);
    }, [searchParams]);

    // Filter challenges
    const filteredChallenges = sampleChallenges.filter(c => {
        if (languageFilter !== 'all' && c.language !== languageFilter) return false;
        if (difficultyFilter !== 'all' && c.difficulty !== difficultyFilter) return false;
        
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                c.title.toLowerCase().includes(query) ||
                c.description.toLowerCase().includes(query) ||
                c.topics.some(t => t.toLowerCase().includes(query))
            );
        }
        
        return true;
    });

    // Handle challenge selection
    const selectChallenge = (challenge: CodeChallenge) => {
        navigate(`/code-challenges/${challenge.id}`);
    };

    // Handle challenge completion
    const handleComplete = (passed: boolean, code: string, _results: ValidationResult) => {
        if (passed && selectedChallenge) {
            setCompletedChallenges(prev => new Set([...prev, selectedChallenge.id]));
        }
        setSavedCode(prev => ({
            ...prev,
            [selectedChallenge!.id]: code
        }));
    };

    // Handle code progress save
    const handleProgress = (code: string) => {
        if (selectedChallenge) {
            setSavedCode(prev => ({
                ...prev,
                [selectedChallenge.id]: code
            }));
        }
    };

    // Back to list
    const goToList = () => {
        navigate('/code-challenges');
    };

    // Update filter in URL
    const updateFilter = (type: 'language' | 'difficulty', value: string) => {
        const newParams = new URLSearchParams(searchParams);
        if (value === 'all') {
            newParams.delete(type);
        } else {
            newParams.set(type, value);
        }
        setSearchParams(newParams);
        
        if (type === 'language') setLanguageFilter(value as ChallengeLanguage | 'all');
        if (type === 'difficulty') setDifficultyFilter(value as ChallengeDifficulty | 'all');
    };

    // Difficulty color helper
    const getDifficultyColor = (diff: ChallengeDifficulty) => {
        switch (diff) {
            case 'beginner': return 'text-green-600 bg-green-100';
            case 'intermediate': return 'text-yellow-600 bg-yellow-100';
            case 'advanced': return 'text-red-600 bg-red-100';
        }
    };

    // Challenge List View
    if (viewMode === 'list') {
        return (
            <div className="min-h-screen bg-gray-50 pt-28">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900 text-white rounded-b-[40px] shadow-lg mb-10 -mt-8 pt-8">
                    <div className="max-w-7xl mx-auto px-4 py-12">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-white/10 rounded-xl">
                                <Code2 size={32} />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold">Code Challenges</h1>
                                <p className="text-indigo-200 mt-1">
                                    Practice coding with real problems and instant feedback
                                </p>
                            </div>
                        </div>
                        
                        {/* Stats */}
                        <div className="flex gap-6 mt-6">
                            <div className="flex items-center gap-2">
                                <Trophy size={20} className="text-amber-400" />
                                <span className="text-indigo-100 font-medium">
                                    {completedChallenges.size} Solved
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Zap size={20} className="text-yellow-400" />
                                <span className="text-indigo-100 font-medium">
                                    {sampleChallenges.filter(c => completedChallenges.has(c.id)).reduce((acc, c) => acc + (c.points || 0), 0)} XP
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5 mb-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4 flex-wrap">
                                <div className="flex items-center gap-2 text-gray-700 font-semibold">
                                    <Filter size={20} className="text-indigo-600" />
                                    <span>Filter By:</span>
                                </div>
                                
                                {/* Language Filter */}
                                <div className="flex bg-gray-100 rounded-lg p-1">
                                    {(['all', 'javascript', 'python'] as const).map((lang) => (
                                        <button
                                            key={lang}
                                            onClick={() => updateFilter('language', lang)}
                                            className={`
                                                px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                                                ${languageFilter === lang 
                                                    ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5' 
                                                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'}
                                            `}
                                        >
                                            {lang === 'all' ? 'All' : 
                                             lang === 'javascript' ? '⚡ JS' : '🐍 Python'}
                                        </button>
                                    ))}
                                </div>
                                
                                {/* Difficulty Filter */}
                                <div className="flex bg-gray-100 rounded-lg p-1">
                                    {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((diff) => (
                                        <button
                                            key={diff}
                                            onClick={() => updateFilter('difficulty', diff)}
                                            className={`
                                                px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                                                ${difficultyFilter === diff 
                                                    ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5' 
                                                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'}
                                            `}
                                        >
                                            {diff === 'all' ? 'All Levels' : diff.charAt(0).toUpperCase() + diff.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Search Bar */}
                            <div className="relative w-full md:w-64 group">
                                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Search challenges..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all text-sm"
                                />
                            </div>
                        </div>
                    </div>
                    
                    {/* Featured / Recommended (if search is empty) */}
                    {!searchQuery && languageFilter === 'all' && difficultyFilter === 'all' && (
                        <div className="mb-8 p-6 bg-linear-to-r from-blue-600 to-indigo-700 rounded-2xl text-white shadow-lg relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                            <div className="relative z-10">
                                <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider mb-3 backdrop-blur-sm">
                                    Featured Challenge
                                </span>
                                <h2 className="text-2xl font-bold mb-2">Mastering Arrays: Two Sum</h2>
                                <p className="text-blue-100 max-w-xl mb-6">
                                    Start your journey with the classic Two Sum problem. Learn how to use Hash Maps to optimize your solution from O(n²) to O(n).
                                </p>
                                <button 
                                    onClick={() => navigate('/code-challenges/js-two-sum')}
                                    className="px-6 py-3 bg-white text-indigo-700 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg flex items-center gap-2"
                                >
                                    <Play size={18} fill="currentColor" />
                                    Start Solving
                                </button>
                            </div>
                        </div>
                    )}
                    
                    {/* Challenge Grid */}
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {filteredChallenges.map((challenge) => {
                            const isCompleted = completedChallenges.has(challenge.id);
                            return (
                                <div
                                    key={challenge.id}
                                    onClick={() => selectChallenge(challenge)}
                                    className={`
                                        group relative bg-white rounded-2xl p-6 cursor-pointer
                                        border transition-all duration-300 hover:-translate-y-1
                                        ${isCompleted 
                                            ? 'border-green-200 shadow-sm' 
                                            : 'border-gray-100 shadow-sm hover:shadow-xl hover:border-indigo-200'}
                                    `}
                                >
                                    {/* Status Badge */}
                                    {isCompleted && (
                                        <div className="absolute top-4 right-4">
                                            <div className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                                                <CheckCircle size={12} />
                                                SOLVED
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-50 group-hover:bg-indigo-50 group-hover:scale-110 transition-all duration-300">
                                            <span className="text-2xl">
                                                {challenge.language === 'javascript' ? '⚡' : '🐍'}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors mb-2">
                                        {challenge.title}
                                    </h3>
                                    
                                    <p className="text-sm text-gray-500 mb-6 line-clamp-2 h-10">
                                        {challenge.description}
                                    </p>
                                    
                                    {/* Stats Row */}
                                    <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                                        <div className="flex items-center gap-3">
                                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getDifficultyColor(challenge.difficulty)}`}>
                                                {challenge.difficulty.toUpperCase()}
                                            </span>
                                            <span className="flex items-center gap-1 text-xs text-gray-500 font-medium">
                                                <Clock size={12} className="text-gray-400" />
                                                {challenge.estimatedTime || 15}m
                                            </span>
                                        </div>
                                        
                                        <div className="flex items-center gap-1 text-xs font-bold text-amber-500 bg-amber-50 px-2 py-1 rounded-lg">
                                            <Star size={12} className="fill-amber-500" />
                                            {challenge.points} XP
                                        </div>
                                    </div>

                                    {/* Topics */}
                                    <div className="flex flex-wrap gap-1 mt-3">
                                        {challenge.topics.slice(0, 3).map((topic) => (
                                            <span
                                                key={topic}
                                                className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
                                            >
                                                {topic}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    
                    {filteredChallenges.length === 0 && (
                        <div className="text-center py-12">
                            <Code2 size={48} className="mx-auto text-gray-300 mb-4" />
                            <h3 className="text-xl font-semibold text-gray-600 mb-2">
                                No challenges found
                            </h3>
                            <p className="text-gray-500">
                                Try adjusting your filters
                            </p>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Challenge View
    if (!selectedChallenge) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 pt-28">
            {/* Navigation */}
            <div className="bg-white border-b sticky top-[100px] z-20 shadow-sm transition-all">
                <div className="max-w-7xl mx-auto px-4 py-3">
                    <button
                        onClick={goToList}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                        <ArrowLeft size={20} />
                        <span>Back to Challenges</span>
                    </button>
                </div>
            </div>
            
            {/* Challenge Editor */}
            <div className="max-w-7xl mx-auto px-4 py-6">
                <CodeChallengeEditor
                    challenge={selectedChallenge}
                    onComplete={handleComplete}
                    onProgress={handleProgress}
                    initialCode={savedCode[selectedChallenge.id]}
                />
            </div>
        </div>
    );
};

export default CodeChallengePage;
