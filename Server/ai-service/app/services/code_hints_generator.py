"""
Code Hints Generator Service
Uses AI to generate helpful hints for coding challenges
"""
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from app.core.config import settings
from app.schemas.code_hints import (
    HintRequest, HintResponse,
    CodeAnalysisRequest, CodeAnalysisResponse,
    SolutionExplanationRequest, SolutionExplanationResponse
)
import logging
import json

logger = logging.getLogger(__name__)


# Hint prompts for different levels
HINT_PROMPTS = {
    1: """You are a coding mentor giving a SUBTLE hint to a student stuck on a problem.

CHALLENGE: {challenge_id}
LANGUAGE: {language}
USER'S CODE:
```{language}
{user_code}
```

{error_context}

Give a SUBTLE hint that:
- Does NOT reveal the solution
- Points them in the right direction
- Asks a guiding question
- Is 1-2 sentences maximum

Respond with ONLY the hint text, nothing else.""",

    2: """You are a coding mentor giving MODERATE guidance to a student.

CHALLENGE: {challenge_id}
LANGUAGE: {language}
USER'S CODE:
```{language}
{user_code}
```

{error_context}

Provide:
1. A hint that explains the concept they might be missing
2. A suggested approach (without code)
3. 1-2 related programming concepts to review

Format your response as JSON:
{{
    "hint": "Your hint here",
    "suggestedApproach": "Approach description",
    "relatedConcepts": ["concept1", "concept2"]
}}""",

    3: """You are a coding mentor providing DETAILED help to a struggling student.

CHALLENGE: {challenge_id}
LANGUAGE: {language}
USER'S CODE:
```{language}
{user_code}
```

{error_context}

Provide comprehensive help:
1. Explain what's wrong with their current approach
2. Describe the correct approach step by step
3. Provide a code snippet showing part of the solution
4. List related concepts they should understand

Format your response as JSON:
{{
    "hint": "Detailed explanation of the issue",
    "suggestedApproach": "Step-by-step approach",
    "relatedConcepts": ["concept1", "concept2", "concept3"],
    "codeSnippet": "// Partial code example\\nfunction example() {{ ... }}"
}}"""
}

CODE_ANALYSIS_PROMPT = """Analyze this code for issues:

LANGUAGE: {language}
CODE:
```{language}
{code}
```

Identify:
1. Syntax errors (if any)
2. Potential bugs or logic errors
3. Style/formatting issues
4. Improvement suggestions

Format as JSON:
{{
    "syntaxErrors": ["error1", "error2"],
    "potentialBugs": ["bug1", "bug2"],
    "styleIssues": ["issue1"],
    "suggestions": ["suggestion1", "suggestion2"]
}}

If no issues found in a category, use empty array."""

SOLUTION_EXPLANATION_PROMPT = """Explain this solution:

CHALLENGE: {challenge_id}
LANGUAGE: {language}
CODE:
```{language}
{user_code}
```

Provide:
1. Approach description
2. Time complexity (Big O)
3. Space complexity (Big O)
4. Key insights about the solution
5. Alternative approaches (if any)

Format as JSON:
{{
    "approach": "Description of the approach used",
    "timeComplexity": "O(n)",
    "spaceComplexity": "O(1)",
    "keyInsights": ["insight1", "insight2"],
    "alternativeApproaches": ["approach1", "approach2"]
}}"""


class CodeHintsGenerator:
    """AI-powered code hints generator"""
    
    def __init__(self):
        logger.info("🧠 Initializing CodeHintsGenerator...")
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash",
            api_key=settings.GEMINI_API_KEY,
            temperature=0.7
        )
        logger.info("✅ CodeHintsGenerator initialized")
    
    def _build_error_context(self, request: HintRequest) -> str:
        """Build error context string for prompts"""
        context_parts = []
        
        if request.errorMessage:
            context_parts.append(f"ERROR MESSAGE: {request.errorMessage}")
        
        if request.failedTestCases:
            context_parts.append(f"FAILED TESTS: {', '.join(request.failedTestCases)}")
        
        return "\n".join(context_parts) if context_parts else "No specific errors reported."
    
    def _parse_json_response(self, response: str) -> dict:
        """Parse JSON from LLM response, handling markdown code blocks"""
        # Remove markdown code blocks if present
        text = response.strip()
        if text.startswith("```json"):
            text = text[7:]
        elif text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
        
        return json.loads(text.strip())
    
    async def generate_hint(self, request: HintRequest) -> HintResponse:
        """Generate an AI-powered hint based on the request"""
        try:
            prompt_template = HINT_PROMPTS[request.hintLevel]
            error_context = self._build_error_context(request)
            
            prompt = prompt_template.format(
                challenge_id=request.challengeId,
                language=request.language,
                user_code=request.userCode,
                error_context=error_context
            )
            
            response = await self.llm.ainvoke(prompt)
            content = response.content
            
            if request.hintLevel == 1:
                # Level 1: Simple text response
                return HintResponse(
                    hint=content.strip(),
                    hintLevel=1
                )
            else:
                # Levels 2-3: JSON response
                data = self._parse_json_response(content)
                return HintResponse(
                    hint=data.get("hint", "Think about the problem differently."),
                    hintLevel=request.hintLevel,
                    suggestedApproach=data.get("suggestedApproach"),
                    relatedConcepts=data.get("relatedConcepts"),
                    codeSnippet=data.get("codeSnippet") if request.hintLevel == 3 else None
                )
                
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse hint response: {e}")
            return HintResponse(
                hint="Try breaking down the problem into smaller steps.",
                hintLevel=request.hintLevel
            )
        except Exception as e:
            logger.error(f"Hint generation failed: {e}")
            raise
    
    async def analyze_code(self, request: CodeAnalysisRequest) -> CodeAnalysisResponse:
        """Analyze code for issues"""
        try:
            prompt = CODE_ANALYSIS_PROMPT.format(
                language=request.language,
                code=request.code
            )
            
            response = await self.llm.ainvoke(prompt)
            data = self._parse_json_response(response.content)
            
            return CodeAnalysisResponse(
                syntaxErrors=data.get("syntaxErrors", []),
                potentialBugs=data.get("potentialBugs", []),
                styleIssues=data.get("styleIssues", []),
                suggestions=data.get("suggestions", [])
            )
        except Exception as e:
            logger.error(f"Code analysis failed: {e}")
            raise
    
    async def explain_solution(self, request: SolutionExplanationRequest) -> SolutionExplanationResponse:
        """Explain a solution"""
        try:
            prompt = SOLUTION_EXPLANATION_PROMPT.format(
                challenge_id=request.challengeId,
                language=request.language,
                user_code=request.userCode
            )
            
            response = await self.llm.ainvoke(prompt)
            data = self._parse_json_response(response.content)
            
            return SolutionExplanationResponse(
                approach=data.get("approach", "Solution approach not available"),
                timeComplexity=data.get("timeComplexity", "Unknown"),
                spaceComplexity=data.get("spaceComplexity", "Unknown"),
                keyInsights=data.get("keyInsights", []),
                alternativeApproaches=data.get("alternativeApproaches")
            )
        except Exception as e:
            logger.error(f"Solution explanation failed: {e}")
            raise


# Singleton instance
code_hints_generator = CodeHintsGenerator()
