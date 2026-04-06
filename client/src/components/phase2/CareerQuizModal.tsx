import React, { useState, useEffect } from 'react';
import type { Quiz, QuizSubmitResponse } from '../../services/careerRoadmapApi';
import { submitQuiz, getPhaseColor } from '../../services/careerRoadmapApi';

interface CareerQuizModalProps {
    isOpen: boolean;
    onClose: () => void;
    quiz: Quiz;
    phaseNumber: number;
    onQuizComplete: (result: QuizSubmitResponse) => void;
}

const CareerQuizModal: React.FC<CareerQuizModalProps> = ({
    isOpen,
    onClose,
    quiz,
    phaseNumber,
    onQuizComplete
}) => {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState<(number | null)[]>([]);
    const [showResults, setShowResults] = useState(false);
    const [result, setResult] = useState<QuizSubmitResponse | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(quiz.questions.length * 60); // 1 min per question

    const colors = getPhaseColor(phaseNumber);

    // Initialize answers array
    useEffect(() => {
        if (isOpen) {
            setAnswers(new Array(quiz.questions.length).fill(null));
            setCurrentQuestion(0);
            setShowResults(false);
            setResult(null);
            setTimeRemaining(quiz.questions.length * 60);
        }
    }, [isOpen, quiz.questions.length]);

    // Timer countdown
    useEffect(() => {
        if (!isOpen || showResults || timeRemaining <= 0) return;

        const timer = setInterval(() => {
            setTimeRemaining(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isOpen, showResults]);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleAnswerSelect = (optionIndex: number) => {
        const newAnswers = [...answers];
        newAnswers[currentQuestion] = optionIndex;
        setAnswers(newAnswers);
    };

    const handleSubmit = async () => {
        if (isSubmitting) return;
        
        setIsSubmitting(true);
        try {
            // Replace null answers with -1 (unanswered)
            const finalAnswers = answers.map(a => a ?? -1);
            const quizResult = await submitQuiz({
                phaseIndex: phaseNumber - 1,  // Convert to 0-based
                answers: finalAnswers,
                timeTakenSeconds: (quiz.questions.length * 60) - timeRemaining
            });
            setResult(quizResult);
            setShowResults(true);
            onQuizComplete(quizResult);
        } catch (error) {
            console.error('Failed to submit quiz:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const question = quiz.questions[currentQuestion];
    const answeredCount = answers.filter(a => a !== null).length;
    const isLastQuestion = currentQuestion === quiz.questions.length - 1;

    // Guard against empty quiz
    if (!isOpen) return null;
    if (!quiz.questions || quiz.questions.length === 0) {
        return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-2xl p-8 max-w-md text-center">
                    <div className="text-4xl mb-4">📝</div>
                    <h3 className="text-xl font-bold mb-2">No Quiz Available</h3>
                    <p className="text-gray-600 mb-6">This phase quiz is not ready yet.</p>
                    <button onClick={onClose} className="px-6 py-2 bg-indigo-600 text-white rounded-lg">
                        Close
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl">
                {/* Header */}
                <div className={`${colors.bg} text-white p-6`}>
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-xl font-bold">{quiz.title}</h2>
                            <p className="text-white/80 text-sm">Phase {phaseNumber} Assessment</p>
                        </div>
                        {!showResults && (
                            <div className="flex items-center gap-4">
                                <div className={`px-4 py-2 rounded-lg font-mono font-bold ${timeRemaining < 60 ? 'bg-red-500' : 'bg-white/20'}`}>
                                    ⏱ {formatTime(timeRemaining)}
                                </div>
                                <button
                                    onClick={onClose}
                                    className="text-white/80 hover:text-white transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        )}
                    </div>
                    
                    {/* Progress */}
                    {!showResults && (
                        <div className="mt-4">
                            <div className="flex justify-between text-sm mb-2">
                                <span>Question {currentQuestion + 1} of {quiz.questions.length}</span>
                                <span>{answeredCount} answered</span>
                            </div>
                            <div className="flex gap-1">
                                {quiz.questions.map((_, idx) => (
                                    <div 
                                        key={idx}
                                        className={`h-2 flex-1 rounded-full transition-colors cursor-pointer ${
                                            idx === currentQuestion ? 'bg-white' :
                                            answers[idx] !== null ? 'bg-white/60' : 'bg-white/20'
                                        }`}
                                        onClick={() => setCurrentQuestion(idx)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                    {!showResults ? (
                        <>
                            {/* Question */}
                            <div className="mb-6">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                                        question.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                                        question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                        'bg-red-100 text-red-700'
                                    }`}>
                                        {question.difficulty}
                                    </span>
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900">{question.question}</h3>
                            </div>

                            {/* Options */}
                            <div className="space-y-3">
                                {question.options.map((option, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleAnswerSelect(idx)}
                                        className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                                            answers[currentQuestion] === idx
                                                ? `${colors.border} ${colors.bg.replace('bg-', 'bg-')}/10`
                                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                                                answers[currentQuestion] === idx
                                                    ? `${colors.bg} text-white`
                                                    : 'bg-gray-200 text-gray-600'
                                            }`}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span className="text-gray-800">{option}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        /* Results */
                        <div className="text-center py-6">
                            <div className={`text-6xl mb-4 ${result?.passed ? '' : ''}`}>
                                {result?.passed ? '🎉' : '📚'}
                            </div>
                            <h3 className={`text-3xl font-bold mb-2 ${result?.passed ? 'text-green-600' : 'text-red-600'}`}>
                                {result?.passed ? 'Congratulations!' : 'Keep Learning!'}
                            </h3>
                            <p className="text-gray-600 mb-6">
                                {result?.passed 
                                    ? 'You passed the quiz and can now proceed to the capstone project!' 
                                    : 'Review the material and try again when you\'re ready.'}
                            </p>

                            {/* Score Card */}
                            <div className="bg-gray-50 rounded-xl p-6 mb-6 max-w-md mx-auto">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="text-center">
                                        <div className={`text-4xl font-bold ${result?.passed ? 'text-green-600' : 'text-red-600'}`}>
                                            {result?.attempt?.score}%
                                        </div>
                                        <div className="text-sm text-gray-500">Your Score</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-4xl font-bold text-gray-700">
                                            {quiz.passingScore}%
                                        </div>
                                        <div className="text-sm text-gray-500">Passing Score</div>
                                    </div>
                                </div>
                                <div className="mt-4 pt-4 border-t">
                                    <div className="flex justify-center gap-6">
                                        <div>
                                            <span className="text-2xl font-bold text-green-600">{result?.correctCount}</span>
                                            <span className="text-gray-500 ml-1">correct</span>
                                        </div>
                                        <div>
                                            <span className="text-2xl font-bold text-red-600">
                                                {(result?.totalQuestions || 0) - (result?.correctCount || 0)}
                                            </span>
                                            <span className="text-gray-500 ml-1">incorrect</span>
                                        </div>
                                    </div>
                                </div>
                                {result?.passed && (
                                    <div className="mt-4 pt-4 border-t text-center">
                                        <span className="text-xl font-bold text-purple-600">+200 XP</span>
                                        <span className="text-gray-500 ml-2">earned</span>
                                    </div>
                                )}
                            </div>

                            {/* Question Review */}
                            <div className="text-left">
                                <h4 className="font-semibold text-gray-900 mb-4">Question Review:</h4>
                                <div className="space-y-3 max-h-60 overflow-y-auto">
                                    {(result?.attempt?.answers || []).map((ans, idx) => (
                                        <div 
                                            key={idx}
                                            className={`p-4 rounded-lg border ${ans.correct ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <span className="text-xl">{ans.correct ? '✅' : '❌'}</span>
                                                <div>
                                                    <p className="font-medium text-gray-900 mb-1">
                                                        Q{idx + 1}: {quiz.questions[idx]?.question || 'Question'}
                                                    </p>
                                                    {!ans.correct && quiz.questions[idx]?.explanation && (
                                                        <p className="text-sm text-gray-600">{quiz.questions[idx].explanation}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t p-4 bg-gray-50">
                    {!showResults ? (
                        <div className="flex justify-between">
                            <button
                                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                                disabled={currentQuestion === 0}
                                className="px-6 py-2 rounded-lg font-medium text-gray-600 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                ← Previous
                            </button>
                            <div className="flex gap-3">
                                {isLastQuestion ? (
                                    <button
                                        onClick={handleSubmit}
                                        disabled={isSubmitting || answeredCount === 0}
                                        className={`px-8 py-2 rounded-lg font-medium text-white transition-colors ${
                                            isSubmitting || answeredCount === 0
                                                ? 'bg-gray-400 cursor-not-allowed'
                                                : `${colors.bg} hover:opacity-90`
                                        }`}
                                    >
                                        {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => setCurrentQuestion(Math.min(quiz.questions.length - 1, currentQuestion + 1))}
                                        className={`px-6 py-2 rounded-lg font-medium text-white ${colors.bg} hover:opacity-90 transition-colors`}
                                    >
                                        Next →
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex justify-center">
                            <button
                                onClick={onClose}
                                className={`px-8 py-3 rounded-lg font-medium text-white ${colors.bg} hover:opacity-90 transition-colors`}
                            >
                                {result?.passed ? 'Continue to Capstone' : 'Close & Review'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CareerQuizModal;
