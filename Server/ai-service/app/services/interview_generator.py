"""
Two-Round Interview Generator using Groq LLM (llama-3.3-70b-versatile)
- Round 1: Technical (12 questions generated from Phase 2 roadmap context)
- Round 2: HR / Behavioral (8 questions personalized via Big Five personality)
- Per-round scoring + combined final feedback
"""
import json
import random
from typing import List, Dict, Any, Optional
from langchain_groq import ChatGroq
from app.core.config import settings


class InterviewGenerator:
    """Generates personalized two-round interview questions using Groq LLM"""

    def __init__(self):
        self.llm = ChatGroq(
            model=settings.GROQ_MODEL_ID or "llama-3.3-70b-versatile",
            groq_api_key=settings.GROQ_API_KEY,
            temperature=0.8,
        )

    # ────────────────────────────────────────────────────────────────────────
    # TECHNICAL ROUND — 12 questions from roadmap context
    # ────────────────────────────────────────────────────────────────────────
    async def generate_technical_questions(
        self,
        recommended_career: str,
        roadmap_context: Optional[Dict[str, Any]] = None,
        riasec: Dict[str, Any] = None,
    ) -> List[str]:
        """Generate 12 technical interview questions using Phase 2 roadmap context"""

        # Build roadmap context string
        ctx_str = ""
        if roadmap_context:
            career_domain = roadmap_context.get("career_domain", recommended_career)
            skill_level = roadmap_context.get("skill_level", "beginner")
            days = roadmap_context.get("days", [])
            # Collect key topics from roadmap days
            all_topics: List[str] = []
            day_titles: List[str] = []
            for day in days[:10]:
                if day.get("title"):
                    day_titles.append(day["title"])
                for topic in day.get("key_topics", []):
                    if topic not in all_topics:
                        all_topics.append(topic)

            ctx_str = f"""
The candidate has completed a Phase 2 learning roadmap with this structure:
- Career Domain: {career_domain}
- Skill Level: {skill_level}
- Topics Covered: {', '.join(all_topics[:25])}
- Day Themes: {', '.join(day_titles)}

Generate questions SPECIFICALLY testing the above topics — not generic questions.
"""
        else:
            ctx_str = f"Generate technical questions relevant to {recommended_career}."

        prompt = f"""You are a senior technical interviewer conducting Round 1 (Technical Round) of an interview.

Target Role: **{recommended_career}**
{ctx_str}

Generate EXACTLY 12 technical interview questions. Requirements:
1. Questions 1-3: Foundational concepts from the roadmap (easy warm-up)
2. Questions 4-7: Core technical concepts (intermediate depth)
3. Questions 8-10: Advanced topics / design thinking / problem-solving
4. Questions 11-12: Real-world application / trade-offs / best practices

Rules:
- Each question must be specific to the roadmap topics, NOT generic
- Questions should be voice-interview friendly (answerable in 1-3 minutes)
- Include "why", "how", and "design" questions — not just definitions
- Do NOT include coding challenges (this is a voice interview)

RIASEC context: {json.dumps(riasec or {}, indent=2)}

Return ONLY a JSON array of exactly 12 question strings. Example:
["Question 1?", "Question 2?", ...]"""

        try:
            response = await self.llm.ainvoke(prompt)
            content = response.content.strip()
            if content.startswith("```"):
                content = content.split("\n", 1)[1]
                content = content.rsplit("```", 1)[0]
            questions = json.loads(content.strip())
            if isinstance(questions, list) and len(questions) >= 10:
                return questions[:12]
        except Exception as e:
            print(f"Error generating technical questions: {e}")

        # Fallback
        return [
            f"Can you explain the fundamental concepts behind {recommended_career}?",
            f"What are the key technologies and tools used in {recommended_career}?",
            f"How do you approach debugging a complex issue in your work?",
            f"Explain how you would design a scalable solution for {recommended_career}.",
            f"What is your experience with version control and code collaboration?",
            f"How do you ensure code quality and maintainability?",
            f"Explain the difference between synchronous and asynchronous operations.",
            f"How would you handle performance optimization in a {recommended_career} project?",
            f"What design patterns are most relevant to {recommended_career}?",
            f"How do you stay current with technological changes in {recommended_career}?",
            f"Describe a complex technical problem you solved and your approach.",
            f"How would you architect a system to handle high traffic for a {recommended_career} application?",
        ]

    # ────────────────────────────────────────────────────────────────────────
    # HR ROUND — 8 behavioral questions
    # ────────────────────────────────────────────────────────────────────────
    async def generate_hr_questions(
        self,
        recommended_career: str,
        big_five: Dict[str, Any] = None,
        riasec: Dict[str, Any] = None,
    ) -> List[str]:
        """Generate 8 HR/behavioral interview questions personalized via Big Five"""

        prompt = f"""You are a senior HR interviewer conducting Round 2 (HR Round) of an interview.

Target Role: **{recommended_career}**

Candidate's Big Five Personality Profile:
{json.dumps(big_five or {}, indent=2)}

RIASEC Profile:
{json.dumps(riasec or {}, indent=2)}

Generate EXACTLY 8 behavioral/HR interview questions. Requirements:
1. Questions 1-2: Situational questions (STAR method scenarios)
2. Questions 3-4: Teamwork and collaboration style
3. Questions 5-6: Growth mindset, learning from failure, adaptability
4. Questions 7-8: Career motivation, values, long-term goals

Rules:
- Personalize questions based on personality scores (e.g., if high Openness → ask about creativity/innovation; high Conscientiousness → ask about organization/planning)
- Questions must encourage storytelling (e.g., "Tell me about a time...")
- Do NOT overlap with technical content from Round 1
- Keep questions conversational and voice-interview friendly

Return ONLY a JSON array of exactly 8 question strings. Example:
["Question 1?", "Question 2?", ...]"""

        try:
            response = await self.llm.ainvoke(prompt)
            content = response.content.strip()
            if content.startswith("```"):
                content = content.split("\n", 1)[1]
                content = content.rsplit("```", 1)[0]
            questions = json.loads(content.strip())
            if isinstance(questions, list) and len(questions) >= 6:
                return questions[:8]
        except Exception as e:
            print(f"Error generating HR questions: {e}")

        # Fallback
        return [
            "Tell me about a time you faced a significant challenge at work and how you overcame it.",
            "Describe a situation where you had to collaborate with a difficult team member. How did you handle it?",
            "How do you prioritize tasks when you have multiple competing deadlines?",
            "Tell me about a time you received critical feedback. How did you respond?",
            "Describe a moment when you had to quickly adapt to a major change.",
            "What motivates you to pursue a career in this field?",
            "Where do you see yourself professionally in 3-5 years?",
            "Tell me about your proudest professional achievement and what it taught you.",
        ]

    # ────────────────────────────────────────────────────────────────────────
    # Analyze Response (unchanged, used in both rounds)
    # ────────────────────────────────────────────────────────────────────────
    async def analyze_response(
        self, question: str, answer: str, career: str, round_type: str = "technical"
    ) -> Dict[str, Any]:
        """Analyze user's interview response with completeness checking"""

        round_context = (
            "This is a technical round. Evaluate technical accuracy and depth."
            if round_type == "technical"
            else "This is an HR round. Evaluate communication, emotional intelligence, and relevant examples."
        )

        prompt = f"""You are a supportive interview evaluator for a {career} position.
{round_context}

The question asked was: "{question}"
The candidate answered: "{answer}"

Your task:
1. Identify the main components the question is asking for.
2. Check if the candidate addressed the CORE aspects of the question.
3. If a MAJOR component is completely missing, set "is_complete": false.
4. If the answer is brief but covers the main point, consider it complete.
5. If incomplete, write a friendly follow-up question asking about the missing part.

Return JSON:
{{
    "is_complete": true or false,
    "parts_addressed": ["list of parts covered"],
    "parts_missing": ["list of MAJOR parts NOT covered"],
    "feedback": "Brief feedback on what was good",
    "follow_up": "Direct question for the missing part (or null if complete)",
    "score": 0.0-1.0
}}

Return ONLY valid JSON."""

        try:
            response = await self.llm.ainvoke(prompt)
            content = response.content.strip()
            if content.startswith("```"):
                content = content.split("\n", 1)[1]
                content = content.rsplit("```", 1)[0]
            result = json.loads(content.strip())
            result.setdefault("is_complete", True)
            result.setdefault("parts_addressed", [])
            result.setdefault("parts_missing", [])
            result.setdefault("feedback", "Thank you for your response.")
            result.setdefault("follow_up", None)
            result.setdefault("score", 0.5)
            return result
        except Exception as e:
            print(f"Error analyzing response: {e}")
            return {
                "is_complete": True,
                "parts_addressed": [],
                "parts_missing": [],
                "feedback": "Thank you for your response. Let's continue.",
                "score": 0.5,
                "follow_up": None,
            }

    # ────────────────────────────────────────────────────────────────────────
    # PER-ROUND FEEDBACK
    # ────────────────────────────────────────────────────────────────────────
    async def generate_round_feedback(
        self,
        round_type: str,  # "technical" or "hr"
        career: str,
        transcript: List[Dict[str, str]],
    ) -> Dict[str, Any]:
        """Generate comprehensive feedback for a single round (technical or HR)"""

        qa_text = ""
        for entry in transcript:
            speaker = "Interviewer" if entry.get("speaker") == "ai" else "Candidate"
            qa_text += f"{speaker}: {entry.get('text', '')}\n"

        round_label = "Technical" if round_type == "technical" else "HR / Behavioral"
        eval_criteria = (
            "Evaluate: technical accuracy, depth of knowledge, problem-solving approach, use of relevant concepts."
            if round_type == "technical"
            else "Evaluate: communication clarity, emotional intelligence, use of STAR examples, cultural fit, growth mindset."
        )

        prompt = f"""You are a senior interviewer providing final feedback for the {round_label} Round of an interview.

Candidate interviewed for: **{career}**
{eval_criteria}

Full {round_label} Round Transcript:
{qa_text}

Provide comprehensive round feedback in this exact JSON format:
{{
    "round_score": 0.0 to 10.0,
    "round_rating": "Excellent" / "Very Good" / "Good" / "Average" / "Needs Improvement",
    "strengths": ["3-4 key strengths specific to this round"],
    "weaknesses": ["2-3 specific areas needing improvement in this round"],
    "question_scores": [
        {{
            "question": "the question text",
            "score": 0.0 to 10.0,
            "brief_comment": "1-sentence comment"
        }}
    ],
    "summary": "3-4 sentence summary of performance in this specific round",
    "tips": ["2-3 actionable tips specifically for this round type"]
}}

Return ONLY valid JSON. Be constructive, encouraging, and specific."""

        try:
            response = await self.llm.ainvoke(prompt)
            content = response.content.strip()
            if content.startswith("```"):
                content = content.split("\n", 1)[1]
                content = content.rsplit("```", 1)[0]
            result = json.loads(content.strip())
            result.setdefault("round_score", 5.0)
            result.setdefault("round_rating", "Good")
            result.setdefault("strengths", [])
            result.setdefault("weaknesses", [])
            result.setdefault("question_scores", [])
            result.setdefault("summary", f"Completed the {round_label} round.")
            result.setdefault("tips", [])
            return result
        except Exception as e:
            print(f"Error generating round feedback: {e}")
            return {
                "round_score": 5.0,
                "round_rating": "Good",
                "strengths": [f"Completed the {round_label} round"],
                "weaknesses": ["Provide more detailed responses with specific examples"],
                "question_scores": [],
                "summary": f"Thank you for completing the {round_label} round.",
                "tips": ["Practice with specific examples", "Structure your answers clearly (STAR method)"],
            }

    # ────────────────────────────────────────────────────────────────────────
    # COMBINED FINAL FEEDBACK
    # ────────────────────────────────────────────────────────────────────────
    async def generate_combined_feedback(
        self,
        career: str,
        tech_feedback: Dict[str, Any],
        hr_feedback: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Combine Technical + HR round feedbacks into a final comprehensive report"""

        tech_score = tech_feedback.get("round_score", 5.0)
        hr_score = hr_feedback.get("round_score", 5.0)
        # Technical weighted 60%, HR weighted 40%
        overall = round(tech_score * 0.6 + hr_score * 0.4, 2)

        rating_map = [
            (9.0, "Exceptional"),
            (7.5, "Strong Hire"),
            (6.0, "Good"),
            (4.5, "Average"),
            (0.0, "Needs Improvement"),
        ]
        overall_rating = next(r for threshold, r in rating_map if overall >= threshold)

        prompt = f"""You are a hiring manager writing a final interview report for a {career} candidate.

The candidate completed two rounds:

TECHNICAL ROUND (Score: {tech_score}/10):
Summary: {tech_feedback.get('summary', '')}
Strengths: {', '.join(tech_feedback.get('strengths', []))}
Weaknesses: {', '.join(tech_feedback.get('weaknesses', []))}

HR ROUND (Score: {hr_score}/10):
Summary: {hr_feedback.get('summary', '')}
Strengths: {', '.join(hr_feedback.get('strengths', []))}
Weaknesses: {', '.join(hr_feedback.get('weaknesses', []))}

Overall Calculated Score: {overall}/10 ({overall_rating})

Write a comprehensive final report in this exact JSON format:
{{
    "technical_score": {tech_score},
    "hr_score": {hr_score},
    "overall_score": {overall},
    "overall_rating": "{overall_rating}",
    "hire_recommendation": "Strong Hire" / "Hire" / "Borderline" / "No Hire",
    "combined_strengths": ["4-5 strengths combining both rounds"],
    "combined_improvements": ["3-4 improvement areas combining both rounds"],
    "technical_summary": "{tech_feedback.get('summary', '')}",
    "hr_summary": "{hr_feedback.get('summary', '')}",
    "overall_summary": "4-5 sentence final assessment covering both technical ability and cultural fit",
    "career_fit_assessment": "2-3 sentences on overall readiness for this career",
    "learning_roadmap": ["3-4 specific next steps to improve for future interviews"],
    "interview_tips": ["3-4 actionable tips for future interviews"]
}}

Return ONLY valid JSON."""

        try:
            response = await self.llm.ainvoke(prompt)
            content = response.content.strip()
            if content.startswith("```"):
                content = content.split("\n", 1)[1]
                content = content.rsplit("```", 1)[0]
            result = json.loads(content.strip())
            # Ensure numeric scores are correct
            result["technical_score"] = tech_score
            result["hr_score"] = hr_score
            result["overall_score"] = overall
            result.setdefault("overall_rating", overall_rating)
            result.setdefault("hire_recommendation", "Borderline")
            result.setdefault("combined_strengths", [])
            result.setdefault("combined_improvements", [])
            result.setdefault("technical_summary", tech_feedback.get("summary", ""))
            result.setdefault("hr_summary", hr_feedback.get("summary", ""))
            result.setdefault("overall_summary", "")
            result.setdefault("career_fit_assessment", "")
            result.setdefault("learning_roadmap", [])
            result.setdefault("interview_tips", [])
            return result
        except Exception as e:
            print(f"Error generating combined feedback: {e}")
            return {
                "technical_score": tech_score,
                "hr_score": hr_score,
                "overall_score": overall,
                "overall_rating": overall_rating,
                "hire_recommendation": "Borderline",
                "combined_strengths": tech_feedback.get("strengths", []) + hr_feedback.get("strengths", []),
                "combined_improvements": tech_feedback.get("weaknesses", []) + hr_feedback.get("weaknesses", []),
                "technical_summary": tech_feedback.get("summary", ""),
                "hr_summary": hr_feedback.get("summary", ""),
                "overall_summary": f"The candidate completed both the Technical and HR rounds for the {career} role.",
                "career_fit_assessment": f"Further practice will help better prepare for {career}.",
                "learning_roadmap": ["Review roadmap topics", "Practice behavioral examples", "Work on communication"],
                "interview_tips": ["Use STAR method", "Provide specific examples", "Research the role thoroughly"],
            }

    # ────────────────────────────────────────────────────────────────────────
    # LEGACY: kept for backward compatibility with old VoiceInterview.tsx
    # ────────────────────────────────────────────────────────────────────────
    async def generate_questions(
        self,
        recommended_career: str,
        riasec: Dict[str, Any] = None,
        big_five: Dict[str, Any] = None,
        reading_answers: Dict[str, Any] = None,
    ) -> List[str]:
        """Legacy: Generate 6 general questions (used by old VoiceInterview)"""
        return await self.generate_technical_questions(
            recommended_career=recommended_career,
            roadmap_context=None,
            riasec=riasec,
        )

    async def generate_final_feedback(
        self, career: str, transcript: List[Dict[str, str]]
    ) -> Dict[str, Any]:
        """Legacy: single-round final feedback (used by old VoiceInterview)"""
        result = await self.generate_round_feedback("technical", career, transcript)
        return {
            "overall_score": result.get("round_score", 5.0),
            "overall_rating": result.get("round_rating", "Good"),
            "strengths": result.get("strengths", []),
            "areas_to_improve": result.get("weaknesses", []),
            "question_scores": result.get("question_scores", []),
            "summary": result.get("summary", ""),
            "career_fit_assessment": "",
            "tips": result.get("tips", []),
        }


interview_generator = InterviewGenerator()
