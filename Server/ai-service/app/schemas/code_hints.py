"""
Schemas for Code Hints API
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Literal


class HintRequest(BaseModel):
    """Request for AI-powered code hint"""
    challengeId: str = Field(..., description="ID of the code challenge")
    userCode: str = Field(..., description="User's current code")
    language: Literal["javascript", "python"] = Field(..., description="Programming language")
    errorMessage: Optional[str] = Field(None, description="Error message if any")
    failedTestCases: Optional[List[str]] = Field(None, description="List of failed test case names")
    hintLevel: Literal[1, 2, 3] = Field(1, description="Hint detail level: 1=subtle, 2=moderate, 3=detailed")


class HintResponse(BaseModel):
    """AI-generated hint response"""
    hint: str = Field(..., description="The hint text")
    hintLevel: Literal[1, 2, 3] = Field(..., description="The hint level provided")
    suggestedApproach: Optional[str] = Field(None, description="Suggested approach for solving")
    relatedConcepts: Optional[List[str]] = Field(None, description="Related programming concepts")
    codeSnippet: Optional[str] = Field(None, description="Code snippet (only for level 3)")


class CodeAnalysisRequest(BaseModel):
    """Request for code analysis"""
    code: str = Field(..., description="Code to analyze")
    language: Literal["javascript", "python"] = Field(..., description="Programming language")


class CodeAnalysisResponse(BaseModel):
    """Code analysis result"""
    syntaxErrors: List[str] = Field(default_factory=list)
    potentialBugs: List[str] = Field(default_factory=list)
    styleIssues: List[str] = Field(default_factory=list)
    suggestions: List[str] = Field(default_factory=list)


class SolutionExplanationRequest(BaseModel):
    """Request for solution explanation"""
    challengeId: str = Field(..., description="Challenge ID")
    userCode: str = Field(..., description="User's submitted code")
    language: Literal["javascript", "python"] = Field(..., description="Programming language")


class SolutionExplanationResponse(BaseModel):
    """Solution explanation"""
    approach: str = Field(..., description="Approach description")
    timeComplexity: str = Field(..., description="Time complexity analysis")
    spaceComplexity: str = Field(..., description="Space complexity analysis")
    keyInsights: List[str] = Field(default_factory=list)
    alternativeApproaches: Optional[List[str]] = Field(None, description="Alternative solutions")
