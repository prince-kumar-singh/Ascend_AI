import React, { useState, useCallback, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import type { OnMount } from '@monaco-editor/react';
import { AutoTypings, LocalStorageCache } from 'monaco-editor-auto-typings';
import {
    Play,
    CheckCircle,
    XCircle,
    Terminal,
    Code2,
    AlertCircle,
    Loader2,
    Lightbulb,
    RotateCcw,
    Send,
    Clock,
    Trophy,
    Eye,
    EyeOff,
    ChevronDown,
    ChevronUp,
    Zap,
    BookOpen
} from 'lucide-react';
import { initializePyodide } from '../../utils/executionEngine';
import { loadJavaScriptPackages, getAvailablePackages } from '../../utils/packageLoader';
import { parseImports } from '../../utils/importParser';
import { validateCode, formatValue } from '../../utils/testCaseValidator';
import { getCodeHint, HINT_LEVELS } from '../../services/codeHintsApi';
import type { 
    CodeChallenge, 
    ValidationResult, 
    HintResponse
} from '../../types/phase2/codeChallenge.types';

interface CodeChallengeEditorProps {
    challenge: CodeChallenge;
    onComplete?: (passed: boolean, code: string, results: ValidationResult) => void;
    onProgress?: (code: string) => void;
    initialCode?: string; // Resume from saved code
}

/**
 * In-Browser Code Editor with Test Cases and AI Hints
 * 
 * Features:
 * - Monaco Editor with syntax highlighting
 * - Pre-loaded starter code
 * - Test case validation
 * - AI-powered hints when stuck
 * - Real-time feedback
 */
const CodeChallengeEditor: React.FC<CodeChallengeEditorProps> = ({
    challenge,
    onComplete,
    onProgress,
    initialCode
}) => {
    // Code state
    const [code, setCode] = useState(initialCode || challenge.starterCode);
    const [isRunning, setIsRunning] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Results state
    const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
    const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
    
    // Hint state
    const [currentHint, setCurrentHint] = useState<HintResponse | null>(null);
    const [hintLevel, setHintLevel] = useState<1 | 2 | 3>(1);
    const [isLoadingHint, setIsLoadingHint] = useState(false);
    const [hintsUsed, setHintsUsed] = useState(0);
    const [showHintPanel, setShowHintPanel] = useState(false);
    
    // UI state
    const [showTestDetails, setShowTestDetails] = useState(true);
    const [showHiddenTests, setShowHiddenTests] = useState(false);
    const [activeTab, setActiveTab] = useState<'instructions' | 'tests' | 'output'>('instructions');
    const [attempts, setAttempts] = useState(0);
    
    // Runtime references
    const pyodideRef = useRef<unknown>(null);
    const autoTypingsRef = useRef<{ dispose: () => void } | null>(null);
    const [isPyodideLoading, setIsPyodideLoading] = useState(false);
    
    // Save progress on code change
    useEffect(() => {
        const timer = setTimeout(() => {
            onProgress?.(code);
        }, 1000);
        return () => clearTimeout(timer);
    }, [code, onProgress]);

    /**
     * Handle Monaco Editor mount
     */
    const handleEditorMount: OnMount = useCallback((editor, monaco) => {
        if (challenge.language === 'javascript') {
            if (autoTypingsRef.current) {
                autoTypingsRef.current.dispose();
            }
            
            AutoTypings.create(editor, {
                sourceCache: new LocalStorageCache(),
                monaco: monaco,
                preloadPackages: true,
            }).then((instance) => {
                autoTypingsRef.current = instance;
            }).catch((err) => {
                console.warn('Failed to initialize auto-typings:', err);
            });
        }
    }, [challenge.language]);

    /**
     * Load Pyodide if needed
     */
    const ensurePyodide = useCallback(async () => {
        if (pyodideRef.current) return pyodideRef.current;
        
        setIsPyodideLoading(true);
        setConsoleOutput(['🐍 Loading Python runtime...']);
        try {
            pyodideRef.current = await initializePyodide();
            setConsoleOutput(prev => [...prev, '✅ Python ready']);
            return pyodideRef.current;
        } finally {
            setIsPyodideLoading(false);
        }
    }, []);

    /**
     * Run code (quick test without full validation)
     */
    const runCode = useCallback(async () => {
        setIsRunning(true);
        setConsoleOutput([]);
        setActiveTab('output');
        
        try {
            // Auto-detect and load packages
            const packages = parseImports(code, challenge.language);
            let loadedPackages: Record<string, unknown> = {};
            
            if (challenge.language === 'javascript' && packages.length > 0) {
                setConsoleOutput([`📦 Loading packages: ${packages.join(', ')}`]);
                const supportedList = getAvailablePackages('javascript');
                const packagesToLoad = packages.filter(pkg => 
                    supportedList.includes(pkg.toLowerCase())
                );
                if (packagesToLoad.length > 0) {
                    loadedPackages = await loadJavaScriptPackages(packagesToLoad);
                }
            }
            
            let pyodide = null;
            if (challenge.language === 'python') {
                pyodide = await ensurePyodide();
            }
            
            // Run with only visible test cases for quick feedback
            const visibleTests = challenge.testCases.filter(tc => !tc.isHidden);
            const result = await validateCode(
                code,
                challenge.functionName,
                visibleTests,
                challenge.language,
                pyodide,
                loadedPackages
            );
            
            if (result.executionError) {
                setConsoleOutput([`❌ Error: ${result.executionError}`]);
            } else {
                setConsoleOutput([
                    `✓ Ran ${result.totalTests} test(s)`,
                    `✅ Passed: ${result.passedTests}`,
                    `❌ Failed: ${result.failedTests}`
                ]);
            }
            
            setValidationResult(result);
        } catch (err) {
            setConsoleOutput([`❌ ${err instanceof Error ? err.message : 'Execution error'}`]);
        } finally {
            setIsRunning(false);
        }
    }, [code, challenge, ensurePyodide]);

    /**
     * Submit code for full validation
     */
    const submitCode = useCallback(async () => {
        setIsSubmitting(true);
        setConsoleOutput([]);
        setActiveTab('tests');
        setAttempts(prev => prev + 1);
        
        try {
            // Load packages
            const packages = parseImports(code, challenge.language);
            let loadedPackages: Record<string, unknown> = {};
            
            if (challenge.language === 'javascript' && packages.length > 0) {
                const supportedList = getAvailablePackages('javascript');
                const packagesToLoad = packages.filter(pkg => 
                    supportedList.includes(pkg.toLowerCase())
                );
                if (packagesToLoad.length > 0) {
                    loadedPackages = await loadJavaScriptPackages(packagesToLoad);
                }
            }
            
            let pyodide = null;
            if (challenge.language === 'python') {
                pyodide = await ensurePyodide();
            }
            
            // Run ALL test cases (including hidden ones)
            const result = await validateCode(
                code,
                challenge.functionName,
                challenge.testCases,
                challenge.language,
                pyodide,
                loadedPackages
            );
            
            setValidationResult(result);
            
            if (result.allPassed) {
                setShowHiddenTests(true);
                setConsoleOutput([
                    '🎉 Congratulations! All tests passed!',
                    `✅ ${result.passedTests}/${result.totalTests} tests passed`
                ]);
            } else {
                setConsoleOutput([
                    `❌ ${result.failedTests} test(s) failed`,
                    `✅ ${result.passedTests}/${result.totalTests} tests passed`
                ]);
            }
            
            onComplete?.(result.allPassed, code, result);
        } catch (err) {
            setConsoleOutput([`❌ ${err instanceof Error ? err.message : 'Submission error'}`]);
        } finally {
            setIsSubmitting(false);
        }
    }, [code, challenge, ensurePyodide, onComplete]);

    /**
     * Get AI hint
     */
    const requestHint = useCallback(async () => {
        setIsLoadingHint(true);
        
        try {
            const failedTestNames = validationResult?.results
                .filter(r => !r.passed)
                .map(r => r.testName) || [];
            
            const hint = await getCodeHint({
                challengeId: challenge.id,
                userCode: code,
                language: challenge.language,
                errorMessage: validationResult?.executionError,
                failedTestCases: failedTestNames,
                hintLevel
            });
            
            setCurrentHint(hint);
            setHintsUsed(prev => prev + 1);
            setShowHintPanel(true);
        } catch (err) {
            // Fallback to pre-defined hints if AI service unavailable
            if (challenge.preDefinedHints && challenge.preDefinedHints.length > hintsUsed) {
                setCurrentHint({
                    hint: challenge.preDefinedHints[Math.min(hintsUsed, challenge.preDefinedHints.length - 1)],
                    hintLevel
                });
                setHintsUsed(prev => prev + 1);
                setShowHintPanel(true);
            } else {
                setConsoleOutput(prev => [...prev, `⚠️ Hint unavailable: ${err instanceof Error ? err.message : 'Unknown error'}`]);
            }
        } finally {
            setIsLoadingHint(false);
        }
    }, [challenge, code, hintLevel, hintsUsed, validationResult]);

    /**
     * Reset code to starter
     */
    const resetCode = useCallback(() => {
        if (confirm('Reset code to starter template? Your changes will be lost.')) {
            setCode(challenge.starterCode);
            setValidationResult(null);
            setConsoleOutput([]);
            setCurrentHint(null);
        }
    }, [challenge.starterCode]);

    const isDisabled = isRunning || isSubmitting || isPyodideLoading;
    const visibleTests = challenge.testCases.filter(tc => !tc.isHidden);
    const hiddenTests = challenge.testCases.filter(tc => tc.isHidden);

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-linear-to-r from-indigo-900 to-purple-900 text-white p-6">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <Code2 size={28} className="text-indigo-300" />
                        <div>
                            <h2 className="text-xl font-bold">{challenge.title}</h2>
                            <div className="flex items-center gap-3 mt-1">
                                <span className={`
                                    px-2 py-0.5 text-xs font-semibold rounded-full
                                    ${challenge.difficulty === 'beginner' ? 'bg-green-500/20 text-green-300' :
                                      challenge.difficulty === 'intermediate' ? 'bg-yellow-500/20 text-yellow-300' :
                                      'bg-red-500/20 text-red-300'}
                                `}>
                                    {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
                                </span>
                                <span className="text-indigo-300 text-sm flex items-center gap-1">
                                    <Clock size={14} />
                                    ~{challenge.estimatedTime || 15} min
                                </span>
                                {challenge.points && (
                                    <span className="text-amber-300 text-sm flex items-center gap-1">
                                        <Trophy size={14} />
                                        {challenge.points} XP
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <span className="px-4 py-1.5 bg-white/10 rounded-lg text-sm font-mono">
                        {challenge.language === 'javascript' ? '⚡ JavaScript' : '🐍 Python'}
                    </span>
                </div>
                <p className="text-indigo-200 text-sm">{challenge.description}</p>
            </div>

            <div className="flex flex-col lg:flex-row min-h-[600px]">
                {/* Left Panel - Instructions & Tests */}
                <div className="lg:w-2/5 border-r border-gray-200 flex flex-col bg-gray-50/50">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-200 bg-white sticky top-0 z-10">
                        {(['instructions', 'tests', 'output'] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`
                                    flex-1 px-4 py-3 text-sm font-semibold transition-all duration-200 border-b-2
                                    ${activeTab === tab 
                                        ? 'text-indigo-600 border-indigo-600 bg-indigo-50/30' 
                                        : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-gray-50'}
                                `}
                            >
                                {tab === 'instructions' && <BookOpen size={16} className="inline mr-2" />}
                                {tab === 'tests' && <CheckCircle size={16} className="inline mr-2" />}
                                {tab === 'output' && <Terminal size={16} className="inline mr-2" />}
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                {tab === 'tests' && validationResult && (
                                    <span className={`ml-2 px-1.5 py-0.5 text-xs rounded ${
                                        validationResult.allPassed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                        {validationResult.passedTests}/{validationResult.totalTests}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                    
                    {/* Tab Content */}
                    <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
                        {activeTab === 'instructions' && (
                            <div className="space-y-6">
                                {/* Instructions */}
                                <div className="prose prose-sm prose-indigo max-w-none text-gray-600 leading-relaxed">
                                    <div dangerouslySetInnerHTML={{ __html: challenge.instructions }} />
                                </div>
                                
                                {/* Function Signature */}
                                <div className="bg-[#1e1e1e] border border-gray-700 rounded-xl overflow-hidden shadow-sm">
                                    <div className="px-3 py-1.5 bg-[#252526] border-b border-gray-700 flex items-center justify-between">
                                        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Signature</span>
                                        <span className="text-[10px] text-gray-500 font-mono">{challenge.language}</span>
                                    </div>
                                    <div className="p-4 font-mono text-sm text-[#d4d4d4]">
                                        <div className="text-[#6A9955] mb-1 text-xs italic">// Write your code to match this signature</div>
                                        {challenge.functionSignature}
                                    </div>
                                </div>
                                
                                {/* Examples */}
                                {challenge.examples && challenge.examples.length > 0 && (
                                    <div className="space-y-3">
                                        <h4 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                                            <BookOpen size={16} className="text-indigo-600" />
                                            Examples
                                        </h4>
                                        <div className="space-y-3">
                                            {challenge.examples.map((ex, i) => (
                                                <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-200 shadow-sm relative overflow-hidden group hover:border-indigo-200 transition-colors">
                                                    <div className="absolute top-0 right-0 p-1.5 bg-gray-200 rounded-bl-lg text-[10px] font-bold text-gray-500">Ex {i + 1}</div>
                                                    <div className="space-y-2 text-sm">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-xs font-semibold text-gray-500 uppercase">Input</span>
                                                            <code className="bg-white border border-gray-200 px-2 py-1 rounded text-indigo-700 font-mono text-xs">{ex.input}</code>
                                                        </div>
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-xs font-semibold text-gray-500 uppercase">Output</span>
                                                            <code className="bg-white border border-gray-200 px-2 py-1 rounded text-green-700 font-mono text-xs">{ex.output}</code>
                                                        </div>
                                                    </div>
                                                    {ex.explanation && (
                                                        <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-600 italic flex gap-2">
                                                            <Lightbulb size={12} className="text-amber-500 shrink-0 mt-0.5" />
                                                            {ex.explanation}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                
                                {/* Constraints */}
                                {challenge.constraints && challenge.constraints.length > 0 && (
                                    <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4">
                                        <h4 className="font-bold text-amber-900 text-sm mb-3 flex items-center gap-2">
                                            <AlertCircle size={16} className="text-amber-600" />
                                            Constraints
                                        </h4>
                                        <ul className="text-sm text-amber-800 space-y-2 list-disc list-inside marker:text-amber-400">
                                            {challenge.constraints.map((c, i) => (
                                                <li key={i} className="pl-1">{c}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {activeTab === 'tests' && (
                            <div className="space-y-4 p-2">
                                {/* Visible Test Cases */}
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-bold text-gray-800 text-sm uppercase tracking-wide">Test Cases</h4>
                                    <button
                                        onClick={() => setShowTestDetails(!showTestDetails)}
                                        className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded hover:bg-indigo-100 transition-colors flex items-center gap-1"
                                    >
                                        {showTestDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                        {showTestDetails ? 'Collapse All' : 'Expand All'}
                                    </button>
                                </div>
                                
                                {visibleTests.map((tc, idx) => {
                                    const result = validationResult?.results.find(r => r.testId === tc.id);
                                    return (
                                        <div
                                            key={tc.id}
                                            className={`
                                                border rounded-xl overflow-hidden shadow-sm transition-all duration-200
                                                ${result?.passed ? 'border-green-200 bg-white ring-1 ring-green-100' :
                                                  result?.passed === false ? 'border-red-200 bg-white ring-1 ring-red-100' :
                                                  'border-gray-200 bg-white hover:border-indigo-200'}
                                            `}
                                        >
                                            <div className="p-3.5 flex items-center justify-between bg-linear-to-r from-transparent via-transparent to-gray-50/50">
                                                <div className="flex items-center gap-3">
                                                    {result?.passed ? (
                                                        <div className="p-1 bg-green-100 rounded-full">
                                                            <CheckCircle size={16} className="text-green-600" />
                                                        </div>
                                                    ) : result?.passed === false ? (
                                                        <div className="p-1 bg-red-100 rounded-full">
                                                            <XCircle size={16} className="text-red-600" />
                                                        </div>
                                                    ) : (
                                                        <div className="w-6 h-6 rounded-full border-2 border-gray-200 border-t-gray-400 animate-spin-slow flex items-center justify-center">
                                                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <span className="font-semibold text-sm text-gray-700 block">
                                                            Test Case {idx + 1}
                                                        </span>
                                                        <span className="text-xs text-gray-500 font-mono">
                                                            {tc.name}
                                                        </span>
                                                    </div>
                                                </div>
                                                {result?.executionTime && (
                                                    <span className="px-2 py-1 text-[10px] font-mono font-medium text-gray-500 bg-gray-100 rounded-md">
                                                        {result.executionTime.toFixed(2)}ms
                                                    </span>
                                                )}
                                            </div>
                                            
                                            {showTestDetails && (
                                                <div className="px-4 pb-4 pt-0 space-y-3 border-t border-gray-50 bg-gray-50/30">
                                                    <div className="grid grid-cols-1 gap-2 mt-3">
                                                        <div className="bg-white border border-gray-100 rounded-lg p-2.5">
                                                            <span className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Input</span>
                                                            <code className="text-sm font-mono text-indigo-600 block bg-indigo-50/30 p-1.5 rounded">{formatValue(tc.input)}</code>
                                                        </div>
                                                        <div className="bg-white border border-gray-100 rounded-lg p-2.5">
                                                            <span className="text-xs font-semibold text-gray-400 uppercase mb-1 block">Expected Output</span>
                                                            <code className="text-sm font-mono text-green-600 block bg-green-50/30 p-1.5 rounded">{formatValue(tc.expectedOutput)}</code>
                                                        </div>
                                                    </div>
                                                    {result && !result.passed && (
                                                        <div className="bg-red-50 border border-red-100 rounded-lg p-3 animate-pulse-soft">
                                                            <span className="text-xs font-bold text-red-500 uppercase mb-1 flex items-center gap-1">
                                                                <AlertCircle size={12} />
                                                                Actual Output
                                                            </span>
                                                            <code className="text-sm font-mono text-red-700 block whitespace-pre-wrap">
                                                                {result.error || formatValue(result.actualOutput)}
                                                            </code>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                                
                                {/* Hidden Test Cases */}
                                {hiddenTests.length > 0 && (
                                    <div className="mt-4">
                                        <button
                                            onClick={() => setShowHiddenTests(!showHiddenTests)}
                                            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
                                        >
                                            {showHiddenTests ? <Eye size={16} /> : <EyeOff size={16} />}
                                            {hiddenTests.length} Hidden Test{hiddenTests.length > 1 ? 's' : ''}
                                            {!validationResult?.allPassed && ' (revealed after passing)'}
                                        </button>
                                        
                                        {showHiddenTests && validationResult?.allPassed && (
                                            <div className="mt-2 space-y-2">
                                                {hiddenTests.map((tc, idx) => {
                                                    return (
                                                        <div
                                                            key={tc.id}
                                                            className="border border-gray-200 rounded-lg p-3 bg-gray-50"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <CheckCircle size={16} className="text-green-600" />
                                                                <span className="text-sm font-medium">
                                                                    Hidden {idx + 1}: {tc.name}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {activeTab === 'output' && (
                            <div className="bg-gray-900 rounded-lg p-4 min-h-[200px] font-mono text-sm">
                                {consoleOutput.length > 0 ? (
                                    consoleOutput.map((line, idx) => (
                                        <div key={idx} className="text-gray-300">{line}</div>
                                    ))
                                ) : (
                                    <span className="text-gray-500 italic">Run your code to see output...</span>
                                )}
                            </div>
                        )}
                    </div>
                </div>
                
                {/* Right Panel - Editor */}
                <div className="lg:w-3/5 flex flex-col">
                    {/* Editor Toolbar */}
                    <div className="flex items-center justify-between px-4 py-2 bg-gray-100 border-b">
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-gray-600 font-medium">Code Editor</span>
                            <span className="text-xs text-gray-400">Attempt #{attempts || 1}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={resetCode}
                                disabled={isDisabled}
                                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors disabled:opacity-50"
                                title="Reset to starter code"
                            >
                                <RotateCcw size={18} />
                            </button>
                            <button
                                onClick={runCode}
                                disabled={isDisabled}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
                            >
                                {isRunning ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : (
                                    <Play size={16} />
                                )}
                                Run
                            </button>
                            <button
                                onClick={submitCode}
                                disabled={isDisabled}
                                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : (
                                    <Send size={16} />
                                )}
                                Submit
                            </button>
                        </div>
                    </div>
                    
                    {/* Monaco Editor */}
                    <div className="flex-1 min-h-[500px] border-b border-gray-100">
                        <Editor
                            height="100%"
                            language={challenge.language === 'python' ? 'python' : 'javascript'}
                            value={code}
                            onChange={(value) => setCode(value || '')}
                            onMount={handleEditorMount}
                            theme="vs-dark"
                            options={{
                                minimap: { enabled: false },
                                fontSize: 15,
                                fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
                                lineNumbers: 'on',
                                scrollBeyondLastLine: false,
                                automaticLayout: true,
                                tabSize: challenge.language === 'python' ? 4 : 2,
                                wordWrap: 'on',
                                padding: { top: 20, bottom: 20 },
                                suggestOnTriggerCharacters: true,
                                quickSuggestions: true,
                                renderLineHighlight: 'all',
                                cursorBlinking: 'smooth',
                                smoothScrolling: true
                            }}
                        />
                    </div>
                    
                    {/* Hint Panel */}
                    <div className="border-t border-gray-200 bg-linear-to-r from-amber-50 to-yellow-50">
                        <div className="p-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <Lightbulb size={20} className="text-amber-600" />
                                    <span className="font-semibold text-amber-800">Need Help?</span>
                                    {hintsUsed > 0 && (
                                        <span className="text-xs text-amber-600 bg-amber-200 px-2 py-0.5 rounded-full">
                                            {hintsUsed} hint{hintsUsed > 1 ? 's' : ''} used
                                        </span>
                                    )}
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    {/* Hint Level Selector */}
                                    <div className="flex bg-white rounded-lg border border-amber-200 overflow-hidden">
                                        {([1, 2, 3] as const).map((level) => (
                                            <button
                                                key={level}
                                                onClick={() => setHintLevel(level)}
                                                className={`
                                                    px-3 py-1.5 text-xs font-medium transition-colors
                                                    ${hintLevel === level 
                                                        ? 'bg-amber-500 text-white' 
                                                        : 'text-amber-700 hover:bg-amber-100'}
                                                `}
                                                title={HINT_LEVELS[level].description}
                                            >
                                                {HINT_LEVELS[level].label}
                                            </button>
                                        ))}
                                    </div>
                                    
                                    <button
                                        onClick={requestHint}
                                        disabled={isLoadingHint}
                                        className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 transition-colors disabled:opacity-50"
                                    >
                                        {isLoadingHint ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <Zap size={16} />
                                        )}
                                        Get Hint
                                    </button>
                                </div>
                            </div>
                            
                            {/* Hint Content */}
                            {showHintPanel && currentHint && (
                                <div className="bg-white rounded-lg border border-amber-200 p-4 mt-3">
                                    <div className="flex items-start gap-3">
                                        <AlertCircle size={20} className="text-amber-500 mt-0.5 shrink-0" />
                                        <div className="flex-1">
                                            <p className="text-gray-700">{currentHint.hint}</p>
                                            
                                            {currentHint.suggestedApproach && (
                                                <div className="mt-3 p-3 bg-amber-50 rounded-lg">
                                                    <h5 className="font-medium text-amber-800 text-sm mb-1">Suggested Approach:</h5>
                                                    <p className="text-sm text-amber-700">{currentHint.suggestedApproach}</p>
                                                </div>
                                            )}
                                            
                                            {currentHint.relatedConcepts && currentHint.relatedConcepts.length > 0 && (
                                                <div className="mt-2 flex flex-wrap gap-1">
                                                    {currentHint.relatedConcepts.map((concept, i) => (
                                                        <span 
                                                            key={i}
                                                            className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded"
                                                        >
                                                            {concept}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                            
                                            {currentHint.codeSnippet && (
                                                <div className="mt-3 bg-gray-900 text-gray-100 p-3 rounded-lg font-mono text-sm overflow-x-auto">
                                                    <pre>{currentHint.codeSnippet}</pre>
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => setShowHintPanel(false)}
                                            className="text-gray-400 hover:text-gray-600"
                                        >
                                            <XCircle size={18} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {/* Success Banner */}
                    {validationResult?.allPassed && (
                        <div className="bg-linear-to-r from-green-500 to-emerald-600 text-white p-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-white/20 rounded-full p-2">
                                    <Trophy size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg">Challenge Completed! 🎉</h4>
                                    <p className="text-green-100 text-sm">
                                        All {validationResult.totalTests} test cases passed in {attempts} attempt{attempts > 1 ? 's' : ''}
                                        {hintsUsed > 0 && ` with ${hintsUsed} hint${hintsUsed > 1 ? 's' : ''}`}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CodeChallengeEditor;
