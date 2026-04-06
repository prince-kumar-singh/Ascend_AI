/**
 * Code Hints API Service
 * 
 * Provides AI-powered hints for coding challenges
 */

import type { HintRequest, HintResponse, ChallengeLanguage } from '../types/phase2/codeChallenge.types';

const AI_SERVICE_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:7000';

/**
 * Get AI-powered hint for a coding challenge
 */
export async function getCodeHint(request: HintRequest): Promise<HintResponse> {
    const response = await fetch(`${AI_SERVICE_URL}/api/v1/code/hint`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
    });
    
    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || 'Failed to get hint');
    }
    
    return response.json();
}

/**
 * Analyze code for potential issues
 */
export interface CodeAnalysisResult {
    syntaxErrors: string[];
    potentialBugs: string[];
    styleIssues: string[];
    suggestions: string[];
}

export async function analyzeCode(
    code: string,
    language: ChallengeLanguage
): Promise<CodeAnalysisResult> {
    const response = await fetch(`${AI_SERVICE_URL}/api/v1/code/analyze`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, language }),
    });
    
    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || 'Failed to analyze code');
    }
    
    return response.json();
}

/**
 * Get solution explanation (after completing the challenge)
 */
export interface SolutionExplanation {
    approach: string;
    timeComplexity: string;
    spaceComplexity: string;
    keyInsights: string[];
    alternativeApproaches?: string[];
}

export async function getSolutionExplanation(
    challengeId: string,
    userCode: string,
    language: ChallengeLanguage
): Promise<SolutionExplanation> {
    const response = await fetch(`${AI_SERVICE_URL}/api/v1/code/explain`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ challengeId, userCode, language }),
    });
    
    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || 'Failed to get explanation');
    }
    
    return response.json();
}

/**
 * Pre-defined hint levels
 */
export const HINT_LEVELS = {
    1: { label: 'Gentle Nudge', description: 'A subtle hint without revealing the solution' },
    2: { label: 'Guidance', description: 'More specific direction with approach suggestions' },
    3: { label: 'Detailed Help', description: 'Step-by-step guidance with code snippets' },
} as const;
