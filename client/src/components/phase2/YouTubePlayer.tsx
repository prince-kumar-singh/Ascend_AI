import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    updateVideoProgress,
    getVideoProgress,
    addVideoBookmark,
    deleteBookmark,
    extractYouTubeVideoId,
    formatTimestamp,
    type VideoProgress,
    type VideoBookmark
} from '../../services/careerRoadmapApi';

// Extend Window interface to include YouTube API
declare global {
    interface Window {
        YT: any;
        onYouTubeIframeAPIReady: () => void;
    }
}

interface YouTubePlayerProps {
    videoUrl: string;
    resourceTitle: string;
    phaseIndex: number;
    stepIndex: number;
    resourceIndex: number;
    onClose: () => void;
    onComplete?: () => void;
}

const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
    videoUrl,
    resourceTitle,
    phaseIndex,
    stepIndex,
    resourceIndex,
    onClose,
    onComplete
}) => {
    const playerRef = useRef<any>(null);
    const playerContainerRef = useRef<HTMLDivElement>(null);
    const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    
    const [isPlayerReady, setIsPlayerReady] = useState(false);
    const [, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [progress, setProgress] = useState<VideoProgress | null>(null);
    const [bookmarks, setBookmarks] = useState<VideoBookmark[]>([]);
    const [isAddingBookmark, setIsAddingBookmark] = useState(false);
    const [bookmarkNote, setBookmarkNote] = useState('');
    const [showBookmarkForm, setShowBookmarkForm] = useState(false);
    const [, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const videoId = extractYouTubeVideoId(videoUrl);

    // Load YouTube IFrame API
    useEffect(() => {
        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
        }

        const initPlayer = () => {
            if (window.YT && window.YT.Player && videoId) {
                playerRef.current = new window.YT.Player('youtube-player', {
                    videoId: videoId,
                    playerVars: {
                        autoplay: 0,
                        modestbranding: 1,
                        rel: 0,
                        enablejsapi: 1
                    },
                    events: {
                        onReady: handlePlayerReady,
                        onStateChange: handleStateChange
                    }
                });
            }
        };

        if (window.YT && window.YT.Player) {
            initPlayer();
        } else {
            window.onYouTubeIframeAPIReady = initPlayer;
        }

        return () => {
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
            }
            if (playerRef.current && playerRef.current.destroy) {
                playerRef.current.destroy();
            }
        };
    }, [videoId]);

    // Fetch existing video progress
    useEffect(() => {
        const fetchProgress = async () => {
            try {
                setLoading(true);
                const data = await getVideoProgress(phaseIndex, stepIndex, resourceIndex);
                setProgress(data.videoProgress);
                setBookmarks(data.videoProgress.bookmarks || []);
                
                // Set initial position for auto-resume
                if (data.videoProgress.watchedSeconds > 0) {
                    setCurrentTime(data.videoProgress.watchedSeconds);
                }
            } catch (err) {
                console.error('Failed to fetch video progress:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();
    }, [phaseIndex, stepIndex, resourceIndex]);

    const handlePlayerReady = useCallback((event: any) => {
        setIsPlayerReady(true);
        const player = event.target;
        setDuration(player.getDuration());
        
        // Auto-resume to last watched position
        if (progress?.watchedSeconds && progress.watchedSeconds > 5) {
            player.seekTo(progress.watchedSeconds, true);
        }
    }, [progress]);

    const handleStateChange = useCallback((event: any) => {
        const state = event.data;
        
        // YT.PlayerState: PLAYING = 1, PAUSED = 2, ENDED = 0
        if (state === 1) {
            setIsPlaying(true);
            startProgressTracking();
        } else {
            setIsPlaying(false);
            if (progressIntervalRef.current) {
                clearInterval(progressIntervalRef.current);
            }
            
            // Save progress when paused or ended
            saveProgress();
            
            // Check if video ended
            if (state === 0 && onComplete) {
                onComplete();
            }
        }
    }, []);

    const startProgressTracking = () => {
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
        }

        progressIntervalRef.current = setInterval(() => {
            if (playerRef.current && playerRef.current.getCurrentTime) {
                const time = playerRef.current.getCurrentTime();
                setCurrentTime(time);
            }
        }, 1000);
    };

    const saveProgress = async () => {
        if (!playerRef.current || !isPlayerReady) return;
        
        try {
            const currentSeconds = playerRef.current.getCurrentTime();
            const totalSeconds = playerRef.current.getDuration();
            
            const result = await updateVideoProgress({
                phaseIndex,
                stepIndex,
                resourceIndex,
                watchedSeconds: Math.floor(currentSeconds),
                totalDuration: Math.floor(totalSeconds)
            });
            
            setProgress(result.videoProgress);
            
            if (result.completed && onComplete) {
                onComplete();
            }
        } catch (err) {
            console.error('Failed to save progress:', err);
        }
    };

    const seekToTime = (seconds: number) => {
        if (playerRef.current && playerRef.current.seekTo) {
            playerRef.current.seekTo(seconds, true);
            setCurrentTime(seconds);
        }
    };

    const handleAddBookmark = async () => {
        if (!bookmarkNote.trim()) return;
        
        setIsAddingBookmark(true);
        try {
            const result = await addVideoBookmark({
                phaseIndex,
                stepIndex,
                resourceIndex,
                timestamp: Math.floor(currentTime),
                note: bookmarkNote.trim()
            });
            setBookmarks(result.bookmarks);
            setBookmarkNote('');
            setShowBookmarkForm(false);
        } catch (err) {
            setError('Failed to add bookmark');
        } finally {
            setIsAddingBookmark(false);
        }
    };

    const handleDeleteBookmark = async (bookmarkId: string) => {
        try {
            const result = await deleteBookmark(bookmarkId, {
                phaseIndex,
                stepIndex,
                resourceIndex
            });
            setBookmarks(result.bookmarks);
        } catch (err) {
            setError('Failed to delete bookmark');
        }
    };

    const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

    if (!videoId) {
        return (
            <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl p-6 max-w-md">
                    <h3 className="text-lg font-semibold text-red-600 mb-2">Invalid Video URL</h3>
                    <p className="text-gray-600 mb-4">Could not extract YouTube video ID from the provided URL.</p>
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/90 z-50 flex flex-col">
            {/* Header */}
            <div className="bg-gray-900 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onClose}
                        className="text-white hover:text-gray-300 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                    <h2 className="text-white font-semibold truncate">{resourceTitle}</h2>
                </div>
                
                <div className="flex items-center gap-4">
                    {/* Progress indicator */}
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <span>{formatTimestamp(currentTime)}</span>
                        <span>/</span>
                        <span>{formatTimestamp(duration)}</span>
                        {progress?.percentWatched !== undefined && (
                            <span className="ml-2 px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded text-xs">
                                {progress.percentWatched}% watched
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Main content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Video Player */}
                <div className="flex-1 flex flex-col">
                    <div ref={playerContainerRef} className="flex-1 bg-black flex items-center justify-center">
                        <div id="youtube-player" className="w-full h-full max-w-4xl aspect-video mx-auto"></div>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="bg-gray-800 px-4 py-2">
                        <div 
                            className="h-2 bg-gray-700 rounded-full cursor-pointer relative"
                            onClick={(e) => {
                                const rect = e.currentTarget.getBoundingClientRect();
                                const percent = (e.clientX - rect.left) / rect.width;
                                seekToTime(percent * duration);
                            }}
                        >
                            <div 
                                className="h-full bg-red-500 rounded-full transition-all"
                                style={{ width: `${progressPercent}%` }}
                            />
                            {/* Bookmark markers on progress bar */}
                            {bookmarks.map((bookmark) => (
                                <div
                                    key={bookmark._id}
                                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-yellow-400 rounded-full cursor-pointer hover:scale-125 transition-transform"
                                    style={{ left: `${(bookmark.timestamp / duration) * 100}%` }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        seekToTime(bookmark.timestamp);
                                    }}
                                    title={`${formatTimestamp(bookmark.timestamp)}: ${bookmark.note}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bookmarks sidebar */}
                <div className="w-80 bg-gray-900 border-l border-gray-700 flex flex-col">
                    <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                        <h3 className="text-white font-semibold flex items-center gap-2">
                            <span>🔖</span> Bookmarks ({bookmarks.length})
                        </h3>
                        <button
                            onClick={() => setShowBookmarkForm(!showBookmarkForm)}
                            className="px-3 py-1 bg-emerald-500 text-white text-sm rounded-lg hover:bg-emerald-600 transition-colors"
                        >
                            + Add
                        </button>
                    </div>

                    {/* Add bookmark form */}
                    {showBookmarkForm && (
                        <div className="p-4 border-b border-gray-700 bg-gray-800">
                            <div className="text-gray-400 text-sm mb-2">
                                Timestamp: {formatTimestamp(currentTime)}
                            </div>
                            <textarea
                                value={bookmarkNote}
                                onChange={(e) => setBookmarkNote(e.target.value)}
                                placeholder="Add a note for this moment..."
                                className="w-full p-2 bg-gray-700 text-white rounded-lg text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                            <div className="flex gap-2 mt-2">
                                <button
                                    onClick={handleAddBookmark}
                                    disabled={isAddingBookmark || !bookmarkNote.trim()}
                                    className="flex-1 px-3 py-2 bg-emerald-500 text-white text-sm rounded-lg hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isAddingBookmark ? 'Saving...' : 'Save Bookmark'}
                                </button>
                                <button
                                    onClick={() => {
                                        setShowBookmarkForm(false);
                                        setBookmarkNote('');
                                    }}
                                    className="px-3 py-2 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-500 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Bookmarks list */}
                    <div className="flex-1 overflow-y-auto">
                        {bookmarks.length === 0 ? (
                            <div className="p-4 text-center text-gray-500">
                                <p className="text-4xl mb-2">📝</p>
                                <p className="text-sm">No bookmarks yet</p>
                                <p className="text-xs mt-1">Pause the video and add notes at important moments</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-700">
                                {bookmarks.map((bookmark) => (
                                    <div
                                        key={bookmark._id}
                                        className="p-3 hover:bg-gray-800 transition-colors cursor-pointer group"
                                        onClick={() => seekToTime(bookmark.timestamp)}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="text-emerald-400 text-sm font-mono mb-1">
                                                    {formatTimestamp(bookmark.timestamp)}
                                                </div>
                                                <p className="text-gray-300 text-sm">{bookmark.note}</p>
                                            </div>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteBookmark(bookmark._id);
                                                }}
                                                className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all ml-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Resume info */}
                    {progress?.lastWatchedAt && (
                        <div className="p-3 border-t border-gray-700 bg-gray-800/50">
                            <p className="text-gray-500 text-xs text-center">
                                Last watched: {new Date(progress.lastWatchedAt).toLocaleDateString()}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Error toast */}
            {error && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-red-500 text-white rounded-lg shadow-lg">
                    {error}
                    <button onClick={() => setError(null)} className="ml-3 font-bold">×</button>
                </div>
            )}
        </div>
    );
};

export default YouTubePlayer;
