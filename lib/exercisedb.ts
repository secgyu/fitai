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

const PAGE_SIZE = 10;

async function fetchPaginated(baseUrl: string, totalTarget: number): Promise<ExerciseDBItem[]> {
  const cacheKey = `paginated:${baseUrl}:${totalTarget}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.data;

  const allResults: ExerciseDBItem[] = [];
  let offset = 0;

  while (allResults.length < totalTarget) {
    const url = `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}offset=${offset}&limit=${PAGE_SIZE}`;
    const res = await fetch(url, { headers });
    if (!res.ok) break;
    const data: ExerciseDBItem[] = await res.json();
    if (data.length === 0) break;
    allResults.push(...data);
    if (data.length < PAGE_SIZE) break;
    offset += PAGE_SIZE;
  }

  cache.set(cacheKey, { data: allResults, ts: Date.now() });
  return allResults;
}

export async function getAllExercises(total = 100): Promise<ExerciseDBItem[]> {
  return fetchPaginated(`${BASE_URL}/exercises`, total);
}

export async function searchExerciseByName(name: string): Promise<ExerciseDBItem[]> {
  const encoded = encodeURIComponent(name.toLowerCase());
  return fetchPaginated(`${BASE_URL}/exercises/name/${encoded}`, 50);
}

export async function getExercisesByBodyPart(bodyPart: string): Promise<ExerciseDBItem[]> {
  const encoded = encodeURIComponent(bodyPart.toLowerCase());
  return fetchPaginated(`${BASE_URL}/exercises/bodyPart/${encoded}`, 100);
}

export async function getExercisesByTarget(target: string): Promise<ExerciseDBItem[]> {
  const encoded = encodeURIComponent(target.toLowerCase());
  return fetchPaginated(`${BASE_URL}/exercises/target/${encoded}`, 100);
}

export async function getExercisesByEquipment(equipment: string): Promise<ExerciseDBItem[]> {
  const encoded = encodeURIComponent(equipment.toLowerCase());
  return fetchPaginated(`${BASE_URL}/exercises/equipment/${encoded}`, 100);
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
