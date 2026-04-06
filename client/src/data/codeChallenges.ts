/**
 * Sample Code Challenges
 * Pre-defined coding challenges with test cases for learning
 */

import type { CodeChallenge } from '../types/phase2/codeChallenge.types';

export const realChallenges: CodeChallenge[] = [
    // JavaScript Challenges
    {
        id: 'js-two-sum',
        title: 'Two Sum',
        description: 'Find two numbers that add up to a target',
        difficulty: 'beginner',
        language: 'javascript',
        instructions: `
            <h3>Problem</h3>
            <p>Given an array of integers <code>nums</code> and an integer <code>target</code>, return the indices of the two numbers that add up to <code>target</code>.</p>
            <p>You may assume that each input would have exactly one solution, and you may not use the same element twice.</p>
        `,
        constraints: [
            '2 ≤ nums.length ≤ 10^4',
            '-10^9 ≤ nums[i] ≤ 10^9',
            '-10^9 ≤ target ≤ 10^9',
            'Only one valid answer exists'
        ],
        examples: [
            { input: '[2, 7, 11, 15], 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9' },
            { input: '[3, 2, 4], 6', output: '[1, 2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6' },
            { input: '[3, 3], 6', output: '[0, 1]' }
        ],
        starterCode: `/**
 * @param {number[]} nums - Array of integers
 * @param {number} target - Target sum
 * @return {number[]} - Indices of the two numbers
 */
function twoSum(nums, target) {
    // Your code here
    
}`,
        solutionCode: `function twoSum(nums, target) {
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (map.has(complement)) {
            return [map.get(complement), i];
        }
        map.set(nums[i], i);
    }
    return [];
}`,
        functionName: 'twoSum',
        functionSignature: 'function twoSum(nums: number[], target: number): number[]',
        testCases: [
            { id: 'tc1', name: 'Basic case', input: [[2, 7, 11, 15], 9], expectedOutput: [0, 1] },
            { id: 'tc2', name: 'Middle elements', input: [[3, 2, 4], 6], expectedOutput: [1, 2] },
            { id: 'tc3', name: 'Same numbers', input: [[3, 3], 6], expectedOutput: [0, 1] },
            { id: 'tc4', name: 'Negative numbers', input: [[-1, -2, -3, -4, -5], -8], expectedOutput: [2, 4], isHidden: true },
            { id: 'tc5', name: 'Large array', input: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 19], expectedOutput: [8, 9], isHidden: true }
        ],
        preDefinedHints: [
            'Think about what you need to find for each number to reach the target',
            'A hash map can help you store numbers you\'ve seen and their indices',
            'For each number, check if (target - current number) exists in your map'
        ],
        topics: ['arrays', 'hash-map', 'two-pointers'],
        estimatedTime: 15,
        points: 100
    },
    {
        id: 'js-palindrome',
        title: 'Valid Palindrome',
        description: 'Check if a string is a palindrome',
        difficulty: 'beginner',
        language: 'javascript',
        instructions: `
            <h3>Problem</h3>
            <p>Given a string <code>s</code>, return <code>true</code> if it is a <strong>palindrome</strong>, or <code>false</code> otherwise.</p>
            <p>A palindrome reads the same forward and backward. Consider only alphanumeric characters and ignore cases.</p>
        `,
        constraints: [
            '1 ≤ s.length ≤ 2 × 10^5',
            's consists only of printable ASCII characters'
        ],
        examples: [
            { input: '"A man, a plan, a canal: Panama"', output: 'true', explanation: '"amanaplanacanalpanama" is a palindrome' },
            { input: '"race a car"', output: 'false', explanation: '"raceacar" is not a palindrome' },
            { input: '" "', output: 'true', explanation: 'Empty string after removing non-alphanumeric chars' }
        ],
        starterCode: `/**
 * @param {string} s - Input string
 * @return {boolean} - True if palindrome
 */
function isPalindrome(s) {
    // Your code here
    
}`,
        solutionCode: `function isPalindrome(s) {
    const cleaned = s.toLowerCase().replace(/[^a-z0-9]/g, '');
    return cleaned === cleaned.split('').reverse().join('');
}`,
        functionName: 'isPalindrome',
        functionSignature: 'function isPalindrome(s: string): boolean',
        testCases: [
            { id: 'tc1', name: 'Classic palindrome', input: ['A man, a plan, a canal: Panama'], expectedOutput: true },
            { id: 'tc2', name: 'Not palindrome', input: ['race a car'], expectedOutput: false },
            { id: 'tc3', name: 'Empty/spaces', input: [' '], expectedOutput: true },
            { id: 'tc4', name: 'Single char', input: ['a'], expectedOutput: true, isHidden: true },
            { id: 'tc5', name: 'Numbers only', input: ['12321'], expectedOutput: true, isHidden: true }
        ],
        preDefinedHints: [
            'First, think about how to clean the string (remove non-alphanumeric, make lowercase)',
            'Once cleaned, compare the string with its reverse',
            'You can use split, reverse, and join to reverse a string'
        ],
        topics: ['strings', 'two-pointers'],
        estimatedTime: 10,
        points: 75
    },
    {
        id: 'js-fizzbuzz',
        title: 'FizzBuzz',
        description: 'Classic programming problem for divisibility',
        difficulty: 'beginner',
        language: 'javascript',
        instructions: `
            <h3>Problem</h3>
            <p>Given an integer <code>n</code>, return an array of strings where:</p>
            <ul>
                <li><code>"FizzBuzz"</code> if <code>i</code> is divisible by 3 and 5</li>
                <li><code>"Fizz"</code> if <code>i</code> is divisible by 3</li>
                <li><code>"Buzz"</code> if <code>i</code> is divisible by 5</li>
                <li><code>i</code> (as a string) if none of the above conditions are true</li>
            </ul>
        `,
        constraints: ['1 ≤ n ≤ 10^4'],
        examples: [
            { input: '3', output: '["1", "2", "Fizz"]' },
            { input: '5', output: '["1", "2", "Fizz", "4", "Buzz"]' },
            { input: '15', output: '["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"]' }
        ],
        starterCode: `/**
 * @param {number} n - Upper limit
 * @return {string[]} - FizzBuzz array
 */
function fizzBuzz(n) {
    // Your code here
    
}`,
        solutionCode: `function fizzBuzz(n) {
    const result = [];
    for (let i = 1; i <= n; i++) {
        if (i % 15 === 0) result.push("FizzBuzz");
        else if (i % 3 === 0) result.push("Fizz");
        else if (i % 5 === 0) result.push("Buzz");
        else result.push(String(i));
    }
    return result;
}`,
        functionName: 'fizzBuzz',
        functionSignature: 'function fizzBuzz(n: number): string[]',
        testCases: [
            { id: 'tc1', name: 'n=3', input: [3], expectedOutput: ["1", "2", "Fizz"] },
            { id: 'tc2', name: 'n=5', input: [5], expectedOutput: ["1", "2", "Fizz", "4", "Buzz"] },
            { id: 'tc3', name: 'n=15', input: [15], expectedOutput: ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"] },
            { id: 'tc4', name: 'n=1', input: [1], expectedOutput: ["1"], isHidden: true }
        ],
        preDefinedHints: [
            'Check for divisibility by 15 first (both 3 and 5)',
            'Use the modulo operator (%) to check divisibility',
            'Build the result array by looping from 1 to n'
        ],
        topics: ['loops', 'conditionals'],
        estimatedTime: 10,
        points: 50
    },

    // Python Challenges
    {
        id: 'py-reverse-string',
        title: 'Reverse String',
        description: 'Reverse a string in-place',
        difficulty: 'beginner',
        language: 'python',
        instructions: `
            <h3>Problem</h3>
            <p>Write a function that reverses a list of characters in-place.</p>
            <p>Do this by modifying the input list, not by creating a new list.</p>
        `,
        constraints: [
            '1 ≤ s.length ≤ 10^5',
            's[i] is a printable ascii character'
        ],
        examples: [
            { input: '["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
            { input: '["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' }
        ],
        starterCode: `def reverseString(s):
    """
    Reverse the list of characters in-place.
    
    Args:
        s: List of characters
    
    Returns:
        None (modify s in-place)
    """
    # Your code here
    pass
    
    return s  # For testing purposes`,
        solutionCode: `def reverseString(s):
    left, right = 0, len(s) - 1
    while left < right:
        s[left], s[right] = s[right], s[left]
        left += 1
        right -= 1
    return s`,
        functionName: 'reverseString',
        functionSignature: 'def reverseString(s: List[str]) -> None',
        testCases: [
            { id: 'tc1', name: 'Hello', input: [["h","e","l","l","o"]], expectedOutput: ["o","l","l","e","h"] },
            { id: 'tc2', name: 'Hannah', input: [["H","a","n","n","a","h"]], expectedOutput: ["h","a","n","n","a","H"] },
            { id: 'tc3', name: 'Single char', input: [["a"]], expectedOutput: ["a"], isHidden: true },
            { id: 'tc4', name: 'Two chars', input: [["A","B"]], expectedOutput: ["B","A"], isHidden: true }
        ],
        preDefinedHints: [
            'Use two pointers: one at the start, one at the end',
            'Swap elements at the two pointers and move them towards each other',
            'In Python, you can swap with: a, b = b, a'
        ],
        topics: ['strings', 'two-pointers'],
        estimatedTime: 10,
        points: 50
    },
    {
        id: 'py-max-subarray',
        title: 'Maximum Subarray',
        description: 'Find the contiguous subarray with the largest sum',
        difficulty: 'intermediate',
        language: 'python',
        instructions: `
            <h3>Problem</h3>
            <p>Given an integer array <code>nums</code>, find the subarray with the largest sum, and return its sum.</p>
            <p>A subarray is a contiguous part of an array.</p>
        `,
        constraints: [
            '1 ≤ nums.length ≤ 10^5',
            '-10^4 ≤ nums[i] ≤ 10^4'
        ],
        examples: [
            { input: '[-2,1,-3,4,-1,2,1,-5,4]', output: '6', explanation: 'The subarray [4,-1,2,1] has the largest sum = 6' },
            { input: '[1]', output: '1' },
            { input: '[5,4,-1,7,8]', output: '23' }
        ],
        starterCode: `def maxSubArray(nums):
    """
    Find the maximum sum of any contiguous subarray.
    
    Args:
        nums: List of integers
    
    Returns:
        Maximum subarray sum
    """
    # Your code here
    pass`,
        solutionCode: `def maxSubArray(nums):
    max_sum = current_sum = nums[0]
    for num in nums[1:]:
        current_sum = max(num, current_sum + num)
        max_sum = max(max_sum, current_sum)
    return max_sum`,
        functionName: 'maxSubArray',
        functionSignature: 'def maxSubArray(nums: List[int]) -> int',
        testCases: [
            { id: 'tc1', name: 'Mixed array', input: [[-2,1,-3,4,-1,2,1,-5,4]], expectedOutput: 6 },
            { id: 'tc2', name: 'Single element', input: [[1]], expectedOutput: 1 },
            { id: 'tc3', name: 'All positive', input: [[5,4,-1,7,8]], expectedOutput: 23 },
            { id: 'tc4', name: 'All negative', input: [[-2,-1,-3]], expectedOutput: -1, isHidden: true },
            { id: 'tc5', name: 'Large sum', input: [[1,2,3,4,5]], expectedOutput: 15, isHidden: true }
        ],
        preDefinedHints: [
            'Think about Kadane\'s Algorithm: track the maximum sum ending at each position',
            'At each position, decide: should I start fresh or extend the previous subarray?',
            'current_sum = max(nums[i], current_sum + nums[i])'
        ],
        topics: ['dynamic-programming', 'arrays'],
        estimatedTime: 20,
        points: 150
    },
    // Adding more challenges to reach ~44 items for UI completeness

    // JS - Easy
    {
        id: 'js-factorial',
        title: 'Factorial',
        description: 'Calculate likelihood of non-negative integer',
        difficulty: 'beginner',
        language: 'javascript',
        instructions: '<h3>Factorial</h3><p>Write a function to value the factorial of n.</p>',
        starterCode: 'function factorial(n) { return 1; }',
        functionName: 'factorial',
        functionSignature: 'function factorial(n: number): number',
        testCases: [{ id: 'tc1', name: '5!', input: [5], expectedOutput: 120 }],
        topics: ['math'],
        points: 30
    },
    {
        id: 'js-fibonacci',
        title: 'Fibonacci Number',
        description: 'Calculate the nth Fibonacci number',
        difficulty: 'beginner',
        language: 'javascript',
        instructions: '<h3>Fibonacci</h3><p>F(0)=0, F(1)=1, F(n)=F(n-1)+F(n-2)</p>',
        starterCode: 'function fib(n) { return n; }',
        functionName: 'fib',
        functionSignature: 'function fib(n: number): number',
        testCases: [{ id: 'tc1', name: 'fib(10)', input: [10], expectedOutput: 55 }],
        topics: ['recursion', 'dynamic-programming'],
        points: 40
    },
    {
        id: 'js-anagram',
        title: 'Valid Anagram',
        description: 'Check if two strings are anagrams of each other',
        difficulty: 'beginner',
        language: 'javascript',
        instructions: '<h3>Problem</h3><p>Given two strings s and t, return true if t is an anagram of s.</p>',
        starterCode: 'function isAnagram(s, t) { return false; }',
        functionName: 'isAnagram',
        functionSignature: 'function isAnagram(s: string, t: string): boolean',
        testCases: [{ id: 'tc1', name: 'anagram', input: ['anagram', 'nagaram'], expectedOutput: true }],
        topics: ['strings', 'sorting'],
        points: 60
    },
    {
        id: 'js-contains-duplicate',
        title: 'Contains Duplicate',
        description: 'Check if array contains any duplicate',
        difficulty: 'beginner',
        language: 'javascript',
        instructions: '<h3>Problem</h3><p>Return true if any value appears at least twice.</p>',
        starterCode: 'function containsDuplicate(nums) { return false; }',
        functionName: 'containsDuplicate',
        functionSignature: 'function containsDuplicate(nums: number[]): boolean',
        testCases: [{ id: 'tc1', name: 'duplicates', input: [[1,2,3,1]], expectedOutput: true }],
        topics: ['arrays', 'hash-set'],
        points: 40
    },

    // Python - Easy/Medium
    {
        id: 'py-factorial',
        title: 'Factorial Calc',
        description: 'Calculate n!',
        difficulty: 'beginner',
        language: 'python',
        instructions: '<h3>Problem</h3><p>Return n factorial.</p>',
        starterCode: 'def factorial(n):\n    return 1',
        functionName: 'factorial',
        functionSignature: 'def factorial(n: int) -> int',
        testCases: [{ id: 'tc1', name: '5!', input: [5], expectedOutput: 120 }],
        topics: ['math'],
        points: 30
    },
    {
        id: 'py-valid-parentheses',
        title: 'Valid Parentheses',
        description: 'Determine if the input string has valid brackets',
        difficulty: 'intermediate',
        language: 'python',
        instructions: '<h3>Problem</h3><p>Check "()[]{}" validity.</p>',
        starterCode: 'def isValid(s):\n    return True',
        functionName: 'isValid',
        functionSignature: 'def isValid(s: str) -> bool',
        testCases: [{ id: 'tc1', name: 'simple', input: ['()'], expectedOutput: true }],
        topics: ['stack'],
        estimatedTime: 20,
        points: 100
    },
    {
        id: 'py-missing-number',
        title: 'Missing Number',
        description: 'Find the missing number in range [0, n]',
        difficulty: 'beginner',
        language: 'python',
        instructions: '<h3>Problem</h3><p>Given array nums containing n distinct numbers in range [0, n], return the missing one.</p>',
        starterCode: 'def missingNumber(nums):\n    return 0',
        functionName: 'missingNumber',
        functionSignature: 'def missingNumber(nums: List[int]) -> int',
        testCases: [{ id: 'tc1', name: 'Find 2', input: [[3,0,1]], expectedOutput: 2 }],
        topics: ['arrays', 'math'],
        points: 60
    }
];

// Generate placeholder challenges to reach ~44 items
// This ensures the UI feels populated for testing purposes
const placeholders: CodeChallenge[] = Array.from({ length: 32 }).map((_, idx) => {
    const isJs = idx % 2 === 0;
    const diff = idx % 3 === 0 ? 'advanced' : idx % 2 === 0 ? 'intermediate' : 'beginner';
    return {
        id: `practice-${idx + 100}`,
        title: `Practice Problem #${idx + 1}`,
        description: `Algorithmic challenge focusing on ${isJs ? 'JavaScript' : 'Python'} fundamentals.`,
        difficulty: diff,
        language: isJs ? 'javascript' : 'python',
        instructions: `<h3>Practice Problem #${idx + 1}</h3><p>This is a placeholder challenge for UI testing.</p>`,
        starterCode: isJs ? 'function solve() {\n  return true;\n}' : 'def solve():\n    return True',
        functionName: 'solve',
        functionSignature: isJs ? 'function solve(): boolean' : 'def solve() -> bool',
        testCases: [{ id: 'tc1', name: 'Test 1', input: [], expectedOutput: true }],
        topics: ['algorithms', 'practice'],
        estimatedTime: 15 + (idx % 3) * 10,
        points: 50 + (idx % 3) * 50
    };
});

// Combine real and placeholder challenges
export const sampleChallenges : CodeChallenge[] = [...realChallenges, ...placeholders];

/**
 * Get challenges by language
 */
export function getChallengesByLanguage(language: 'javascript' | 'python'): CodeChallenge[] {
    return sampleChallenges.filter(c => c.language === language);
}

/**
 * Get challenges by difficulty
 */
export function getChallengesByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): CodeChallenge[] {
    return sampleChallenges.filter(c => c.difficulty === difficulty);
}

/**
 * Get challenge by ID
 */
export function getChallengeById(id: string): CodeChallenge | undefined {
    return sampleChallenges.find(c => c.id === id);
}

/**
 * Get challenges for a specific topic
 */
export function getChallengesByTopic(topic: string): CodeChallenge[] {
    return sampleChallenges.filter(c => c.topics.includes(topic));
}
