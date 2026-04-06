import React, { useState } from 'react';
import type { CapstoneProject } from '../../services/careerRoadmapApi';
import { 
    submitCapstone, 
    completeCapstone, 
    getPhaseColor 
} from '../../services/careerRoadmapApi';

interface CareerCapstoneModalProps {
    isOpen: boolean;
    onClose: () => void;
    capstone: CapstoneProject;
    phaseNumber: number;
    onCapstoneUpdate: () => void;
}

const CareerCapstoneModal: React.FC<CareerCapstoneModalProps> = ({
    isOpen,
    onClose,
    capstone,
    phaseNumber,
    onCapstoneUpdate
}) => {
    const [submissionUrl, setSubmissionUrl] = useState(capstone.submissionUrl || '');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showConfetti, setShowConfetti] = useState(false);

    const colors = getPhaseColor(phaseNumber);

    const handleSubmit = async () => {
        if (!submissionUrl.trim()) {
            setError('Please provide a submission URL');
            return;
        }

        // Basic URL validation
        try {
            new URL(submissionUrl);
        } catch {
            setError('Please provide a valid URL');
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            await submitCapstone({
                phaseIndex: phaseNumber - 1,  // Convert to 0-based
                repositoryUrl: submissionUrl.trim(),
                notes: notes.trim() || undefined
            });
            onCapstoneUpdate();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to submit capstone');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleComplete = async () => {
        setIsSubmitting(true);
        setError(null);

        try {
            await completeCapstone(phaseNumber - 1);  // Convert to 0-based
            setShowConfetti(true);
            setTimeout(() => {
                onCapstoneUpdate();
                onClose();
            }, 2000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to complete capstone');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl">
                {/* Confetti Animation */}
                {showConfetti && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
                        {[...Array(50)].map((_, i) => (
                            <div
                                key={i}
                                className="absolute animate-bounce"
                                style={{
                                    left: `${Math.random() * 100}%`,
                                    top: `-${Math.random() * 20}%`,
                                    animationDelay: `${Math.random() * 2}s`,
                                    animationDuration: `${2 + Math.random() * 2}s`
                                }}
                            >
                                {['🎉', '⭐', '🏆', '✨', '🎊'][Math.floor(Math.random() * 5)]}
                            </div>
                        ))}
                    </div>
                )}

                {/* Header */}
                <div className={`${colors.bg} text-white p-6`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-2xl">🎯</span>
                                <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
                                    Phase {phaseNumber} Capstone
                                </span>
                            </div>
                            <h2 className="text-xl font-bold">{capstone.title}</h2>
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
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[60vh]">
                    {/* Status Badge */}
                    <div className="flex items-center gap-3 mb-6">
                        <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                            capstone.status === 'completed' ? 'bg-green-100 text-green-700' :
                            capstone.status === 'submitted' ? 'bg-yellow-100 text-yellow-700' :
                            capstone.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-100 text-gray-700'
                        }`}>
                            {capstone.status === 'completed' && '✅ Completed'}
                            {capstone.status === 'submitted' && '⏳ Under Review'}
                            {capstone.status === 'in_progress' && '🔄 In Progress'}
                            {(capstone.status === 'locked' || capstone.status === 'unlocked') && '📋 Ready to Start'}
                        </span>
                    </div>

                    {/* Description */}
                    <div className="mb-6">
                        <h3 className="font-semibold text-gray-900 mb-2">Project Description</h3>
                        <p className="text-gray-600">{capstone.description}</p>
                    </div>

                    {/* Requirements */}
                    <div className="mb-6">
                        <h3 className="font-semibold text-gray-900 mb-3">Requirements</h3>
                        <ul className="space-y-2">
                            {capstone.requirements.map((req, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-gray-600">
                                    <span className="text-green-500 mt-1">✓</span>
                                    <span>{req}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Deliverables */}
                    {capstone.deliverables && capstone.deliverables.length > 0 && (
                        <div className="mb-6">
                            <h3 className="font-semibold text-gray-900 mb-3">Expected Deliverables</h3>
                            <ul className="space-y-2">
                                {capstone.deliverables.map((del, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-gray-600">
                                        <span className="text-blue-500 mt-1">📦</span>
                                        <span>{del}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Submission Form - Show only if not completed */}
                    {capstone.status !== 'completed' && (
                        <div className="bg-gray-50 rounded-xl p-6">
                            <h3 className="font-semibold text-gray-900 mb-4">
                                {capstone.status === 'submitted' ? 'Your Submission' : 'Submit Your Project'}
                            </h3>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Project URL (GitHub, CodeSandbox, etc.)
                                    </label>
                                    <input
                                        type="url"
                                        value={submissionUrl}
                                        onChange={(e) => setSubmissionUrl(e.target.value)}
                                        placeholder="https://github.com/username/project"
                                        disabled={capstone.status === 'submitted'}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
                                    />
                                </div>

                                {capstone.status !== 'submitted' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Additional Notes (Optional)
                                        </label>
                                        <textarea
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            placeholder="Any notes about your implementation..."
                                            rows={3}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                        />
                                    </div>
                                )}

                                {error && (
                                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                                        {error}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Completed Message */}
                    {capstone.status === 'completed' && (
                        <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
                            <span className="text-4xl block mb-3">🏆</span>
                            <h3 className="text-xl font-bold text-green-700 mb-2">
                                Capstone Completed!
                            </h3>
                            <p className="text-green-600">
                                Congratulations! You've successfully completed this capstone project.
                            </p>
                            {capstone.feedbackNotes && (
                                <div className="mt-4 p-4 bg-white rounded-lg text-left">
                                    <h4 className="font-medium text-gray-900 mb-1">Feedback:</h4>
                                    <p className="text-gray-600 text-sm">{capstone.feedbackNotes}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t p-4 bg-gray-50">
                    <div className="flex justify-between items-center">
                        <button
                            onClick={onClose}
                            className="px-6 py-2 rounded-lg font-medium text-gray-600 hover:bg-gray-200 transition-colors"
                        >
                            {capstone.status === 'completed' ? 'Close' : 'Cancel'}
                        </button>

                        {(capstone.status === 'locked' || capstone.status === 'unlocked') && (
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting || !submissionUrl.trim()}
                                className={`px-6 py-2 rounded-lg font-medium text-white transition-colors ${
                                    isSubmitting || !submissionUrl.trim()
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : `${colors.bg} hover:opacity-90`
                                }`}
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit for Review'}
                            </button>
                        )}

                        {capstone.status === 'in_progress' && (
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting || !submissionUrl.trim()}
                                className={`px-6 py-2 rounded-lg font-medium text-white transition-colors ${
                                    isSubmitting || !submissionUrl.trim()
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : `${colors.bg} hover:opacity-90`
                                }`}
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit for Review'}
                            </button>
                        )}

                        {capstone.status === 'submitted' && (
                            <button
                                onClick={handleComplete}
                                disabled={isSubmitting}
                                className={`px-6 py-2 rounded-lg font-medium text-white transition-colors ${
                                    isSubmitting
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-green-600 hover:bg-green-700'
                                }`}
                            >
                                {isSubmitting ? 'Processing...' : 'Mark as Complete & Unlock Next Phase'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CareerCapstoneModal;
