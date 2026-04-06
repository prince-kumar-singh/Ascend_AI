/**
 * Unit tests for careerDomainMapping.js
 * Run with: node utils/careerDomainMapping.test.js
 */

import {
    resolveCareerDomain,
    CareerDomain,
    CareerResolutionError,
    isValidCareer,
    getDomainDisplayName,
    getAllDomains
} from './careerDomainMapping.js';

// Simple test framework
let passed = 0;
let failed = 0;

function test(name, fn) {
    try {
        fn();
        console.log(`✅ ${name}`);
        passed++;
    } catch (error) {
        console.log(`❌ ${name}`);
        console.log(`   Error: ${error.message}`);
        failed++;
    }
}

function assertEqual(actual, expected, message = '') {
    if (actual !== expected) {
        throw new Error(`Expected "${expected}" but got "${actual}". ${message}`);
    }
}

function assertThrows(fn, ErrorClass, message = '') {
    try {
        fn();
        throw new Error(`Expected ${ErrorClass.name} to be thrown. ${message}`);
    } catch (error) {
        if (!(error instanceof ErrorClass)) {
            throw new Error(`Expected ${ErrorClass.name} but got ${error.constructor.name}. ${message}`);
        }
    }
}

console.log('\n🧪 Running Career Domain Mapping Tests\n');
console.log('='.repeat(60));

// ============================================================================
// Data Science & AI Tests
// ============================================================================
console.log('\n📊 Data Science & AI Career Mapping:\n');

test('resolves "Data Science & AI" (upstream API format)', () => {
    const result = resolveCareerDomain("Data Science & AI");
    assertEqual(result, CareerDomain.DATA_SCIENCE_AI);
});

test('resolves "data science and ai" (lowercase with "and")', () => {
    const result = resolveCareerDomain("data science and ai");
    assertEqual(result, CareerDomain.DATA_SCIENCE_AI);
});

test('resolves "DATA SCIENCE & AI" (uppercase)', () => {
    const result = resolveCareerDomain("DATA SCIENCE & AI");
    assertEqual(result, CareerDomain.DATA_SCIENCE_AI);
});

test('resolves "  Data Science & AI  " (with whitespace)', () => {
    const result = resolveCareerDomain("  Data Science & AI  ");
    assertEqual(result, CareerDomain.DATA_SCIENCE_AI);
});

// ============================================================================
// Software Development Tests
// ============================================================================
console.log('\n💻 Software Development Career Mapping:\n');

test('resolves "Software Development"', () => {
    const result = resolveCareerDomain("Software Development");
    assertEqual(result, CareerDomain.SOFTWARE_DEVELOPMENT);
});

test('resolves "software development" (lowercase)', () => {
    const result = resolveCareerDomain("software development");
    assertEqual(result, CareerDomain.SOFTWARE_DEVELOPMENT);
});

test('resolves "SOFTWARE DEVELOPMENT" (uppercase)', () => {
    const result = resolveCareerDomain("SOFTWARE DEVELOPMENT");
    assertEqual(result, CareerDomain.SOFTWARE_DEVELOPMENT);
});

// ============================================================================
// Product Management / UX Tests
// ============================================================================
console.log('\n🎨 Product Management / UX Career Mapping:\n');

test('resolves "Project Management / UX" (upstream API format)', () => {
    const result = resolveCareerDomain("Project Management / UX");
    assertEqual(result, CareerDomain.PRODUCT_MANAGEMENT_UX);
});

test('resolves "Product Management / UX"', () => {
    const result = resolveCareerDomain("Product Management / UX");
    assertEqual(result, CareerDomain.PRODUCT_MANAGEMENT_UX);
});

test('resolves "product management /uX" (mixed case)', () => {
    const result = resolveCareerDomain("product management /uX");
    assertEqual(result, CareerDomain.PRODUCT_MANAGEMENT_UX);
});

test('resolves "PM/UX" (abbreviation)', () => {
    const result = resolveCareerDomain("PM/UX");
    assertEqual(result, CareerDomain.PRODUCT_MANAGEMENT_UX);
});

// ============================================================================
// Error Cases - NO SILENT FALLBACK
// ============================================================================
console.log('\n❌ Error Cases (must throw, NO fallback):\n');

test('throws CareerResolutionError for null', () => {
    assertThrows(
        () => resolveCareerDomain(null),
        CareerResolutionError
    );
});

test('throws CareerResolutionError for undefined', () => {
    assertThrows(
        () => resolveCareerDomain(undefined),
        CareerResolutionError
    );
});

test('throws CareerResolutionError for empty string', () => {
    assertThrows(
        () => resolveCareerDomain(""),
        CareerResolutionError
    );
});

test('throws CareerResolutionError for unknown career "Astronaut"', () => {
    assertThrows(
        () => resolveCareerDomain("Astronaut"),
        CareerResolutionError
    );
});

test('throws CareerResolutionError for "Web Development" (not valid)', () => {
    assertThrows(
        () => resolveCareerDomain("Web Development"),
        CareerResolutionError
    );
});

// ============================================================================
// Utility Function Tests
// ============================================================================
console.log('\n🔧 Utility Functions:\n');

test('isValidCareer returns true for valid career', () => {
    assertEqual(isValidCareer("Data Science & AI"), true);
});

test('isValidCareer returns false for invalid career', () => {
    assertEqual(isValidCareer("Astronaut"), false);
});

test('isValidCareer returns false for null', () => {
    assertEqual(isValidCareer(null), false);
});

test('getAllDomains returns all 3 domains', () => {
    const domains = getAllDomains();
    assertEqual(domains.length, 3);
    assertEqual(domains.includes(CareerDomain.SOFTWARE_DEVELOPMENT), true);
    assertEqual(domains.includes(CareerDomain.DATA_SCIENCE_AI), true);
    assertEqual(domains.includes(CareerDomain.PRODUCT_MANAGEMENT_UX), true);
});

test('getDomainDisplayName returns correct name for data_science_ai', () => {
    const name = getDomainDisplayName(CareerDomain.DATA_SCIENCE_AI);
    assertEqual(name, "Data Science & AI");
});

// ============================================================================
// Summary
// ============================================================================
console.log('\n' + '='.repeat(60));
console.log(`\n📋 Test Summary: ${passed} passed, ${failed} failed\n`);

if (failed > 0) {
    console.log('❌ Some tests failed!\n');
    process.exit(1);
} else {
    console.log('✅ All tests passed!\n');
    process.exit(0);
}
