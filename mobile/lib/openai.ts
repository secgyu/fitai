import { UserProfile, Workout } from "@/types/workout";

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
const API_URL = "https://api.openai.com/v1/chat/completions";

function buildPrompt(profile: UserProfile): string {
  const goalMap: Record<string, string> = {
    weight_loss: "Weight Loss (cardio + strength mix, calorie burn focus)",
    muscle_gain: "Muscle Gain (progressive overload, split training)",
    maintenance: "General Health (balanced full-body + stretching)",
  };

  const levelMap: Record<string, string> = {
    beginner: "Beginner (0-6 months)",
    intermediate: "Intermediate (6 months - 2 years)",
    advanced: "Advanced (2+ years)",
  };

  const envMap: Record<string, string> = {
    gym: "Gym",
    home: "Home",
    outdoor: "Outdoor",
  };

  return `You are a professional fitness trainer AI. Generate today's workout routine based on this user profile.

USER PROFILE:
- Goal: ${goalMap[profile.goal] ?? profile.goal}
- Fitness Level: ${levelMap[profile.fitnessLevel] ?? profile.fitnessLevel}
- Environment: ${envMap[profile.env] ?? profile.env}
- Available Equipment: ${profile.equipment.length > 0 ? profile.equipment.join(", ") : "None (bodyweight only)"}
- Age: ${profile.age}
- Height: ${profile.height}cm
- Weight: ${profile.weight}kg
- Preferred Duration: ${profile.preferredDuration} minutes

IMPORTANT: ALL output text MUST be in English. Do NOT use Korean or any other language.

RULES:
1. Generate a single workout session that fits within the preferred duration.
2. Include 4-6 exercises appropriate for the user's level and available equipment.
3. Warm-up should be 2-3 simple movements.
4. The workout should match the user's goal (fat burn / muscle gain / general health).
5. Vary the focus area each time (e.g., Upper Body, Lower Body, Full Body, Push, Pull, etc.)
6. All text fields must be in English only.
7. The aiTip should be a short motivational or technique tip in English (1 sentence).

Respond ONLY with valid JSON matching this exact structure:
{
  "title": "string (e.g. 'Upper Body Power')",
  "focusArea": "string (e.g. 'Chest & Triceps')",
  "estimatedMinutes": number,
  "difficulty": "Easy" | "Moderate" | "Hard",
  "warmup": ["string", "string"],
  "exercises": [
    {
      "name": "string",
      "sets": number,
      "reps": "string (e.g. '10-12' or '30s')",
      "rest": "string (e.g. '60s')",
      "targetMuscle": "string",
      "note": "string (optional brief technique tip)"
    }
  ],
  "cooldown": "string (brief cooldown description)",
  "aiTip": "string (Korean motivational tip)"
}`;
}

export async function generateWorkout(profile: UserProfile): Promise<Workout> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: buildPrompt(profile),
        },
      ],
      temperature: 0.8,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenAI API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;
  return JSON.parse(content) as Workout;
}
