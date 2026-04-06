"""
Code Hints API Routes
Endpoints for AI-powered coding assistance
"""
from fastapi import APIRouter, HTTPException
from app.schemas.code_hints import (
    HintRequest, HintResponse,
    CodeAnalysisRequest, CodeAnalysisResponse,
    SolutionExplanationRequest, SolutionExplanationResponse
)
from app.services.code_hints_generator import code_hints_generator
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/code", tags=["Code Hints"])


@router.post("/hint", response_model=HintResponse)
async def get_code_hint(request: HintRequest):
    """
    Get an AI-powered hint for a coding challenge.
    
    Hint levels:
    - 1: Subtle nudge (guiding question)
    - 2: Moderate guidance (approach suggestion)
    - 3: Detailed help (with code snippet)
    """
    try:
        hint = await code_hints_generator.generate_hint(request)
        return hint
    except Exception as e:
        logger.error(f"Hint generation failed: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate hint: {str(e)}"
        )


@router.post("/analyze", response_model=CodeAnalysisResponse)
async def analyze_code(request: CodeAnalysisRequest):
    """
    Analyze code for syntax errors, bugs, and style issues.
    """
    try:
        analysis = await code_hints_generator.analyze_code(request)
        return analysis
    except Exception as e:
        logger.error(f"Code analysis failed: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to analyze code: {str(e)}"
        )


@router.post("/explain", response_model=SolutionExplanationResponse)
async def explain_solution(request: SolutionExplanationRequest):
    """
    Get an explanation of a solution including complexity analysis.
    """
    try:
        explanation = await code_hints_generator.explain_solution(request)
        return explanation
    except Exception as e:
        logger.error(f"Solution explanation failed: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to explain solution: {str(e)}"
        )
