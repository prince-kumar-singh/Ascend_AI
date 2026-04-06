/**
 * Test Case Validation Engine
 * 
 * Validates user code against test cases by executing code and comparing outputs
 */

import type { TestCase, TestResult, ValidationResult, ChallengeLanguage } from '../types/phase2/codeChallenge.types';

/**
 * Deep equality check for comparing outputs
 */
function deepEqual(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    
    if (a === null || b === null) return a === b;
    if (typeof a !== typeof b) return false;
    
    if (typeof a === 'number' && typeof b === 'number') {
        // Handle floating point comparison
        if (Number.isNaN(a) && Number.isNaN(b)) return true;
        return Math.abs(a - b) < Number.EPSILON;
    }
    
    if (Array.isArray(a) && Array.isArray(b)) {
        if (a.length !== b.length) return false;
        return a.every((item, index) => deepEqual(item, b[index]));
    }
    
    if (typeof a === 'object' && typeof b === 'object') {
        const keysA = Object.keys(a as object);
        const keysB = Object.keys(b as object);
        if (keysA.length !== keysB.length) return false;
        return keysA.every(key => 
            deepEqual(
                (a as Record<string, unknown>)[key], 
                (b as Record<string, unknown>)[key]
            )
        );
    }
    
    return false;
}

/**
 * Format value for display
 */
function formatValue(value: unknown): string {
    if (value === undefined) return 'undefined';
    if (value === null) return 'null';
    if (typeof value === 'string') return `"${value}"`;
    if (Array.isArray(value)) return JSON.stringify(value);
    if (typeof value === 'object') return JSON.stringify(value, null, 2);
    return String(value);
}

/**
 * Wrap user code with test harness for JavaScript
 */
function wrapJavaScriptCode(
    userCode: string, 
    functionName: string, 
    testCases: TestCase[]
): string {
    // Generate test case execution code
    const testExecution = testCases.map((tc, _index) => {
        const inputStr = JSON.stringify(tc.input);
        return `
        try {
            const startTime = performance.now();
            const input = ${inputStr};
            const result = Array.isArray(input) ? ${functionName}(...input) : ${functionName}(input);
            const endTime = performance.now();
            __results__.push({
                testId: "${tc.id}",
                testName: "${tc.name.replace(/"/g, '\\"')}",
                input: input,
                expectedOutput: ${JSON.stringify(tc.expectedOutput)},
                actualOutput: result,
                executionTime: endTime - startTime,
                passed: false, // Will be determined by validator
                isHidden: ${tc.isHidden || false}
            });
        } catch (e) {
            __results__.push({
                testId: "${tc.id}",
                testName: "${tc.name.replace(/"/g, '\\"')}",
                input: ${inputStr},
                expectedOutput: ${JSON.stringify(tc.expectedOutput)},
                actualOutput: null,
                error: e.message,
                passed: false,
                isHidden: ${tc.isHidden || false}
            });
        }
        `;
    }).join('\n');
    
    return `
        const __results__ = [];
        
        // User's code
        ${userCode}
        
        // Execute test cases
        ${testExecution}
        
        // Return results
        __results__;
    `;
}

/**
 * Wrap user code with test harness for Python
 */
function wrapPythonCode(
    userCode: string,
    functionName: string,
    testCases: TestCase[]
): string {
    const testExecution = testCases.map((tc) => {
        const inputStr = JSON.stringify(tc.input);
        return `
try:
    import time
    import json
    start_time = time.time()
    test_input = json.loads('${inputStr.replace(/'/g, "\\'")}')
    if isinstance(test_input, list):
        result = ${functionName}(*test_input)
    else:
        result = ${functionName}(test_input)
    end_time = time.time()
    __results__.append({
        "testId": "${tc.id}",
        "testName": "${tc.name.replace(/"/g, '\\"')}",
        "input": test_input,
        "expectedOutput": json.loads('${JSON.stringify(tc.expectedOutput).replace(/'/g, "\\'")}'),
        "actualOutput": result,
        "executionTime": (end_time - start_time) * 1000,
        "passed": False,
        "isHidden": ${tc.isHidden ? 'True' : 'False'}
    })
except Exception as e:
    __results__.append({
        "testId": "${tc.id}",
        "testName": "${tc.name.replace(/"/g, '\\"')}",
        "input": json.loads('${inputStr.replace(/'/g, "\\'")}'),
        "expectedOutput": json.loads('${JSON.stringify(tc.expectedOutput).replace(/'/g, "\\'")}'),
        "actualOutput": None,
        "error": str(e),
        "passed": False,
        "isHidden": ${tc.isHidden ? 'True' : 'False'}
    })
`;
    }).join('\n');

    return `
import json

__results__ = []

# User's code
${userCode}

# Execute test cases
${testExecution}

# Output results as JSON
print("__TEST_RESULTS__:" + json.dumps(__results__))
`;
}

/**
 * Execute JavaScript code and run test cases
 */
function executeJavaScriptTests(
    userCode: string,
    functionName: string,
    testCases: TestCase[],
    loadedPackages?: Record<string, unknown>
): ValidationResult {
    try {
        const wrappedCode = wrapJavaScriptCode(userCode, functionName, testCases);
        
        // Create mock require
        const mockRequire = (packageName: string) => {
            if (loadedPackages && packageName in loadedPackages) {
                return loadedPackages[packageName];
            }
            throw new Error(`Package "${packageName}" is not available`);
        };
        
        // Transform ES6 imports to require
        let transformedCode = wrappedCode;
        transformedCode = transformedCode.replace(
            /import\s+(\w+)\s+from\s+['"]([^'"]+)['"]/g,
            'const $1 = require("$2")'
        );
        transformedCode = transformedCode.replace(
            /import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g,
            'const {$1} = require("$2")'
        );
        
        // Execute the code
        const fn = new Function('require', 'performance', transformedCode);
        const rawResults = fn(mockRequire, performance) as Array<{
            testId: string;
            testName: string;
            input: unknown;
            expectedOutput: unknown;
            actualOutput: unknown;
            executionTime?: number;
            error?: string;
            isHidden?: boolean;
        }>;
        
        // Validate results
        const results: TestResult[] = rawResults.map(r => ({
            ...r,
            passed: !r.error && deepEqual(r.actualOutput, r.expectedOutput)
        }));
        
        const passedTests = results.filter(r => r.passed).length;
        
        return {
            allPassed: passedTests === testCases.length,
            totalTests: testCases.length,
            passedTests,
            failedTests: testCases.length - passedTests,
            results
        };
    } catch (error) {
        return {
            allPassed: false,
            totalTests: testCases.length,
            passedTests: 0,
            failedTests: testCases.length,
            results: [],
            executionError: error instanceof Error ? error.message : 'Execution failed'
        };
    }
}

/**
 * Execute Python code and run test cases
 */
async function executePythonTests(
    userCode: string,
    functionName: string,
    testCases: TestCase[],
    pyodide: unknown
): Promise<ValidationResult> {
    const py = pyodide as {
        runPython: (code: string) => unknown;
        runPythonAsync: (code: string) => Promise<unknown>;
    };
    
    try {
        const wrappedCode = wrapPythonCode(userCode, functionName, testCases);
        
        // Redirect stdout to capture results
        py.runPython(`
import sys
from io import StringIO
sys.stdout = StringIO()
sys.stderr = StringIO()
        `);
        
        // Execute the code
        await py.runPythonAsync(wrappedCode);
        
        // Get stdout
        const stdout = py.runPython('sys.stdout.getvalue()') as string;
        
        // Reset stdout
        py.runPython(`
sys.stdout = StringIO()
sys.stderr = StringIO()
        `);
        
        // Extract results from stdout
        const resultsMatch = stdout.match(/__TEST_RESULTS__:(.+)/);
        if (!resultsMatch) {
            throw new Error('Failed to capture test results');
        }
        
        const rawResults = JSON.parse(resultsMatch[1]) as Array<{
            testId: string;
            testName: string;
            input: unknown;
            expectedOutput: unknown;
            actualOutput: unknown;
            executionTime?: number;
            error?: string;
            isHidden?: boolean;
        }>;
        
        // Validate results
        const results: TestResult[] = rawResults.map(r => ({
            ...r,
            passed: !r.error && deepEqual(r.actualOutput, r.expectedOutput)
        }));
        
        const passedTests = results.filter(r => r.passed).length;
        
        return {
            allPassed: passedTests === testCases.length,
            totalTests: testCases.length,
            passedTests,
            failedTests: testCases.length - passedTests,
            results
        };
    } catch (error) {
        return {
            allPassed: false,
            totalTests: testCases.length,
            passedTests: 0,
            failedTests: testCases.length,
            results: [],
            executionError: error instanceof Error ? error.message : 'Python execution failed'
        };
    }
}

/**
 * Main validation function
 */
export async function validateCode(
    userCode: string,
    functionName: string,
    testCases: TestCase[],
    language: ChallengeLanguage,
    pyodide?: unknown,
    loadedPackages?: Record<string, unknown>
): Promise<ValidationResult> {
    if (language === 'python') {
        if (!pyodide) {
            return {
                allPassed: false,
                totalTests: testCases.length,
                passedTests: 0,
                failedTests: testCases.length,
                results: [],
                executionError: 'Python runtime not initialized'
            };
        }
        return executePythonTests(userCode, functionName, testCases, pyodide);
    }
    
    return executeJavaScriptTests(userCode, functionName, testCases, loadedPackages);
}

export { formatValue, deepEqual };
