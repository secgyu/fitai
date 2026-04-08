const API_KEY = process.env.EXPO_PUBLIC_RAPIDAPI_KEY ?? "";
const API_HOST = "exercisedb.p.rapidapi.com";
const BASE_URL = `https://${API_HOST}`;

const headers = {
  "X-RapidAPI-Key": API_KEY,
  "X-RapidAPI-Host": API_HOST,
};

export interface ExerciseDBItem {
  id: string;
  name: string;
  bodyPart: string;
  target: string;
  equipment: string;
  secondaryMuscles: string[];
  instructions: string[];
  description?: string;
  difficulty?: string;
  category?: string;
}

export function getExerciseImageUrl(exerciseId: string, resolution: 180 | 360 = 180): string {
  return `${BASE_URL}/image?exerciseId=${exerciseId}&resolution=${resolution}&rapidapi-key=${API_KEY}`;
}

const cache = new Map<string, { data: ExerciseDBItem[]; ts: number }>();
const CACHE_TTL = 1000 * 60 * 30;

async function fetchWithCache(url: string): Promise<ExerciseDBItem[]> {
  const cached = cache.get(url);
  if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.data;

  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`ExerciseDB error: ${res.status}`);
  const data: ExerciseDBItem[] = await res.json();
  cache.set(url, { data, ts: Date.now() });
  return data;
}

export async function searchExerciseByName(name: string): Promise<ExerciseDBItem[]> {
  const encoded = encodeURIComponent(name.toLowerCase());
  return fetchWithCache(`${BASE_URL}/exercises/name/${encoded}?offset=0&limit=10`);
}

export async function getExercisesByBodyPart(bodyPart: string): Promise<ExerciseDBItem[]> {
  const encoded = encodeURIComponent(bodyPart.toLowerCase());
  return fetchWithCache(`${BASE_URL}/exercises/bodyPart/${encoded}?offset=0&limit=20`);
}

export async function getExercisesByTarget(target: string): Promise<ExerciseDBItem[]> {
  const encoded = encodeURIComponent(target.toLowerCase());
  return fetchWithCache(`${BASE_URL}/exercises/target/${encoded}?offset=0&limit=20`);
}

export async function getExercisesByEquipment(equipment: string): Promise<ExerciseDBItem[]> {
  const encoded = encodeURIComponent(equipment.toLowerCase());
  return fetchWithCache(`${BASE_URL}/exercises/equipment/${encoded}?offset=0&limit=20`);
}

export async function getBodyPartList(): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/exercises/bodyPartList`, { headers });
  if (!res.ok) throw new Error(`ExerciseDB error: ${res.status}`);
  return res.json();
}

function generateSearchVariants(name: string): string[] {
  const lower = name.toLowerCase().trim();
  const variants: string[] = [lower];

  const stripped = lower
    .replace(/\b(machine|exercise|movement|variation)\b/gi, "")
    .trim()
    .replace(/\s+/g, " ");
  if (stripped !== lower) variants.push(stripped);

  if (lower.endsWith("s") && !lower.endsWith("ss")) {
    variants.push(lower.slice(0, -1));
  }
  if (stripped.endsWith("s") && !stripped.endsWith("ss")) {
    variants.push(stripped.slice(0, -1));
  }

  const words = lower.split(/\s+/);
  if (words.length >= 3) {
    variants.push(words.slice(0, 2).join(" "));
    variants.push(words.slice(-2).join(" "));
  }
  if (words.length >= 2) {
    variants.push(words.slice(-1)[0]);
  }

  return [...new Set(variants)];
}

export async function getExerciseGifUrl(exerciseName: string): Promise<string | null> {
  try {
    const variants = generateSearchVariants(exerciseName);
    for (const variant of variants) {
      const results = await searchExerciseByName(variant);
      if (results.length > 0) {
        return getExerciseImageUrl(results[0].id);
      }
    }
    return null;
  } catch {
    return null;
  }
}
