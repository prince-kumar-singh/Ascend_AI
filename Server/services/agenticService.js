import { HfInference } from '@huggingface/inference';
import { getTemplateByRole } from '../data/roadmapTemplates.js';
import dotenv from "dotenv";
dotenv.config();

// Initialize the API
const hf = new HfInference(process.env.HUGGING_FACE_KEY);
// Alternative: Meta Llama 3 (Very stable on free tier)
const MODEL_NAME = 'meta-llama/Meta-Llama-3-8B-Instruct';

/**
 * 🕵️‍♂️ AGENT 1: The Profiler (Psychologist)
 * Input: Personality scores
 * Output: The perfect career niche (constrained to available templates)
 */
export const runProfilerAgent = async (bigFive, riasec) => {
  console.log("🕵️‍♂️ Profiler Agent: Analyzing personality...");

  const prompt = `[INST] You are an expert Career Psychologist.
  Analysis Data:
  - Big Five Traits: ${JSON.stringify(bigFive)}
  - RIASEC Interests: ${JSON.stringify(riasec)}
  
  Task: Based on their personality, identify which ONE of these three careers fits them BEST:
  1. Software Developer - for those who enjoy coding, problem-solving, building applications
  2. Data Scientist - for those who enjoy analytics, statistics, machine learning, research
  3. Project Manager - for those who enjoy leadership, organization, team coordination
  
  You MUST choose one of these three roles. Explain WHY using their personality traits.
  
  Return ONLY valid JSON in this format:
  {
    "role": "Software Developer" OR "Data Scientist" OR "Project Manager",
    "rationale": "Explanation referencing specific traits..."
  }
  [/INST]`;

  try {
    const response = await hf.chatCompletion({
      model: MODEL_NAME,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 500,
      temperature: 0.1
    });
    
    // Extract JSON from response
    const jsonMatch = response.choices[0].message.content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      // Validate role is one of the allowed options
      const allowedRoles = ["Software Developer", "Data Scientist", "Project Manager"];
      if (!allowedRoles.includes(parsed.role)) {
        // Map to closest match or default
        if (parsed.role.toLowerCase().includes('data') || parsed.role.toLowerCase().includes('analyst')) {
          parsed.role = "Data Scientist";
        } else if (parsed.role.toLowerCase().includes('manager') || parsed.role.toLowerCase().includes('lead')) {
          parsed.role = "Project Manager";
        } else {
          parsed.role = "Software Developer";
        }
      }
      return parsed;
    }
    return { role: "Software Developer", rationale: "Default fallback - unable to parse AI response" };
  } catch (e) {
    console.error("❌ Profiler Error:", e.message);
    // Fallback: Use RIASEC scores to determine role
    const riasecKeys = Object.keys(riasec);
    const topInterest = riasecKeys.reduce((a, b) => riasec[a] > riasec[b] ? a : b, riasecKeys[0]);
    
    let fallbackRole = "Software Developer";
    let fallbackRationale = "Based on your interest profile.";
    
    if (topInterest === 'I' || topInterest === 'Investigative') {
      fallbackRole = "Data Scientist";
      fallbackRationale = "Your investigative nature suggests you'd enjoy research-oriented work.";
    } else if (topInterest === 'E' || topInterest === 'Enterprising' || topInterest === 'S' || topInterest === 'Social') {
      fallbackRole = "Project Manager";
      fallbackRationale = "Your social and leadership traits align well with project management.";
    } else {
      fallbackRationale = "Your analytical and realistic traits match software development.";
    }
    
    return { role: fallbackRole, rationale: fallbackRationale };
  }
};

/**
 * 🏗️ AGENT 2: The Architect (Curriculum Designer)
 * Now uses pre-built templates for consistency + AI enhancement
 */
export const runArchitectAgent = async (role, timeframe) => {
  console.log(`🏗️ Architect Agent: Building roadmap for ${role}...`);

  // Get the matching template
  const template = getTemplateByRole(role);
  console.log(`📚 Using template: ${template.matchedRole}`);
  
  // Deep clone the curriculum to avoid mutation issues
  const curriculum = JSON.parse(JSON.stringify(template.curriculum));
  
  console.log(`📚 Curriculum has ${curriculum.length} phases`);
  console.log(`📚 Phase 1 has ${curriculum[0]?.learningSteps?.length} steps`);
  console.log(`📚 Step 1 has ${curriculum[0]?.learningSteps?.[0]?.resources?.length} resources`);

  // Return the structured template directly
  // This ensures consistent, high-quality 6-month roadmaps
  return curriculum;
};
