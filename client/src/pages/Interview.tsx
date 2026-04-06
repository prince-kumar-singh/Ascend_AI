import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    interviewApi,
    type InterviewSession,
    type RoundFeedback,
    type CombinedFeedback,
    type TranscriptEntry,
} from "../services/interviewApi";

// ─────────────────────────────────────────────────────────────────────────────
// Types & Constants
// ─────────────────────────────────────────────────────────────────────────────

type Phase =
    | "intro"
    | "tech_ready"
    | "tech_interview"
    | "tech_results"
    | "hr_ready"
    | "hr_interview"
    | "hr_results"
    | "combined"
    | "error";

const SILENCE_TIMEOUT = 2800;   // ms of silence before auto-submit
const MAX_FOLLOW_UPS = 1;

// ─────────────────────────────────────────────────────────────────────────────
// Score Ring Component
// ─────────────────────────────────────────────────────────────────────────────
function ScoreRing({
    score,
    max = 10,
    size = 120,
    color,
    label,
}: {
    score: number;
    max?: number;
    size?: number;
    color: string;
    label: string;
}) {
    const r = 40;
    const circ = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(score / max, 1));
    const dash = pct * circ;

    return (
        <div className="flex flex-col items-center gap-2">
            <svg width={size} height={size} viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={r} fill="none" stroke="#ffffff15" strokeWidth="10" />
                <circle
                    cx="50"
                    cy="50"
                    r={r}
                    fill="none"
                    stroke={color}
                    strokeWidth="10"
                    strokeDasharray={`${dash} ${circ}`}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                    style={{ transition: "stroke-dasharray 1.2s ease" }}
                />
                <text x="50" y="46" textAnchor="middle" fill="white" fontSize="18" fontWeight="bold">
                    {score.toFixed(1)}
                </text>
                <text x="50" y="60" textAnchor="middle" fill="#9ca3af" fontSize="9">
                    / {max}
                </text>
            </svg>
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color }}>
                {label}
            </span>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Voice Interview Round Component
// ─────────────────────────────────────────────────────────────────────────────
function VoiceRound({
    questions,
    career,
    session,
    roundType,
    roundColor,
    roundLabel,
    onComplete,
}: {
    questions: string[];
    career: string;
    session: InterviewSession;
    roundType: "technical" | "hr";
    roundColor: string;
    roundLabel: string;
    onComplete: (transcript: TranscriptEntry[], feedback: RoundFeedback) => void;
}) {
    const qIdxKey = `pathai_qidx_${roundType}`;
    const [qIdx, setQIdx] = useState(() => {
        try { const v = sessionStorage.getItem(qIdxKey); return v ? parseInt(v, 10) : 0; } catch { return 0; }
    });
    const [status, setStatus] = useState<"intro" | "ready" | "speaking" | "waiting" | "listening" | "processing" | "transition" | "followup" | "done">("intro");
    const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
    const [followUpCount, setFollowUpCount] = useState(0);
    const [currentFollowUp, setCurrentFollowUp] = useState<string | null>(null);
    const [userAnswer, setUserAnswer] = useState("");
    const [generating, setGenerating] = useState(false);
    const [displayText, setDisplayText] = useState("");

    const mediaRef = useRef<MediaRecorder | null>(null);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const silenceTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const streamRef = useRef<MediaStream | null>(null);
    const isRecordingRef = useRef(false);  // guard against double stopListening

    // Persist current question index so refresh resumes from same question
    useEffect(() => {
        if (status === "done") {
            try { sessionStorage.removeItem(qIdxKey); } catch { }
        } else {
            try { sessionStorage.setItem(qIdxKey, String(qIdx)); } catch { }
        }
    }, [qIdx, status]);

    const pushTranscript = useCallback(
        async (speaker: "ai" | "user", text: string) => {
            const entry: TranscriptEntry = { speaker, text };
            setTranscript((prev) => [...prev, entry]);
            try {
                await interviewApi.saveTranscript(session.sessionId, speaker, text, roundType);
            } catch { }
        },
        [session.sessionId, roundType]
    );

    /** Speak text via backend TTS, falling back to browser SpeechSynthesis if unavailable */
    const speakText = useCallback(async (text: string) => {
        setDisplayText(text);

        // Helper: browser SpeechSynthesis fallback
        const browserSpeak = () =>
            new Promise<void>((resolve) => {
                if (!window.speechSynthesis) { resolve(); return; }
                window.speechSynthesis.cancel();

                const speak = (voices: SpeechSynthesisVoice[]) => {
                    let resolved = false;
                    const done = () => { if (!resolved) { resolved = true; resolve(); } };
                    const utter = new SpeechSynthesisUtterance(text);
                    utter.rate = 0.92;
                    utter.pitch = 1.0;
                    utter.volume = 1.0;
                    const eng = voices.find((v) => v.lang.startsWith("en-")) || voices.find((v) => v.lang.startsWith("en"));
                    if (eng) utter.voice = eng;
                    utter.onend = done;
                    utter.onerror = done;
                    window.speechSynthesis.speak(utter);
                    // Safety timeout
                    setTimeout(done, text.length * 75 + 2000);
                };

                const voices = window.speechSynthesis.getVoices();
                if (voices.length > 0) {
                    speak(voices);
                } else {
                    // Voices not loaded yet — wait for the event
                    window.speechSynthesis.onvoiceschanged = () => {
                        window.speechSynthesis.onvoiceschanged = null;
                        speak(window.speechSynthesis.getVoices());
                    };
                    // Fallback if onvoiceschanged never fires
                    setTimeout(() => speak(window.speechSynthesis.getVoices()), 300);
                }
            });

        let spokeViaBackend = false;
        try {
            const { audio_data } = await interviewApi.synthesize(text);
            if (audio_data) {
                spokeViaBackend = true;
                const bytes = atob(audio_data);
                const arr = new Uint8Array(bytes.length);
                for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
                const blob = new Blob([arr], { type: "audio/wav" });
                const url = URL.createObjectURL(blob);
                const audio = new Audio(url);
                await audio.play().catch(() => { spokeViaBackend = false; });
                if (spokeViaBackend) {
                    await new Promise<void>((r) => {
                        audio.onended = () => r();
                        setTimeout(() => r(), (audio.duration || 8) * 1000 + 500);
                    });
                    URL.revokeObjectURL(url);
                }
            }
        } catch {
            // Backend TTS failed — fall through to browser
        }

        if (!spokeViaBackend) {
            await browserSpeak();
        }
    }, []);

    const startListening = useCallback(async () => {
        setStatus("listening");
        setUserAnswer("");
        chunksRef.current = [];
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            audioCtxRef.current = new AudioContext();
            const src = audioCtxRef.current.createMediaStreamSource(stream);
            const analyser = audioCtxRef.current.createAnalyser();
            src.connect(analyser);

            const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
            mediaRef.current = recorder;
            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };
            recorder.start(200);

            // Silence detection — stored in ref so stopListening can cancel it
            const data = new Uint8Array(analyser.frequencyBinCount);
            let silentMs = 0;
            isRecordingRef.current = true;
            silenceTimerRef.current = setInterval(() => {
                analyser.getByteFrequencyData(data);
                const vol = data.reduce((a, b) => a + b, 0) / data.length;
                if (vol < 8) {
                    silentMs += 100;
                    if (silentMs >= SILENCE_TIMEOUT) {
                        if (silenceTimerRef.current) clearInterval(silenceTimerRef.current);
                        silenceTimerRef.current = null;
                        stopListening();
                    }
                } else {
                    silentMs = 0;
                }
            }, 100);
        } catch {
            setStatus("processing");
            handleAnswer("", questions[qIdx]);
        }
    }, [qIdx, questions]);

    const stopListening = useCallback(async () => {
        // Guard: prevent double-invocation (silence timer + manual click)
        if (!isRecordingRef.current) return;
        isRecordingRef.current = false;
        if (silenceTimerRef.current) { clearInterval(silenceTimerRef.current); silenceTimerRef.current = null; }
        if (!mediaRef.current) return;
        setStatus("processing");
        mediaRef.current.stop();
        streamRef.current?.getTracks().forEach((t) => t.stop());
        await new Promise((r) => setTimeout(r, 500));

        let text = "";
        if (chunksRef.current.length > 0) {
            try {
                const blob = new Blob(chunksRef.current, { type: "audio/webm" });
                const arrayBuffer = await blob.arrayBuffer();

                // Decode with AudioContext → get raw PCM samples
                const audioCtx2 = new AudioContext({ sampleRate: 16000 });
                const decoded = await audioCtx2.decodeAudioData(arrayBuffer);
                await audioCtx2.close();

                // Mix down to mono
                const numChannels = decoded.numberOfChannels;
                const length = decoded.length;
                const pcm = new Float32Array(length);
                for (let ch = 0; ch < numChannels; ch++) {
                    const chan = decoded.getChannelData(ch);
                    for (let i = 0; i < length; i++) pcm[i] += chan[i] / numChannels;
                }

                // Encode as 16-bit PCM WAV
                const wavBuffer = new ArrayBuffer(44 + length * 2);
                const view = new DataView(wavBuffer);
                const write = (off: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
                write(0, "RIFF"); view.setUint32(4, 36 + length * 2, true);
                write(8, "WAVE"); write(12, "fmt ");
                view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
                view.setUint32(24, 16000, true); view.setUint32(28, 32000, true);
                view.setUint16(32, 2, true); view.setUint16(34, 16, true);
                write(36, "data"); view.setUint32(40, length * 2, true);
                for (let i = 0; i < length; i++) {
                    const s = Math.max(-1, Math.min(1, pcm[i]));
                    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
                }

                // Base64-encode the WAV and send
                const wavBytes = new Uint8Array(wavBuffer);
                let binary = "";
                for (let i = 0; i < wavBytes.length; i++) binary += String.fromCharCode(wavBytes[i]);
                const base64 = btoa(binary);

                const result = await interviewApi.transcribe(base64);
                text = result.text;
            } catch (err) {
                console.error("Audio encode/transcribe error:", err);
            }
        }
        setUserAnswer(text);
        const question = currentFollowUp || questions[qIdx];
        await handleAnswer(text, question);
    }, [qIdx, questions, currentFollowUp]);

    const handleAnswer = useCallback(
        async (answer: string, question: string) => {
            if (answer.trim()) {
                await pushTranscript("user", answer);
            }
            if (!answer.trim()) {
                // Skip and move on
                await advanceQuestion();
                return;
            }
            try {
                const analysis = await interviewApi.analyzeResponse(question, answer, career, roundType);
                if (!analysis.is_complete && analysis.follow_up && followUpCount < MAX_FOLLOW_UPS) {
                    setFollowUpCount((c) => c + 1);
                    setCurrentFollowUp(analysis.follow_up!);
                    // Set text first so badge + content appear together
                    setDisplayText(analysis.follow_up!);
                    setStatus("followup");
                    await pushTranscript("ai", analysis.follow_up!);
                    await speakText(analysis.follow_up!);
                    // Pause — let user click to answer the follow-up
                    setStatus("waiting");
                } else {
                    setCurrentFollowUp(null);
                    setFollowUpCount(0);
                    await advanceQuestion();
                }
            } catch {
                await advanceQuestion();
            }
        },
        [career, roundType, followUpCount, pushTranscript, speakText, startListening]
    );

    const advanceQuestion = useCallback(async () => {
        // Always reset follow-up state per question
        setFollowUpCount(0);
        setCurrentFollowUp(null);

        const nextIdx = qIdx + 1;
        if (nextIdx >= questions.length) {
            // Generate round feedback
            setStatus("done");
            setGenerating(true);
            const finalText = "Excellent! You've completed this round. Generating your feedback...";
            await pushTranscript("ai", finalText);
            await speakText(finalText);
            try {
                const fb = await interviewApi.getRoundFeedback(
                    roundType,
                    career,
                    [...transcript, { speaker: "ai", text: finalText }]
                );
                await interviewApi.saveRound(session.sessionId, roundType, fb.round_score, fb);
                onComplete([...transcript], fb);
            } catch (err) {
                console.error("Round feedback error:", err);
                onComplete([...transcript], {
                    round_score: 5.0,
                    round_rating: "Good",
                    strengths: [],
                    weaknesses: [],
                    question_scores: [],
                    summary: "Round completed.",
                    tips: [],
                });
            }
            setGenerating(false);
        } else {
            // Brief transition pause so user isn't bombarded immediately
            setStatus("transition");
            await new Promise((r) => setTimeout(r, 2200));
            setQIdx(nextIdx);
            const nextQ = questions[nextIdx];
            setStatus("speaking");
            await pushTranscript("ai", nextQ);
            await speakText(nextQ);
            // Pause — show "Start Answering" button
            setStatus("waiting");
        }
    }, [qIdx, questions, transcript, career, roundType, session.sessionId, pushTranscript, speakText, startListening, onComplete]);


    // Ref to speak Q0 when user clicks "Begin"
    // Speaks the current question (qIdx) — used by the "Begin" button
    const beginFirstQuestion = useCallback(async () => {
        const q = questions[qIdx];   // ← use qIdx, not [0]
        setStatus("speaking");
        await pushTranscript("ai", q);
        await speakText(q);
        setStatus("waiting");
    }, [qIdx, questions, pushTranscript, speakText]);

    // On mount: if resuming mid-round skip the full intro; otherwise speak intro
    useEffect(() => {
        const go = async () => {
            if (qIdx > 0) {
                // Resuming after refresh — brief message, then show the "Begin Q{qIdx+1}" button
                const resumeMsg = `Resuming at question ${qIdx + 1}. Click to hear the question again.`;
                setDisplayText(resumeMsg);
                setStatus("ready");
            } else {
                // Fresh start — full intro
                const intro = `Welcome to the ${roundLabel}. I'll ask you ${questions.length} questions. Listen carefully, then click "Start Answering" when you're ready to respond.`;
                await pushTranscript("ai", intro);
                await speakText(intro);
                setStatus("ready");
            }
        };
        go();
        return () => {
            silenceTimerRef.current && clearTimeout(silenceTimerRef.current);
            streamRef.current?.getTracks().forEach((t) => t.stop());
            window.speechSynthesis?.cancel();
        };
    }, []);


    const pct = Math.round((qIdx / questions.length) * 100);

    return (
        <div className="flex flex-col items-center gap-6 w-full max-w-2xl mx-auto">
            {/* Progress bar */}
            <div className="w-full">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>{(status === "intro" || status === "ready") ? `${roundLabel}` : `Question ${qIdx + 1} of ${questions.length}`}</span>
                    <span>{(status === "intro" || status === "ready") ? "" : `${pct}% complete`}</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, background: roundColor }}
                    />
                </div>
            </div>

            {/* AI speech bubble */}
            <div
                className="w-full rounded-2xl p-6 border"
                style={{ background: `${roundColor}18`, borderColor: `${roundColor}40` }}
            >
                <div className="flex items-center gap-3 mb-3">
                    <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                        style={{ background: roundColor }}
                    >
                        AI
                    </div>
                    {(status === "intro" || status === "ready") ? (
                        <span
                            className="text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider"
                            style={{ background: `${roundColor}22`, color: roundColor, border: `1px solid ${roundColor}55` }}
                        >
                            👋 Welcome
                        </span>
                    ) : currentFollowUp !== null && displayText === currentFollowUp ? (
                        <span
                            className="text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider"
                            style={{ background: "#f59e0b22", color: "#f59e0b", border: "1px solid #f59e0b55" }}
                        >
                            ↩ Follow-up
                        </span>
                    ) : (
                        <span className="text-xs text-gray-400 uppercase tracking-wider font-bold">
                            Q{qIdx + 1} <span className="opacity-50">/ {questions.length}</span>
                        </span>
                    )}
                </div>
                <p className="text-white leading-relaxed">{displayText}</p>
            </div>

            {/* Mic status */}
            <div className="flex flex-col items-center gap-3">
                {status === "listening" && (
                    <>
                        <div className="relative w-20 h-20">
                            <div
                                className="absolute inset-0 rounded-full animate-ping opacity-30"
                                style={{ background: roundColor }}
                            />
                            <div
                                className="relative w-20 h-20 rounded-full flex items-center justify-center text-3xl"
                                style={{ background: roundColor }}
                            >
                                🎤
                            </div>
                        </div>
                        <p className="text-gray-300 text-sm">Listening… speak your answer</p>
                        <button
                            onClick={stopListening}
                            className="px-6 py-2 rounded-xl border border-white/20 text-white text-sm hover:bg-white/10 transition-colors"
                        >
                            ✓ Done Answering
                        </button>
                    </>
                )}
                {(status === "intro" || status === "speaking") && (
                    <div className="flex items-center gap-2 text-gray-300">
                        <div className="flex gap-1">
                            {[0, 1, 2].map((i) => (
                                <div
                                    key={i}
                                    className="w-2 h-2 rounded-full animate-bounce"
                                    style={{ background: roundColor, animationDelay: `${i * 0.15}s` }}
                                />
                            ))}
                        </div>
                        <span className="text-sm">AI is speaking…</span>
                    </div>
                )}
                {status === "ready" && (
                    <div className="flex flex-col items-center gap-4">
                        <p className="text-gray-400 text-sm">Ready to start? Click to hear the first question.</p>
                        <button
                            onClick={beginFirstQuestion}
                            className="flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-white text-lg transition-all hover:scale-105 hover:shadow-2xl active:scale-95"
                            style={{ background: `linear-gradient(135deg, ${roundColor}, ${roundColor}bb)`, boxShadow: `0 10px 30px ${roundColor}55` }}
                        >
                            <span className="text-2xl">▶️</span> Begin First Question
                        </button>
                    </div>
                )}
                {status === "waiting" && (
                    <div className="flex flex-col items-center gap-4">
                        <p className="text-gray-400 text-sm">Take a moment to think, then click when ready</p>
                        <button
                            onClick={startListening}
                            className="flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-white text-lg transition-all hover:scale-105 hover:shadow-2xl active:scale-95"
                            style={{ background: `linear-gradient(135deg, ${roundColor}, ${roundColor}bb)`, boxShadow: `0 10px 30px ${roundColor}55` }}
                        >
                            <span className="text-2xl">🎤</span> Start Answering
                        </button>
                    </div>
                )}
                {status === "processing" && (
                    <div className="flex items-center gap-2 text-gray-300">
                        <div
                            className="w-5 h-5 border-2 rounded-full animate-spin"
                            style={{ borderColor: `${roundColor} transparent transparent` }}
                        />
                        <span className="text-sm">Analyzing your response…</span>
                    </div>
                )}
                {status === "transition" && (
                    <div className="flex flex-col items-center gap-3">
                        <div className="flex gap-2">
                            {[0, 1, 2].map((i) => (
                                <div
                                    key={i}
                                    className="w-3 h-3 rounded-full animate-ping"
                                    style={{ background: roundColor, animationDelay: `${i * 0.25}s`, animationDuration: "1s" }}
                                />
                            ))}
                        </div>
                        <span className="text-gray-400 text-sm">Next question coming up…</span>
                    </div>
                )}
                {(status === "done" || generating) && (
                    <div className="flex items-center gap-2 text-gray-300">
                        <div
                            className="w-5 h-5 border-2 rounded-full animate-spin"
                            style={{ borderColor: `${roundColor} transparent transparent` }}
                        />
                        <span className="text-sm">Generating round feedback…</span>
                    </div>
                )}
            </div>

            {/* User answer preview */}
            {userAnswer && (
                <div className="w-full rounded-2xl p-4 bg-white/5 border border-white/10">
                    <p className="text-xs text-gray-500 uppercase font-bold mb-1">Your answer</p>
                    <p className="text-gray-300 text-sm">{userAnswer}</p>
                </div>
            )}
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Round Results Screen
// ─────────────────────────────────────────────────────────────────────────────
function RoundResults({
    roundLabel,
    roundColor,
    feedback,
    onContinue,
    continueLabel,
}: {
    roundLabel: string;
    roundColor: string;
    feedback: RoundFeedback;
    onContinue: () => void;
    continueLabel: string;
}) {
    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
            {/* Header */}
            <div className="text-center">
                <div className="text-5xl mb-3">🎉</div>
                <h2 className="text-2xl font-black text-white">{roundLabel} Complete!</h2>
                <p className="text-gray-400 mt-1">Here's how you performed</p>
            </div>

            {/* Score card */}
            <div
                className="rounded-3xl p-8 flex flex-col items-center gap-4 border"
                style={{ background: `${roundColor}12`, borderColor: `${roundColor}40` }}
            >
                <ScoreRing score={feedback.round_score} color={roundColor} label="Round Score" size={140} />
                <div
                    className="px-4 py-1 rounded-full text-sm font-bold"
                    style={{ background: `${roundColor}30`, color: roundColor }}
                >
                    {feedback.round_rating}
                </div>
                <p className="text-gray-300 text-center text-sm leading-relaxed max-w-md">
                    {feedback.summary}
                </p>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl p-5 bg-emerald-500/10 border border-emerald-500/20">
                    <h3 className="text-emerald-400 font-bold text-sm uppercase tracking-wider mb-3">✅ Strengths</h3>
                    <ul className="space-y-2">
                        {feedback.strengths.map((s, i) => (
                            <li key={i} className="text-gray-300 text-sm flex gap-2">
                                <span className="text-emerald-400 mt-0.5">•</span>
                                <span>{s}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="rounded-2xl p-5 bg-amber-500/10 border border-amber-500/20">
                    <h3 className="text-amber-400 font-bold text-sm uppercase tracking-wider mb-3">⚡ To Improve</h3>
                    <ul className="space-y-2">
                        {feedback.weaknesses.map((w, i) => (
                            <li key={i} className="text-gray-300 text-sm flex gap-2">
                                <span className="text-amber-400 mt-0.5">•</span>
                                <span>{w}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Tips */}
            {feedback.tips?.length > 0 && (
                <div className="rounded-2xl p-5 bg-white/5 border border-white/10">
                    <h3 className="text-blue-400 font-bold text-sm uppercase tracking-wider mb-3">💡 Tips for Next Time</h3>
                    <ul className="space-y-2">
                        {feedback.tips.map((t, i) => (
                            <li key={i} className="text-gray-300 text-sm flex gap-2">
                                <span className="text-blue-400">→</span>
                                <span>{t}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <button
                onClick={onContinue}
                className="w-full py-4 rounded-2xl font-bold text-white text-lg transition-all hover:scale-[1.02] hover:shadow-2xl"
                style={{ background: `linear-gradient(135deg, ${roundColor}, ${roundColor}99)` }}
            >
                {continueLabel} →
            </button>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Combined Final Report
// ─────────────────────────────────────────────────────────────────────────────
function CombinedReport({
    feedback,
    career,
    onGoHome,
}: {
    feedback: CombinedFeedback;
    career: string;
    onGoHome: () => void;
}) {
    const recColor = {
        "Strong Hire": "#10b981",
        Hire: "#3b82f6",
        Borderline: "#f59e0b",
        "No Hire": "#ef4444",
    }[feedback.hire_recommendation] || "#6b7280";

    const downloadPDF = () => {
        const content = `
INTERVIEW REPORT — ${career}
Generated: ${new Date().toLocaleDateString()}

═══════════════════════════════════════
OVERALL PERFORMANCE
═══════════════════════════════════════
Overall Score:       ${feedback.overall_score.toFixed(1)} / 10
Overall Rating:      ${feedback.overall_rating}
Hire Recommendation: ${feedback.hire_recommendation}

Technical Score:     ${feedback.technical_score.toFixed(1)} / 10
HR Score:            ${feedback.hr_score.toFixed(1)} / 10

═══════════════════════════════════════
OVERALL SUMMARY
═══════════════════════════════════════
${feedback.overall_summary}

═══════════════════════════════════════
CAREER FIT ASSESSMENT
═══════════════════════════════════════
${feedback.career_fit_assessment}

═══════════════════════════════════════
STRENGTHS
═══════════════════════════════════════
${feedback.combined_strengths.map((s, i) => `${i + 1}. ${s}`).join("\n")}

═══════════════════════════════════════
AREAS TO IMPROVE
═══════════════════════════════════════
${feedback.combined_improvements.map((s, i) => `${i + 1}. ${s}`).join("\n")}

═══════════════════════════════════════
TECHNICAL ROUND SUMMARY
═══════════════════════════════════════
${feedback.technical_summary}

═══════════════════════════════════════
HR ROUND SUMMARY
═══════════════════════════════════════
${feedback.hr_summary}

═══════════════════════════════════════
LEARNING ROADMAP
═══════════════════════════════════════
${feedback.learning_roadmap.map((s, i) => `${i + 1}. ${s}`).join("\n")}

═══════════════════════════════════════
INTERVIEW TIPS
═══════════════════════════════════════
${feedback.interview_tips.map((s, i) => `${i + 1}. ${s}`).join("\n")}
        `.trim();

        const blob = new Blob([content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `interview_report_${career.replace(/\s+/g, "_")}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="w-full max-w-3xl mx-auto flex flex-col gap-6">
            {/* Header */}
            <div className="text-center">
                <div className="text-5xl mb-3">🏆</div>
                <h2 className="text-3xl font-black text-white">Interview Complete!</h2>
                <p className="text-gray-400 mt-1">Your comprehensive two-round report</p>
            </div>

            {/* Overall score row */}
            <div className="grid grid-cols-3 gap-4">
                <div className="rounded-2xl p-6 bg-white/5 border border-white/10 flex flex-col items-center gap-3">
                    <ScoreRing score={feedback.technical_score} color="#f97316" label="Technical" />
                </div>
                <div className="rounded-3xl p-6 bg-gradient-to-b from-purple-500/10 to-pink-500/10 border border-purple-500/30 flex flex-col items-center gap-3 scale-105">
                    <ScoreRing score={feedback.overall_score} color="#a855f7" label="Overall" size={140} />
                    <div
                        className="px-4 py-1 rounded-full text-sm font-bold"
                        style={{ background: `${recColor}25`, color: recColor }}
                    >
                        {feedback.hire_recommendation}
                    </div>
                </div>
                <div className="rounded-2xl p-6 bg-white/5 border border-white/10 flex flex-col items-center gap-3">
                    <ScoreRing score={feedback.hr_score} color="#14b8a6" label="HR Round" />
                </div>
            </div>

            {/* Summary */}
            <div className="rounded-2xl p-6 bg-white/5 border border-white/10">
                <h3 className="text-white font-bold mb-3">📝 Overall Assessment</h3>
                <p className="text-gray-300 leading-relaxed">{feedback.overall_summary}</p>
            </div>

            {/* Career fit */}
            <div className="rounded-2xl p-6 bg-purple-500/10 border border-purple-500/20">
                <h3 className="text-purple-300 font-bold mb-3">🎯 Career Fit — {career}</h3>
                <p className="text-gray-300 leading-relaxed">{feedback.career_fit_assessment}</p>
            </div>

            {/* Strengths + Improvements */}
            <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl p-5 bg-emerald-500/10 border border-emerald-500/20">
                    <h3 className="text-emerald-400 font-bold text-sm uppercase tracking-wider mb-3">✅ Key Strengths</h3>
                    <ul className="space-y-2">
                        {feedback.combined_strengths.map((s, i) => (
                            <li key={i} className="text-gray-300 text-sm flex gap-2">
                                <span className="text-emerald-400 mt-0.5">•</span>
                                <span>{s}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="rounded-2xl p-5 bg-amber-500/10 border border-amber-500/20">
                    <h3 className="text-amber-400 font-bold text-sm uppercase tracking-wider mb-3">⚡ Improve On</h3>
                    <ul className="space-y-2">
                        {feedback.combined_improvements.map((w, i) => (
                            <li key={i} className="text-gray-300 text-sm flex gap-2">
                                <span className="text-amber-400 mt-0.5">•</span>
                                <span>{w}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Learning roadmap */}
            {feedback.learning_roadmap?.length > 0 && (
                <div className="rounded-2xl p-6 bg-blue-500/10 border border-blue-500/20">
                    <h3 className="text-blue-400 font-bold mb-4">🗺️ Your Learning Roadmap</h3>
                    <div className="space-y-3">
                        {feedback.learning_roadmap.map((step, i) => (
                            <div key={i} className="flex gap-3 items-start">
                                <div className="w-7 h-7 rounded-full bg-blue-500/30 flex items-center justify-center text-blue-300 text-xs font-bold shrink-0 mt-0.5">
                                    {i + 1}
                                </div>
                                <p className="text-gray-300 text-sm">{step}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Interview tips */}
            {feedback.interview_tips?.length > 0 && (
                <div className="rounded-2xl p-6 bg-white/5 border border-white/10">
                    <h3 className="text-gray-200 font-bold mb-4">💡 Interview Tips</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {feedback.interview_tips.map((tip, i) => (
                            <div key={i} className="flex gap-2 items-start">
                                <span className="text-yellow-400">→</span>
                                <p className="text-gray-300 text-sm">{tip}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="flex gap-4">
                <button
                    onClick={downloadPDF}
                    className="flex-1 py-4 rounded-2xl font-bold text-white border border-white/20 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                >
                    📄 Download Report
                </button>
                <button
                    onClick={onGoHome}
                    className="flex-1 py-4 rounded-2xl font-bold text-white transition-all hover:scale-[1.02]"
                    style={{ background: "linear-gradient(135deg, #7c3aed, #db2777)" }}
                >
                    🏠 Back to Dashboard
                </button>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Interview Page
// ─────────────────────────────────────────────────────────────────────────────

// ─── sessionStorage helpers ───────────────────────────────────────────────────
const SS_KEY = "pathai_interview_state";
const ssLoad = () => { try { const s = sessionStorage.getItem(SS_KEY); return s ? JSON.parse(s) : null; } catch { return null; } };
const ssSave = (data: object) => { try { sessionStorage.setItem(SS_KEY, JSON.stringify(data)); } catch { } };
const ssClear = () => { try { sessionStorage.removeItem(SS_KEY); } catch { } };

export default function Interview() {
    const navigate = useNavigate();

    // Restore from sessionStorage on first render
    const _saved = ssLoad();

    const [phase, setPhase] = useState<Phase>(_saved?.phase ?? "intro");
    const [session, setSession] = useState<InterviewSession | null>(_saved?.session ?? null);
    const [techQuestions, setTechQuestions] = useState<string[]>(_saved?.techQuestions ?? []);
    const [hrQuestions, setHrQuestions] = useState<string[]>(_saved?.hrQuestions ?? []);
    // Transcripts stored but not required at parent level (used inside VoiceRound)
    const [, setTechTranscript] = useState<TranscriptEntry[]>([]);
    const [, setHrTranscript] = useState<TranscriptEntry[]>([]);
    const [techFeedback, setTechFeedback] = useState<RoundFeedback | null>(_saved?.techFeedback ?? null);
    const [hrFeedback, setHrFeedback] = useState<RoundFeedback | null>(_saved?.hrFeedback ?? null);
    const [combinedFeedback, setCombinedFeedback] = useState<CombinedFeedback | null>(_saved?.combinedFeedback ?? null);
    const [loading, setLoading] = useState(false);
    const [loadingMsg, setLoadingMsg] = useState("");
    const [error, setError] = useState("");

    // Persist state to sessionStorage whenever key values change
    useEffect(() => {
        if (phase !== "intro") {                 // don't save the blank starting state
            ssSave({ phase, session, techQuestions, hrQuestions, techFeedback, hrFeedback, combinedFeedback });
        }
    }, [phase, session, techQuestions, hrQuestions, techFeedback, hrFeedback, combinedFeedback]);

    const career = session?.careerPrediction?.recommended_career || "Your Career";

    // ── Start the session ──────────────────────────────────────────────────────
    const startSession = async () => {
        setLoading(true);
        setLoadingMsg("Starting your interview session…");
        try {
            const sess = await interviewApi.startSession();
            setSession(sess);
            // Pre-generate technical questions
            setLoadingMsg("Generating 12 technical questions from your roadmap…");
            const techQ = await interviewApi.generateTechnicalQuestions({
                recommended_career: sess.careerPrediction?.recommended_career || "Software Developer",
                roadmap_context: sess.roadmapContext,
                riasec: sess.riasec,
            });
            await interviewApi.saveQuestions(sess.sessionId, techQ.questions, "technical");
            setTechQuestions(techQ.questions);
            setPhase("tech_ready");
        } catch (err: any) {
            setError(err.message || "Failed to start interview");
            setPhase("error");
        } finally {
            setLoading(false);
        }
    };

    // ── After technical round ends ─────────────────────────────────────────────
    const handleTechComplete = async (transcript: TranscriptEntry[], feedback: RoundFeedback) => {
        setTechTranscript(transcript);
        setTechFeedback(feedback);
        setPhase("tech_results");
    };

    // ── Start HR round ─────────────────────────────────────────────────────────
    const startHRRound = async () => {
        setLoading(true);
        setLoadingMsg("Generating 8 personalized HR questions…");
        try {
            const hrQ = await interviewApi.generateHRQuestions({
                recommended_career: career,
                bigFive: session?.bigFive,
                riasec: session?.riasec,
            });
            await interviewApi.saveQuestions(session!.sessionId, hrQ.questions, "hr");
            setHrQuestions(hrQ.questions);
            setPhase("hr_ready");
        } catch (err: any) {
            setError(err.message || "Failed to generate HR questions");
            setPhase("error");
        } finally {
            setLoading(false);
        }
    };

    // ── After HR round ends ────────────────────────────────────────────────────
    const handleHRComplete = async (transcript: TranscriptEntry[], feedback: RoundFeedback) => {
        setHrTranscript(transcript);
        setHrFeedback(feedback);
        setPhase("hr_results");
    };

    // ── Generate combined feedback ─────────────────────────────────────────────
    const generateCombined = async () => {
        setLoading(true);
        setLoadingMsg("Generating your comprehensive interview report…");
        try {
            const combined = await interviewApi.getCombinedFeedback(career, techFeedback!, hrFeedback!);
            await interviewApi.saveFeedback(session!.sessionId, combined);
            setCombinedFeedback(combined);
            setPhase("combined");
        } catch (err: any) {
            setError(err.message || "Failed to generate combined feedback");
            setPhase("error");
        } finally {
            setLoading(false);
        }
    };

    // Clear saved state when interview is fully done or user exits
    const exitToHome = () => {
        ssClear();
        navigate("/dashboard");
    };

    // ─────────────────────────────────────────────────────────────────────────
    // RENDER
    // ─────────────────────────────────────────────────────────────────────────

    return (
        <div
            className="min-h-screen flex flex-col"
            style={{ background: "linear-gradient(135deg, #0f0f1a 0%, #1a0f2e 50%, #0f1a1a 100%)" }}
        >
            {/* Top bar */}
            <div className="flex items-center justify-between px-8 py-4 border-b border-white/10">
                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-sm"
                >
                    ← Dashboard
                </button>
                <div className="flex items-center gap-3">
                    <div
                        className={`w-3 h-3 rounded-full ${["tech_interview", "hr_interview"].includes(phase) ? "bg-red-500 animate-pulse" : "bg-gray-600"}`}
                    />
                    <span className="text-gray-400 text-sm font-medium">
                        {phase.includes("tech") ? "Round 1 — Technical" : phase.includes("hr") ? "Round 2 — HR" : "AI Interview"}
                    </span>
                </div>
                <div className="text-gray-500 text-sm">{career}</div>
            </div>

            {/* Main content */}
            <div className="flex-1 flex items-center justify-center p-8">
                {/* ── LOADING ── */}
                {loading && (
                    <div className="flex flex-col items-center gap-6 text-center">
                        <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                        <p className="text-gray-300 text-lg">{loadingMsg}</p>
                    </div>
                )}

                {/* ── ERROR ── */}
                {!loading && phase === "error" && (
                    <div className="text-center flex flex-col items-center gap-4">
                        <div className="text-5xl">❌</div>
                        <h2 className="text-white text-xl font-bold">Something went wrong</h2>
                        <p className="text-gray-400">{error}</p>
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="px-8 py-3 rounded-2xl bg-purple-600 text-white font-bold hover:bg-purple-500 transition-colors"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                )}

                {/* ── INTRO ── */}
                {!loading && phase === "intro" && (
                    <div className="max-w-2xl w-full text-center flex flex-col items-center gap-8">
                        <div>
                            <div className="text-6xl mb-4">🎤</div>
                            <h1 className="text-4xl font-black text-white mb-3">
                                AI Mock Interview
                            </h1>
                            <p className="text-gray-400 text-lg">
                                A two-round interview tailored to your career profile and learning roadmap
                            </p>
                        </div>

                        {/* Round overview */}
                        <div className="grid grid-cols-2 gap-4 w-full">
                            <div className="rounded-2xl p-6 bg-orange-500/10 border border-orange-500/30 text-left">
                                <div className="text-2xl mb-2">⚙️</div>
                                <h3 className="text-orange-400 font-bold mb-1">Round 1 — Technical</h3>
                                <p className="text-gray-400 text-sm">12 questions from your Phase 2 roadmap topics</p>
                                <div className="mt-3 text-xs text-orange-500/70 font-bold">~30-45 min</div>
                            </div>
                            <div className="rounded-2xl p-6 bg-teal-500/10 border border-teal-500/30 text-left">
                                <div className="text-2xl mb-2">🤝</div>
                                <h3 className="text-teal-400 font-bold mb-1">Round 2 — HR</h3>
                                <p className="text-gray-400 text-sm">8 behavioral questions personalized to your personality</p>
                                <div className="mt-3 text-xs text-teal-500/70 font-bold">~20-30 min</div>
                            </div>
                        </div>

                        {/* Tips */}
                        <div className="w-full rounded-2xl p-5 bg-white/5 border border-white/10 text-left">
                            <h3 className="text-gray-300 font-bold mb-3">📋 Before you begin</h3>
                            <ul className="space-y-2 text-gray-400 text-sm">
                                <li className="flex gap-2">🎤 <span>Allow microphone access when prompted</span></li>
                                <li className="flex gap-2">🔇 <span>Find a quiet environment</span></li>
                                <li className="flex gap-2">⏱️ <span>Speak clearly — recording stops after 2.8s of silence</span></li>
                                <li className="flex gap-2">💡 <span>Use the STAR method for behavioral questions</span></li>
                            </ul>
                        </div>

                        <button
                            onClick={startSession}
                            className="w-full py-5 rounded-2xl font-black text-white text-xl hover:scale-[1.02] transition-all"
                            style={{ background: "linear-gradient(135deg, #7c3aed, #db2777)" }}
                        >
                            🚀 Start Interview
                        </button>
                    </div>
                )}

                {/* ── TECH READY ── */}
                {!loading && phase === "tech_ready" && (
                    <div className="max-w-xl w-full text-center flex flex-col items-center gap-6">
                        <div className="text-5xl">⚙️</div>
                        <div>
                            <h2 className="text-3xl font-black text-white mb-2">Round 1 — Technical</h2>
                            <p className="text-gray-400">
                                {techQuestions.length} questions generated from your{" "}
                                {session?.roadmapContext
                                    ? `${session.roadmapContext.career_domain} roadmap`
                                    : "career profile"}
                            </p>
                        </div>
                        {session?.roadmapContext && (
                            <div className="w-full rounded-2xl p-5 bg-orange-500/10 border border-orange-500/20 text-left">
                                <p className="text-orange-400 font-bold text-xs uppercase tracking-wider mb-2">Roadmap Context Used</p>
                                <p className="text-gray-300 text-sm">
                                    <strong>{session.roadmapContext.career_domain}</strong> · {session.roadmapContext.skill_level} level
                                </p>
                                <div className="mt-2 flex flex-wrap gap-1">
                                    {session.roadmapContext.days.slice(0, 5).map((d) => (
                                        <span key={d.day_number} className="px-2 py-0.5 rounded-lg bg-orange-500/20 text-orange-300 text-xs">
                                            {d.title}
                                        </span>
                                    ))}
                                    {session.roadmapContext.days.length > 5 && (
                                        <span className="text-gray-500 text-xs self-center">+{session.roadmapContext.days.length - 5} more</span>
                                    )}
                                </div>
                            </div>
                        )}
                        <button
                            onClick={() => setPhase("tech_interview")}
                            className="w-full py-5 rounded-2xl font-bold text-white text-lg hover:scale-[1.02] transition-all"
                            style={{ background: "linear-gradient(135deg, #f97316, #ef4444)" }}
                        >
                            🎤 Begin Technical Round
                        </button>
                    </div>
                )}

                {/* ── TECH INTERVIEW ── */}
                {!loading && phase === "tech_interview" && session && (
                    <VoiceRound
                        questions={techQuestions}
                        career={career}
                        session={session}
                        roundType="technical"
                        roundColor="#f97316"
                        roundLabel="Technical Round"
                        onComplete={handleTechComplete}
                    />
                )}

                {/* ── TECH RESULTS ── */}
                {!loading && phase === "tech_results" && techFeedback && (
                    <RoundResults
                        roundLabel="Technical Round"
                        roundColor="#f97316"
                        feedback={techFeedback}
                        onContinue={startHRRound}
                        continueLabel="Continue to HR Round"
                    />
                )}

                {/* ── HR READY ── */}
                {!loading && phase === "hr_ready" && (
                    <div className="max-w-xl w-full text-center flex flex-col items-center gap-6">
                        <div className="text-5xl">🤝</div>
                        <div>
                            <h2 className="text-3xl font-black text-white mb-2">Round 2 — HR</h2>
                            <p className="text-gray-400">
                                {hrQuestions.length} behavioral questions personalized from your Big Five personality profile
                            </p>
                        </div>
                        <div className="w-full rounded-2xl p-5 bg-teal-500/10 border border-teal-500/20 text-left">
                            <p className="text-teal-400 font-bold text-xs uppercase tracking-wider mb-2">What to expect</p>
                            <ul className="space-y-1 text-gray-300 text-sm">
                                <li>• Situational & behavioral questions</li>
                                <li>• Focus on teamwork, leadership, and growth</li>
                                <li>• Use the STAR method (Situation, Task, Action, Result)</li>
                                <li>• Be authentic — these questions are tailored to your personality</li>
                            </ul>
                        </div>
                        <button
                            onClick={() => setPhase("hr_interview")}
                            className="w-full py-5 rounded-2xl font-bold text-white text-lg hover:scale-[1.02] transition-all"
                            style={{ background: "linear-gradient(135deg, #14b8a6, #0891b2)" }}
                        >
                            🎤 Begin HR Round
                        </button>
                    </div>
                )}

                {/* ── HR INTERVIEW ── */}
                {!loading && phase === "hr_interview" && session && (
                    <VoiceRound
                        questions={hrQuestions}
                        career={career}
                        session={session}
                        roundType="hr"
                        roundColor="#14b8a6"
                        roundLabel="HR Round"
                        onComplete={handleHRComplete}
                    />
                )}

                {/* ── HR RESULTS ── */}
                {!loading && phase === "hr_results" && hrFeedback && (
                    <RoundResults
                        roundLabel="HR Round"
                        roundColor="#14b8a6"
                        feedback={hrFeedback}
                        onContinue={generateCombined}
                        continueLabel="View Full Report"
                    />
                )}

                {/* ── COMBINED REPORT ── */}
                {!loading && phase === "combined" && combinedFeedback && (
                    <CombinedReport
                        feedback={combinedFeedback}
                        career={career}
                        onGoHome={exitToHome}
                    />
                )}
            </div>
        </div>
    );
}
