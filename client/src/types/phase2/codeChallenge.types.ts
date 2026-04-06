/**
 * Code Challenge Types
 * Types for in-browser code challenges with test case validation
 */

export type ChallengeLanguage = 'javascript' | 'python';
export type ChallengeDifficulty = 'beginner' | 'intermediate' | 'advanced';

/**
 * Single test case for code validation
 */
export interface TestCase {
    id: string;
    name: string;
    input: unknown;
    expectedOutput: unknown;
    isHidden?: boolean; // Hidden test cases (shown after completion)
    description?: string;
}

/**
 * Result of running a single test case
 */
export interface TestResult {
    testId: string;
    testName: string;
    passed: boolean;
    input: unknown;
    expectedOutput: unknown;
    actualOutput: unknown;
    executionTime?: number; // ms
    error?: string;
    isHidden?: boolean;
}

/**
 * Overall validation result
 */
export interface ValidationResult {
    allPassed: boolean;
    totalTests: number;
    passedTests: number;
    failedTests: number;
    results: TestResult[];
    executionError?: string;
}

/**
 * AI Hint request
 */
export interface HintRequest {
    challengeId: string;
    userCode: string;
    language: ChallengeLanguage;
    errorMessage?: string;
    failedTestCases?: string[];
    hintLevel: 1 | 2 | 3; // 1=subtle, 2=moderate, 3=detailed
}

/**
 * AI Hint response
 */
export interface HintResponse {
    hint: string;
    hintLevel: 1 | 2 | 3;
    suggestedApproach?: string;
    relatedConcepts?: string[];
    codeSnippet?: string; // Only for level 3 hints
}

/**
 * Code Challenge definition
 */
export interface CodeChallenge {
    id: string;
    title: string;
    description: string;
    difficulty: ChallengeDifficulty;
    language: ChallengeLanguage;
    
    // Instructions
    instructions: string; // Markdown supported
    constraints?: string[];
    examples?: {
        input: string;
        output: string;
        explanation?: string;
    }[];
    
    // Code
    starterCode: string;
    solutionCode?: string; // For reference (hidden from user)
    
    // Function signature that user must implement
    functionName: string;
    functionSignature: string; // e.g., "function add(a: number, b: number): number"
    
    // Test cases
    testCases: TestCase[];
    
    // Hints (pre-defined, used before AI hints are requested)
    preDefinedHints?: string[];
    
    // Metadata
    topics: string[];
    estimatedTime?: number; // minutes
    points?: number;
    
    // Learning context
    roadmapId?: string;
    dayNumber?: number;
    taskId?: string;
}

/**
 * User's challenge progress
 */
export interface ChallengeProgress {
    challengeId: string;
    userId: string;
    status: 'not_started' | 'in_progress' | 'completed' | 'failed';
    attempts: number;
    lastAttemptCode?: string;
    lastAttemptResults?: ValidationResult;
    hintsUsed: number;
    completedAt?: Date;
    score?: number;
}

/**
 * Challenge submission
 */
export interface ChallengeSubmission {
    challengeId: string;
    code: string;
    language: ChallengeLanguage;
    timestamp: Date;
}
