import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router";
import { interviewApi } from "../services/interviewApi";
import type { FinalFeedback } from "../services/interviewApi";
import { jsPDF } from "jspdf";

interface TranscriptEntry {
    speaker: "ai" | "user";
    text: string;
}

const
    VoiceInterview: React.FC = () => {
        const navigate = useNavigate();

        // State
        const [phase, setPhase] = useState<"loading" | "ready" | "interviewing" | "recording" | "processing" | "generating_feedback" | "completed">("loading");
        const [questions, setQuestions] = useState<string[]>([]);
        const [currentQ, setCurrentQ] = useState(0);
        const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
        const [sessionId, setSessionId] = useState<string>("");
        const [career, setCareer] = useState("");
        const [error, setError] = useState("");
        const [currentTranscript, setCurrentTranscript] = useState("");
        const [isSpeaking, setIsSpeaking] = useState(false);
        const [feedback, setFeedback] = useState<string | null>(null);
        const [partsMissing, setPartsMissing] = useState<string[]>([]);
        const [activeQuestion, setActiveQuestion] = useState(""); // Tracks the exact question being asked (may be a follow-up)
        const [isFollowUp, setIsFollowUp] = useState(false); // Whether the current question is a follow-up
        const [finalFeedback, setFinalFeedback] = useState<FinalFeedback | null>(null);

        // Refs
        const mediaRecorderRef = useRef<MediaRecorder | null>(null);
        const audioChunksRef = useRef<Blob[]>([]);
        const transcriptEndRef = useRef<HTMLDivElement>(null);
        const canvasRef = useRef<HTMLCanvasElement>(null);
        const analyserRef = useRef<AnalyserNode | null>(null);
        const animFrameRef = useRef<number>(0);
        const streamRef = useRef<MediaStream | null>(null);

        // Auto-scroll transcript
        useEffect(() => {
            transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, [transcript, currentTranscript]);

        // Initialize interview
        useEffect(() => {
            initInterview();
            return () => {
                if (streamRef.current) {
                    streamRef.current.getTracks().forEach((t) => t.stop());
                }
                cancelAnimationFrame(animFrameRef.current);
            };
        }, []);

        const initInterview = async () => {
            try {
                setPhase("loading");
                const session = await interviewApi.startSession();
                setSessionId(session.sessionId);
                const careerName = session.careerPrediction?.recommended_career || "your field";
                setCareer(careerName);

                const qData = await interviewApi.generateQuestions({
                    recommended_career: careerName,
                    riasec: session.riasec || {},
                    bigFive: session.bigFive || {},
                });
                setQuestions(qData.questions);
                await interviewApi.saveQuestions(session.sessionId, qData.questions);
                setPhase("ready");
            } catch (err: any) {
                setError(err.message || "Failed to start interview");
                setPhase("ready");
            }
        };

        // Speak text using browser TTS
        const speakText = useCallback((text: string): Promise<void> => {
            return new Promise((resolve) => {
                if (!("speechSynthesis" in window)) {
                    resolve();
                    return;
                }
                setIsSpeaking(true);
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.rate = 0.9;
                utterance.pitch = 1;
                utterance.volume = 1;
                const voices = speechSynthesis.getVoices();
                const preferred = voices.find(
                    (v) => v.lang.startsWith("en") && v.name.includes("Google")
                ) || voices.find((v) => v.lang.startsWith("en"));
                if (preferred) utterance.voice = preferred;
                utterance.onend = () => { setIsSpeaking(false); resolve(); };
                utterance.onerror = () => { setIsSpeaking(false); resolve(); };
                speechSynthesis.speak(utterance);
            });
        }, []);

        const [followUpCount, setFollowUpCount] = useState(0); // Track follow-ups for current Q

        // Ask a question (original or follow-up), add to transcript, speak it
        const askQuestion = async (questionText: string, isFollowUpQ: boolean = false) => {
            const entry: TranscriptEntry = { speaker: "ai", text: questionText };
            setTranscript((prev) => [...prev, entry]);
            setActiveQuestion(questionText);
            setIsFollowUp(isFollowUpQ);
            if (!isFollowUpQ) {
                setFollowUpCount(0); // Reset for new main question
            } else {
                setFollowUpCount(c => c + 1);
            }
            await interviewApi.saveTranscript(sessionId, "ai", questionText);
            setPhase("interviewing");
            await speakText(questionText);
        };

        // Start the interview
        const startInterview = async () => {
            if (questions.length === 0) return;
            setPhase("interviewing");
            const firstQ = questions[0];
            setActiveQuestion(firstQ);
            setFollowUpCount(0);
            setIsFollowUp(false);
            const entry: TranscriptEntry = { speaker: "ai", text: firstQ };
            setTranscript([entry]);
            await interviewApi.saveTranscript(sessionId, "ai", firstQ);
            await speakText(firstQ);
        };

        // Start recording user's answer
        const startRecording = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                streamRef.current = stream;
                const audioCtx = new AudioContext();
                const source = audioCtx.createMediaStreamSource(stream);
                const analyser = audioCtx.createAnalyser();
                analyser.fftSize = 256;
                source.connect(analyser);
                analyserRef.current = analyser;
                drawWaveform();
                const mediaRecorder = new MediaRecorder(stream, {
                    mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
                        ? "audio/webm;codecs=opus" : "audio/webm",
                });
                mediaRecorderRef.current = mediaRecorder;
                audioChunksRef.current = [];
                mediaRecorder.ondataavailable = (e) => {
                    if (e.data.size > 0) audioChunksRef.current.push(e.data);
                };
                mediaRecorder.start(250);
                setPhase("recording");
                setCurrentTranscript("");
            } catch {
                setError("Microphone access denied. Please allow microphone access.");
            }
        };

        // Stop recording and process the answer
        const stopRecording = async () => {
            if (!mediaRecorderRef.current) return;
            setPhase("processing");
            cancelAnimationFrame(animFrameRef.current);
            const recorder = mediaRecorderRef.current;
            const audioBlob = await new Promise<Blob>((resolve) => {
                recorder.onstop = () => {
                    const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
                    resolve(blob);
                };
                recorder.stop();
            });
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((t) => t.stop());
                streamRef.current = null;
            }

            try {
                const reader = new FileReader();
                const base64 = await new Promise<string>((resolve) => {
                    reader.onloadend = () => {
                        const result = reader.result as string;
                        resolve(result.split(",")[1] || "");
                    };
                    reader.readAsDataURL(audioBlob);
                });

                let userText = "";
                try {
                    const result = await interviewApi.transcribe(base64);
                    userText = result.text;
                } catch {
                    userText = currentTranscript || "[Audio recorded - transcription unavailable]";
                }
                if (!userText.trim()) {
                    userText = "[No speech detected. Please try again.]";
                }

                setCurrentTranscript("");
                const userEntry: TranscriptEntry = { speaker: "user", text: userText };
                setTranscript((prev) => [...prev, userEntry]);
                await interviewApi.saveTranscript(sessionId, "user", userText);

                // ────── ANALYZE RESPONSE WITH COMPLETENESS CHECK ──────
                let analysis;
                try {
                    analysis = await interviewApi.analyzeResponse(
                        activeQuestion,
                        userText,
                        career
                    );
                } catch {
                    analysis = { is_complete: true, parts_addressed: [], parts_missing: [], feedback: "", follow_up: null, score: 0.5 };
                }

                setFeedback(analysis.feedback || null);
                setPartsMissing(analysis.parts_missing || []);

                // If answer is INCOMPLETE → ask follow-up ONLY if we haven't already
                if (!analysis.is_complete && analysis.follow_up && followUpCount < 1) {
                    // Show feedback briefly, then ask follow-up
                    setTimeout(async () => {
                        setFeedback(null);
                        setPartsMissing([]);
                        await askQuestion(analysis.follow_up!, true);
                    }, 2500);
                    return;
                }

                // Answer is COMPLETE (or we maxed out follow-ups) → move to next question
                setIsFollowUp(false);
                const nextQ = currentQ + 1;
                if (nextQ < questions.length) {
                    setCurrentQ(nextQ);
                    setTimeout(async () => {
                        setFeedback(null);
                        setPartsMissing([]);
                        await askQuestion(questions[nextQ], false);
                    }, 2500);
                } else {
                    // ────── INTERVIEW COMPLETE → GENERATE FINAL FEEDBACK ──────
                    setPhase("generating_feedback");
                    setFeedback(null);
                    setPartsMissing([]);

                    try {
                        // Get the full transcript (including the last entry we just added)
                        const fullTranscript = [...transcript, userEntry];
                        const fb = await interviewApi.getFinalFeedback(career, fullTranscript);
                        setFinalFeedback(fb);
                        // Persist feedback to MongoDB
                        try {
                            await interviewApi.saveFeedback(sessionId, fb as any);
                        } catch (saveErr) {
                            console.warn("Could not save feedback to DB:", saveErr);
                        }
                    } catch (e) {
                        console.error("Failed to get final feedback:", e);
                        setFinalFeedback(null);
                    }

                    await interviewApi.completeInterview(sessionId);
                    setPhase("completed");
                }
            } catch (err: any) {
                setError(err.message || "Processing failed");
                setPhase("interviewing");
            }
        };

        // Browser SpeechRecognition for live transcript — accumulates finalized results
        const startBrowserSTT = () => {
            const SpeechRecognition =
                (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (!SpeechRecognition) return;
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = "en-US";

            // Track all finalized text so pauses don't erase previous words
            let finalizedText = "";

            recognition.onresult = (event: any) => {
                let interim = "";
                // Rebuild finalized text from all final results + collect current interim
                finalizedText = "";
                for (let i = 0; i < event.results.length; i++) {
                    if (event.results[i].isFinal) {
                        finalizedText += event.results[i][0].transcript + " ";
                    } else {
                        interim += event.results[i][0].transcript;
                    }
                }
                setCurrentTranscript((finalizedText + interim).trim());
            };

            recognition.start();
            return recognition;
        };

        // Draw waveform visualization
        const drawWaveform = () => {
            const canvas = canvasRef.current;
            const analyser = analyserRef.current;
            if (!canvas || !analyser) return;
            const ctx = canvas.getContext("2d");
            if (!ctx) return;
            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);
            const draw = () => {
                animFrameRef.current = requestAnimationFrame(draw);
                analyser.getByteFrequencyData(dataArray);
                ctx.fillStyle = "rgba(15, 23, 42, 0.3)";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                const barWidth = (canvas.width / bufferLength) * 2.5;
                let x = 0;
                for (let i = 0; i < bufferLength; i++) {
                    const barHeight = (dataArray[i] / 255) * canvas.height * 0.8;
                    const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
                    gradient.addColorStop(0, "#3b82f6");
                    gradient.addColorStop(0.5, "#8b5cf6");
                    gradient.addColorStop(1, "#ec4899");
                    ctx.fillStyle = gradient;
                    ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
                    x += barWidth + 1;
                }
            };
            draw();
        };

        // Helper: render score bar
        const renderScoreBar = (score: number, max: number = 10) => {
            const pct = (score / max) * 100;
            const color = pct >= 70 ? "from-emerald-500 to-teal-500" : pct >= 40 ? "from-amber-500 to-orange-500" : "from-red-500 to-rose-500";
            return (
                <div className="w-full bg-white/10 rounded-full h-2.5 mt-1">
                    <div className={`bg-gradient-to-r ${color} h-full rounded-full transition-all duration-1000`}
                        style={{ width: `${pct}%` }}></div>
                </div>
            );
        };

        // ─────────── PDF REPORT GENERATOR ───────────
        const downloadPDF = () => {
            if (!finalFeedback) return;
            const doc = new jsPDF({ unit: "mm", format: "a4" });
            const W = doc.internal.pageSize.getWidth();
            let y = 20;
            const LINE_H = 7;
            const MARGIN = 15;
            const maxW = W - MARGIN * 2;

            const addText = (text: string, size = 11, bold = false, color: [number, number, number] = [255, 255, 255]) => {
                doc.setFontSize(size);
                doc.setFont("helvetica", bold ? "bold" : "normal");
                doc.setTextColor(...color);
                const lines = doc.splitTextToSize(text, maxW);
                if (y + lines.length * LINE_H > 275) { doc.addPage(); y = 20; }
                doc.text(lines, MARGIN, y);
                y += lines.length * LINE_H + 2;
            };

            const addSection = (title: string) => {
                y += 4;
                if (y > 270) { doc.addPage(); y = 20; }
                doc.setFillColor(30, 60, 90);
                doc.roundedRect(MARGIN, y - 5, maxW, 10, 2, 2, "F");
                addText(title, 12, true, [100, 220, 180]);
            };

            // ── Background ──
            doc.setFillColor(15, 23, 42);
            doc.rect(0, 0, W, 297, "F");

            // ── Title ──
            addText("Interview Performance Report", 22, true, [100, 220, 180]);
            addText(`Career: ${career}`, 13, false, [180, 180, 220]);
            addText(`Date: ${new Date().toLocaleDateString()}`, 10, false, [150, 150, 180]);
            y += 4;

            // ── Overall Score ──
            addSection("Overall Score");
            addText(`${finalFeedback.overall_score.toFixed(1)} / 10  —  ${finalFeedback.overall_rating}`, 16, true, [255, 255, 255]);
            addText(finalFeedback.summary, 10, false, [200, 200, 220]);

            // ── Career Fit ──
            if (finalFeedback.career_fit_assessment) {
                addSection("Career Fit Assessment");
                addText(finalFeedback.career_fit_assessment, 10, false, [200, 200, 220]);
            }

            // ── Strengths ──
            addSection("Strengths");
            finalFeedback.strengths.forEach(s => addText(`• ${s}`, 10, false, [150, 240, 180]));

            // ── Areas to Improve ──
            addSection("Areas to Improve");
            finalFeedback.areas_to_improve.forEach(a => addText(`• ${a}`, 10, false, [255, 200, 150]));

            // ── Question Breakdown ──
            addSection("Question-by-Question Breakdown");
            finalFeedback.question_scores.forEach((q, i) => {
                addText(`Q${i + 1}: ${q.question}`, 10, true, [180, 200, 255]);
                addText(`Score: ${(q.score * 10).toFixed(1)}/10  —  ${q.brief_comment}`, 9, false, [200, 200, 220]);
                y += 2;
            });

            // ── Tips ──
            addSection("Tips for Improvement");
            finalFeedback.tips.forEach(t => addText(`→ ${t}`, 10, false, [200, 200, 220]));

            // ── Transcript ──
            addSection("Full Transcript");
            transcript.forEach(entry => {
                const label = entry.speaker === "ai" ? "AI:" : "You:";
                const color: [number, number, number] = entry.speaker === "ai" ? [100, 180, 255] : [100, 240, 180];
                addText(`${label} ${entry.text}`, 9, false, color);
            });

            doc.save(`interview-report-${career.replace(/\s+/g, "-").toLowerCase()}.pdf`);
        };

        // ─────────── RENDER ───────────

        if (error && phase === "loading") {
            return (
                <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                    <div className="text-center p-8 bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 max-w-md">
                        <div className="text-5xl mb-4">⚠️</div>
                        <h2 className="text-2xl font-bold text-white mb-3">Cannot Start Interview</h2>
                        <p className="text-white/70 mb-6">{error}</p>
                        <button onClick={() => navigate("/dashboard")}
                            className="px-6 py-3 bg-white/20 text-white font-bold rounded-xl hover:bg-white/30 transition-all">
                            Back to Dashboard
                        </button>
                    </div>
                </div>
            );
        }

        if (phase === "loading") {
            return (
                <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                    <div className="text-center">
                        <div className="relative w-24 h-24 mx-auto mb-6">
                            <div className="absolute inset-0 rounded-full border-4 border-purple-500/30 animate-ping"></div>
                            <div className="absolute inset-2 rounded-full border-4 border-t-purple-400 animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center text-4xl">🎤</div>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Preparing Your Interview</h2>
                        <p className="text-white/60">Generating personalized questions...</p>
                    </div>
                </div>
            );
        }

        if (phase === "generating_feedback") {
            return (
                <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                    <div className="text-center">
                        <div className="relative w-24 h-24 mx-auto mb-6">
                            <div className="absolute inset-0 rounded-full border-4 border-emerald-500/30 animate-ping"></div>
                            <div className="absolute inset-2 rounded-full border-4 border-t-emerald-400 animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center text-4xl">📊</div>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Analyzing Your Interview</h2>
                        <p className="text-white/60">Generating comprehensive feedback...</p>
                    </div>
                </div>
            );
        }

        // ─────────── COMPLETED STATE WITH FINAL FEEDBACK ───────────
        if (phase === "completed") {
            return (
                <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 p-6 overflow-y-auto">
                    <div className="max-w-3xl mx-auto space-y-6">
                        {/* Header */}
                        <div className="text-center pt-6">
                            <div className="text-6xl mb-4">🎉</div>
                            <h1 className="text-4xl font-black text-white mb-2">Interview Complete!</h1>
                            <p className="text-white/70 text-lg">
                                Voice interview for <span className="text-emerald-400 font-bold">{career}</span>
                            </p>
                        </div>

                        {/* Overall Score Card */}
                        {finalFeedback && (
                            <>
                                <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 p-8 text-center">
                                    <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 mb-2">
                                        {finalFeedback.overall_score.toFixed(1)}/10
                                    </div>
                                    <div className={`inline-block px-4 py-1 rounded-full text-sm font-bold mb-4 ${finalFeedback.overall_rating === "Excellent" ? "bg-emerald-500/20 text-emerald-300" :
                                        finalFeedback.overall_rating === "Very Good" ? "bg-teal-500/20 text-teal-300" :
                                            finalFeedback.overall_rating === "Good" ? "bg-blue-500/20 text-blue-300" :
                                                finalFeedback.overall_rating === "Average" ? "bg-amber-500/20 text-amber-300" :
                                                    "bg-red-500/20 text-red-300"
                                        }`}>
                                        {finalFeedback.overall_rating}
                                    </div>
                                    {renderScoreBar(finalFeedback.overall_score)}
                                    <p className="text-white/70 mt-4 text-sm leading-relaxed">{finalFeedback.summary}</p>
                                </div>

                                {/* Career Fit */}
                                {finalFeedback.career_fit_assessment && (
                                    <div className="bg-purple-500/10 backdrop-blur rounded-2xl p-6 border border-purple-500/20">
                                        <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider mb-2">🎯 Career Fit Assessment</h3>
                                        <p className="text-white/80 text-sm leading-relaxed">{finalFeedback.career_fit_assessment}</p>
                                    </div>
                                )}

                                {/* Strengths + Areas to Improve */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="bg-emerald-500/10 backdrop-blur rounded-2xl p-6 border border-emerald-500/20">
                                        <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-3">💪 Strengths</h3>
                                        <ul className="space-y-2">
                                            {finalFeedback.strengths.map((s, i) => (
                                                <li key={i} className="text-white/80 text-sm flex items-start gap-2">
                                                    <span className="text-emerald-400 mt-0.5">✓</span> {s}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="bg-amber-500/10 backdrop-blur rounded-2xl p-6 border border-amber-500/20">
                                        <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-3">📈 Areas to Improve</h3>
                                        <ul className="space-y-2">
                                            {finalFeedback.areas_to_improve.map((a, i) => (
                                                <li key={i} className="text-white/80 text-sm flex items-start gap-2">
                                                    <span className="text-amber-400 mt-0.5">→</span> {a}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {/* Question-by-Question Scores */}
                                {finalFeedback.question_scores.length > 0 && (
                                    <div className="bg-white/5 backdrop-blur rounded-2xl p-6 border border-white/10">
                                        <h3 className="text-sm font-bold text-white/60 uppercase tracking-wider mb-4">📝 Question-by-Question Breakdown</h3>
                                        <div className="space-y-4">
                                            {finalFeedback.question_scores.map((qs, i) => (
                                                <div key={i} className="bg-white/5 rounded-xl p-4">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-white/50 text-xs font-bold">Q{i + 1}</span>
                                                        <span className="text-white font-bold text-sm">{qs.score.toFixed(1)}/10</span>
                                                    </div>
                                                    <p className="text-white/70 text-sm mb-2 line-clamp-2">{qs.question}</p>
                                                    {renderScoreBar(qs.score)}
                                                    <p className="text-white/50 text-xs mt-2 italic">{qs.brief_comment}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Tips */}
                                {finalFeedback.tips.length > 0 && (
                                    <div className="bg-blue-500/10 backdrop-blur rounded-2xl p-6 border border-blue-500/20">
                                        <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-3">💡 Tips for Improvement</h3>
                                        <ul className="space-y-2">
                                            {finalFeedback.tips.map((tip, i) => (
                                                <li key={i} className="text-white/80 text-sm flex items-start gap-2">
                                                    <span className="text-blue-400 font-bold">{i + 1}.</span> {tip}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </>
                        )}

                        {/* Transcript Summary */}
                        <div className="bg-white/5 rounded-2xl p-6 border border-white/10 max-h-64 overflow-y-auto">
                            <h3 className="text-sm font-bold text-white/40 uppercase tracking-wider mb-3">📄 Full Transcript</h3>
                            {transcript.map((entry, i) => (
                                <div key={i} className={`mb-3 ${entry.speaker === "ai" ? "text-blue-300" : "text-emerald-300"}`}>
                                    <span className="text-xs font-bold uppercase opacity-60">
                                        {entry.speaker === "ai" ? "🤖 AI" : "🧑 You"}:
                                    </span>
                                    <p className="text-sm text-white/80 mt-1">{entry.text}</p>
                                </div>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-4 pb-8">
                            <button onClick={() => navigate("/dashboard")}
                                className="flex-1 px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl
                                     hover:shadow-[0_10px_30px_rgba(16,185,129,0.4)] hover:-translate-y-1 transition-all">
                                Back to Dashboard
                            </button>
                            {finalFeedback && (
                                <button onClick={downloadPDF}
                                    className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl
                                         hover:shadow-[0_10px_30px_rgba(99,102,241,0.4)] hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
                                    📄 Download Report (PDF)
                                </button>
                            )}
                            <button onClick={() => { setPhase("loading"); setTranscript([]); setCurrentQ(0); setFeedback(null); setFinalFeedback(null); setIsFollowUp(false); setActiveQuestion(""); initInterview(); }}
                                className="flex-1 px-6 py-4 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-all">
                                Retake Interview
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        // ─────────── MAIN INTERVIEW UI ───────────
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col">
                {/* Header */}
                <div className="p-6 flex items-center justify-between">
                    <button onClick={() => navigate("/dashboard")}
                        className="text-white/60 hover:text-white flex items-center gap-2 transition-colors">
                        <span>←</span> Dashboard
                    </button>
                    <div className="text-center">
                        <h1 className="text-xl font-bold text-white">Voice Interview</h1>
                        <p className="text-white/50 text-sm">{career}</p>
                    </div>
                    <div className="text-white/60 text-sm font-bold">
                        {currentQ + 1} / {questions.length}
                    </div>
                </div>

                {/* Progress bar */}
                <div className="px-6">
                    <div className="w-full bg-white/10 rounded-full h-1.5">
                        <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 h-full rounded-full transition-all duration-700"
                            style={{ width: `${((currentQ + 1) / Math.max(questions.length, 1)) * 100}%` }}></div>
                    </div>
                </div>

                {/* Main content */}
                <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">

                    {/* Current question card */}
                    <div className="max-w-2xl w-full bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 p-8">
                        <div className="flex items-start gap-4">
                            <div className={`w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-2xl flex-shrink-0
                             ${isSpeaking ? "animate-pulse ring-4 ring-blue-500/30" : ""}`}>
                                🤖
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <p className="text-xs font-bold text-blue-400 uppercase tracking-wider">AI Interviewer</p>
                                    {isFollowUp && (
                                        <span className="text-[10px] px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded-full font-bold">
                                            FOLLOW-UP
                                        </span>
                                    )}
                                </div>
                                <p className="text-white text-lg leading-relaxed">
                                    {activeQuestion || questions[currentQ] || "Preparing question..."}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Waveform visualization */}
                    {phase === "recording" && (
                        <canvas ref={canvasRef} width={600} height={100}
                            className="w-full max-w-2xl rounded-2xl bg-slate-800/50" />
                    )}

                    {/* Live transcript */}
                    {currentTranscript && phase === "recording" && (
                        <div className="max-w-2xl w-full bg-emerald-500/10 rounded-2xl p-4 border border-emerald-500/20">
                            <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">Live Transcription</p>
                            <p className="text-white/80 italic">{currentTranscript}</p>
                        </div>
                    )}

                    {/* Feedback + Missing Parts */}
                    {feedback && phase === "processing" && (
                        <div className="max-w-2xl w-full space-y-3 animate-fadeIn">
                            <div className="bg-amber-500/10 rounded-2xl p-4 border border-amber-500/20">
                                <p className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">AI Feedback</p>
                                <p className="text-white/80">{feedback}</p>
                            </div>
                            {partsMissing.length > 0 && (
                                <div className="bg-red-500/10 rounded-2xl p-4 border border-red-500/20">
                                    <p className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2">⚠️ Missing Parts</p>
                                    <ul className="space-y-1">
                                        {partsMissing.map((part, i) => (
                                            <li key={i} className="text-white/70 text-sm flex items-start gap-2">
                                                <span className="text-red-400">•</span> {part}
                                            </li>
                                        ))}
                                    </ul>
                                    <p className="text-white/50 text-xs mt-2 italic">A follow-up question will be asked...</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="max-w-2xl w-full bg-red-500/10 rounded-2xl p-4 border border-red-500/20">
                            <p className="text-red-300">{error}</p>
                        </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex flex-col items-center gap-4 mt-4">
                        {phase === "ready" && (
                            <button onClick={startInterview}
                                className="group relative px-12 py-5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white
                                     font-bold text-xl rounded-2xl shadow-[0_20px_60px_-15px_rgba(147,51,234,0.5)]
                                     hover:shadow-[0_25px_70px_-15px_rgba(147,51,234,0.7)]
                                     hover:scale-105 hover:-translate-y-1 transition-all duration-300 active:scale-95">
                                <span className="flex items-center gap-3">
                                    <span className="text-3xl">🎤</span>
                                    Start Interview
                                </span>
                            </button>
                        )}

                        {phase === "interviewing" && !isSpeaking && (
                            <button onClick={() => {
                                const recognition = startBrowserSTT();
                                startRecording();
                                (window as any).__speechRecognition = recognition;
                            }}
                                className="group relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500
                                     shadow-[0_10px_40px_rgba(16,185,129,0.4)]
                                     hover:shadow-[0_15px_50px_rgba(16,185,129,0.6)]
                                     hover:scale-110 transition-all duration-300 active:scale-95
                                     flex items-center justify-center">
                                <span className="text-4xl">🎙️</span>
                            </button>
                        )}

                        {phase === "interviewing" && isSpeaking && (
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-20 h-20 rounded-full bg-blue-500/20 flex items-center justify-center animate-pulse">
                                    <span className="text-3xl">🔊</span>
                                </div>
                                <p className="text-white/50 text-sm">AI is speaking...</p>
                            </div>
                        )}

                        {phase === "recording" && (
                            <button onClick={() => {
                                if ((window as any).__speechRecognition) {
                                    try { (window as any).__speechRecognition.stop(); } catch { }
                                }
                                stopRecording();
                            }}
                                className="group relative w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-rose-600
                                     shadow-[0_10px_40px_rgba(239,68,68,0.4)]
                                     hover:shadow-[0_15px_50px_rgba(239,68,68,0.6)]
                                     animate-pulse hover:animate-none
                                     hover:scale-110 transition-all duration-300 active:scale-95
                                     flex items-center justify-center">
                                <span className="text-4xl">⏹️</span>
                            </button>
                        )}

                        {phase === "processing" && (
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-16 h-16 rounded-full border-4 border-t-purple-400 border-purple-500/30 animate-spin"></div>
                                <p className="text-white/50 text-sm">Analyzing your response...</p>
                            </div>
                        )}

                        {phase === "interviewing" && !isSpeaking && (
                            <p className="text-white/40 text-sm">Tap the mic to record your answer</p>
                        )}
                        {phase === "recording" && (
                            <p className="text-red-300 text-sm font-medium animate-pulse">🔴 Recording... Tap to stop</p>
                        )}
                    </div>
                </div>

                {/* Transcript history */}
                {transcript.length > 0 && (
                    <div className="mx-6 mb-6 max-h-48 overflow-y-auto bg-white/5 backdrop-blur rounded-2xl border border-white/10 p-4">
                        <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3">Conversation</h3>
                        {transcript.map((entry, i) => (
                            <div key={i} className={`mb-2 flex gap-2 ${entry.speaker === "ai" ? "text-blue-300" : "text-emerald-300"}`}>
                                <span className="text-sm">{entry.speaker === "ai" ? "🤖" : "🧑"}</span>
                                <p className="text-sm text-white/70">{entry.text}</p>
                            </div>
                        ))}
                        <div ref={transcriptEndRef} />
                    </div>
                )}
            </div>
        );
    };

export default VoiceInterview;
