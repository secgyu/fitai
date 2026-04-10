/**
 * Seed script: creates 10 fake users in Firebase Auth + Firestore
 * Run: node scripts/seed-users.mjs
 */
import { initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth, signOut } from "firebase/auth";
import { addDoc, collection, doc, getFirestore, setDoc, Timestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCej8SkQAk1jVxwW6VpxyhTx8zCniEOYlg",
  authDomain: "fitai-bd298.firebaseapp.com",
  projectId: "fitai-bd298",
  storageBucket: "fitai-bd298.firebasestorage.app",
  messagingSenderId: "63865852040",
  appId: "1:63865852040:web:e773bb0bdfd1809c3c4f3d",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const SEED_USERS = [
  {
    email: "jake.lifts@fitai-demo.com",
    password: "Demo1234!",
    displayName: "Jake Thompson",
    username: "@jake_lifts",
    bio: "Powerlifter | 3 years experience | Bench PR 120kg",
    goal: "muscle",
    fitnessLevel: "Advanced",
    weight: 85,
    height: 180,
    age: 27,
    trainingDuration: "60-90",
    environment: "gym",
  },
  {
    email: "sarah.fit@fitai-demo.com",
    password: "Demo1234!",
    displayName: "Sarah Kim",
    username: "@sarah_fit_ai",
    bio: "Yoga & Strength | Plant-based athlete",
    goal: "health",
    fitnessLevel: "Intermediate",
    weight: 58,
    height: 165,
    age: 24,
    trainingDuration: "30-60",
    environment: "gym",
  },
  {
    email: "mike.strong@fitai-demo.com",
    password: "Demo1234!",
    displayName: "Mike Rodriguez",
    username: "@mike_strong",
    bio: "CrossFit addict | Olympic lifts enthusiast",
    goal: "muscle",
    fitnessLevel: "Advanced",
    weight: 92,
    height: 183,
    age: 30,
    trainingDuration: "60-90",
    environment: "gym",
  },
  {
    email: "emma.wellness@fitai-demo.com",
    password: "Demo1234!",
    displayName: "Emma Chen",
    username: "@emma_wellness",
    bio: "Runner & fitness lover | Marathon finisher",
    goal: "health",
    fitnessLevel: "Intermediate",
    weight: 55,
    height: 162,
    age: 26,
    trainingDuration: "30-60",
    environment: "outdoor",
  },
  {
    email: "alex.gains@fitai-demo.com",
    password: "Demo1234!",
    displayName: "Alex Park",
    username: "@alex_gains",
    bio: "Home gym warrior | Calisthenics",
    goal: "muscle",
    fitnessLevel: "Intermediate",
    weight: 78,
    height: 175,
    age: 29,
    trainingDuration: "30-60",
    environment: "home",
  },
  {
    email: "lisa.transform@fitai-demo.com",
    password: "Demo1234!",
    displayName: "Lisa Wang",
    username: "@lisa_transform",
    bio: "Lost 20kg and counting | Transformation journey",
    goal: "lose",
    fitnessLevel: "Beginner",
    weight: 68,
    height: 160,
    age: 32,
    trainingDuration: "30-60",
    environment: "gym",
  },
  {
    email: "chris.athlete@fitai-demo.com",
    password: "Demo1234!",
    displayName: "Chris Davis",
    username: "@chris_athlete",
    bio: "Personal Trainer | NASM Certified | Helping you get stronger",
    goal: "muscle",
    fitnessLevel: "Advanced",
    weight: 88,
    height: 185,
    age: 34,
    trainingDuration: "60-90",
    environment: "gym",
  },
  {
    email: "yuna.fit@fitai-demo.com",
    password: "Demo1234!",
    displayName: "Yuna Lee",
    username: "@yuna_fit",
    bio: "Pilates instructor | Mind-body connection",
    goal: "health",
    fitnessLevel: "Intermediate",
    weight: 52,
    height: 168,
    age: 25,
    trainingDuration: "30-60",
    environment: "gym",
  },
  {
    email: "daniel.power@fitai-demo.com",
    password: "Demo1234!",
    displayName: "Daniel Kim",
    username: "@daniel_power",
    bio: "Competitive bodybuilder | Prep season",
    goal: "muscle",
    fitnessLevel: "Advanced",
    weight: 95,
    height: 178,
    age: 28,
    trainingDuration: "60-90",
    environment: "gym",
  },
  {
    email: "mia.active@fitai-demo.com",
    password: "Demo1234!",
    displayName: "Mia Johnson",
    username: "@mia_active",
    bio: "HIIT & Dance fitness | Good vibes only",
    goal: "lose",
    fitnessLevel: "Beginner",
    weight: 63,
    height: 170,
    age: 23,
    trainingDuration: "30-60",
    environment: "home",
  },
];

const WORKOUT_TEMPLATES = [
  {
    title: "Push Day - Chest & Shoulders",
    exercises: [
      { name: "Barbell Bench Press", sets: 4, reps: "8", rest: "90s" },
      { name: "Overhead Press", sets: 3, reps: "10", rest: "60s" },
      { name: "Incline Dumbbell Press", sets: 3, reps: "12", rest: "60s" },
      { name: "Lateral Raises", sets: 3, reps: "15", rest: "45s" },
      { name: "Cable Flyes", sets: 3, reps: "12", rest: "45s" },
    ],
  },
  {
    title: "Pull Day - Back & Biceps",
    exercises: [
      { name: "Deadlift", sets: 4, reps: "5", rest: "120s" },
      { name: "Pull-ups", sets: 4, reps: "8", rest: "90s" },
      { name: "Barbell Rows", sets: 3, reps: "10", rest: "60s" },
      { name: "Face Pulls", sets: 3, reps: "15", rest: "45s" },
      { name: "Barbell Curls", sets: 3, reps: "12", rest: "45s" },
    ],
  },
  {
    title: "Leg Day - Quads & Glutes",
    exercises: [
      { name: "Barbell Squat", sets: 4, reps: "6", rest: "120s" },
      { name: "Leg Press", sets: 3, reps: "12", rest: "90s" },
      { name: "Romanian Deadlift", sets: 3, reps: "10", rest: "60s" },
      { name: "Leg Extensions", sets: 3, reps: "15", rest: "45s" },
      { name: "Calf Raises", sets: 4, reps: "15", rest: "30s" },
    ],
  },
  {
    title: "Full Body Workout",
    exercises: [
      { name: "Barbell Squat", sets: 3, reps: "8", rest: "90s" },
      { name: "Barbell Bench Press", sets: 3, reps: "8", rest: "90s" },
      { name: "Barbell Rows", sets: 3, reps: "10", rest: "60s" },
      { name: "Overhead Press", sets: 3, reps: "10", rest: "60s" },
      { name: "Plank", sets: 3, reps: "60s", rest: "30s" },
    ],
  },
  {
    title: "Upper Body Hypertrophy",
    exercises: [
      { name: "Dumbbell Bench Press", sets: 4, reps: "12", rest: "60s" },
      { name: "Cable Rows", sets: 4, reps: "12", rest: "60s" },
      { name: "Dumbbell Shoulder Press", sets: 3, reps: "12", rest: "60s" },
      { name: "Tricep Dips", sets: 3, reps: "12", rest: "45s" },
      { name: "Hammer Curls", sets: 3, reps: "15", rest: "45s" },
    ],
  },
];

const MOODS = [1, 2, 3, 4, 5];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - randomInt(0, daysAgo));
  d.setHours(randomInt(6, 21), randomInt(0, 59), 0, 0);
  return d;
}

function generateSetLogs(exercise) {
  const sets = [];
  const numSets = exercise.sets || 3;
  const baseReps = parseInt(exercise.reps) || 10;
  const isBodyweight = ["Pull-ups", "Plank", "Tricep Dips"].includes(exercise.name);

  for (let s = 0; s < numSets; s++) {
    sets.push({
      setNumber: s + 1,
      reps: baseReps + randomInt(-2, 2),
      weight: isBodyweight ? 0 : randomInt(20, 100),
      completed: true,
    });
  }
  return sets;
}

async function createUser(userData) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
    const uid = cred.user.uid;
    console.log(`  Created auth: ${userData.displayName} (${uid})`);

    await setDoc(doc(db, "users", uid), {
      displayName: userData.displayName,
      username: userData.username,
      bio: userData.bio,
      email: userData.email,
      goal: userData.goal,
      fitnessLevel: userData.fitnessLevel,
      weight: userData.weight,
      height: userData.height,
      age: userData.age,
      trainingDuration: userData.trainingDuration,
      environment: userData.environment,
      onboardingComplete: true,
      createdAt: Timestamp.now(),
    });
    console.log(`  Firestore profile saved`);

    const sessionCount = randomInt(5, 15);
    for (let i = 0; i < sessionCount; i++) {
      const template = WORKOUT_TEMPLATES[randomInt(0, WORKOUT_TEMPLATES.length - 1)];
      const sessionDate = randomDate(30);
      const durationMin = randomInt(30, 75);

      const exerciseLogs = template.exercises.map((ex) => ({
        name: ex.name,
        sets: generateSetLogs(ex),
      }));

      const totalVolume = exerciseLogs.reduce(
        (sum, ex) => sum + ex.sets.reduce((s, set) => s + set.reps * set.weight, 0),
        0,
      );

      await addDoc(collection(db, "sessions"), {
        userId: uid,
        title: template.title,
        exercises: exerciseLogs,
        duration: durationMin * 60,
        totalVolume,
        mood: MOODS[randomInt(0, 4)],
        date: Timestamp.fromDate(sessionDate),
        createdAt: Timestamp.fromDate(sessionDate),
      });
    }
    console.log(`  ${sessionCount} workout sessions created`);

    await signOut(auth);
    return uid;
  } catch (err) {
    if (err.code === "auth/email-already-in-use") {
      console.log(`  Skipped (already exists): ${userData.email}`);
      await signOut(auth).catch(() => {});
      return null;
    }
    throw err;
  }
}

async function main() {
  console.log("=== FitAI Seed Script ===\n");
  console.log(`Creating ${SEED_USERS.length} users...\n`);

  const created = [];
  for (const u of SEED_USERS) {
    console.log(`[${u.displayName}]`);
    const uid = await createUser(u);
    if (uid) created.push({ uid, name: u.displayName });
    console.log("");
  }

  console.log(`\nDone! ${created.length} users created.`);
  console.log("\nUser IDs:");
  created.forEach((u) => console.log(`  ${u.name}: ${u.uid}`));
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
