/**
 * Seed script: creates posts & comments for existing seed users
 * Run: node scripts/seed-posts.mjs
 */
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  query,
  Timestamp,
  where,
} from "firebase/firestore";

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

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function hoursAgo(h) {
  const d = new Date();
  d.setHours(d.getHours() - h);
  return d;
}

const POST_TEMPLATES = [
  {
    workoutTitle: "Chest & Triceps Day",
    workoutStats: { duration: "58 min", volume: "3,240 kg", sets: "18 sets" },
    exercises: [
      { name: "Barbell Bench Press", detail: "100kg x 8" },
      { name: "Incline DB Flyes", detail: "24kg x 12" },
      { name: "Cable Tricep Pushdowns", detail: "45kg x 15" },
    ],
    badges: ["PR"],
    caption: "Hit a new bench PR today! Feeling unstoppable. The AI-adjusted rest times really made a difference.",
    hashtags: "#ChestDay #BenchPR #FitAI #Strength",
  },
  {
    workoutTitle: "Leg Day Destroyer",
    workoutStats: { duration: "65 min", volume: "4,800 kg", sets: "22 sets" },
    exercises: [
      { name: "Barbell Squat", detail: "120kg x 6" },
      { name: "Leg Press", detail: "200kg x 12" },
      { name: "Romanian Deadlift", detail: "80kg x 10" },
    ],
    badges: [],
    caption: "Leg day never skipped — Week 3 done. Squat depth is getting better every session!",
    hashtags: "#LegDay #NeverSkip #SquatGoals",
  },
  {
    workoutTitle: "Full Body Burnout",
    workoutStats: { duration: "45 min", volume: "2,100 kg", sets: "24 sets" },
    exercises: [
      { name: "Deadlift", detail: "120kg x 5" },
      { name: "Pull-ups", detail: "BW x 12" },
      { name: "Barbell Squat", detail: "80kg x 10" },
    ],
    badges: [],
    caption: "Monday motivation! Started the week strong with a full body session.",
    hashtags: "#FullBody #MondayMotivation #Consistency",
  },
  {
    workoutTitle: "Pull Day - Back Focus",
    workoutStats: { duration: "52 min", volume: "2,850 kg", sets: "20 sets" },
    exercises: [
      { name: "Barbell Rows", detail: "70kg x 10" },
      { name: "Lat Pulldowns", detail: "55kg x 12" },
      { name: "Face Pulls", detail: "20kg x 15" },
    ],
    badges: ["Volume PR"],
    caption: "Back is growing! Focused on mind-muscle connection today. Every rep counted.",
    hashtags: "#BackDay #PullDay #MindMuscle",
  },
  {
    workoutTitle: "Push Day Pump",
    workoutStats: { duration: "48 min", volume: "2,600 kg", sets: "16 sets" },
    exercises: [
      { name: "Overhead Press", detail: "50kg x 8" },
      { name: "Dumbbell Bench Press", detail: "32kg x 10" },
      { name: "Lateral Raises", detail: "12kg x 15" },
    ],
    badges: [],
    caption: "Shoulder pump was insane today. OHP getting stronger week by week!",
    hashtags: "#PushDay #ShoulderPump #OHP",
  },
  {
    workoutTitle: "HIIT + Core",
    workoutStats: { duration: "35 min", volume: "800 kg", sets: "15 sets" },
    exercises: [
      { name: "Burpees", detail: "15 reps x 4" },
      { name: "Mountain Climbers", detail: "30s x 4" },
      { name: "Plank Hold", detail: "60s x 3" },
    ],
    badges: [],
    caption: "Quick but brutal HIIT session. Heart rate peaked at 178bpm. Cardio gains incoming!",
    hashtags: "#HIIT #CoreWorkout #CardioKing",
  },
  {
    workoutTitle: "Upper Body Hypertrophy",
    workoutStats: { duration: "55 min", volume: "3,100 kg", sets: "20 sets" },
    exercises: [
      { name: "Cable Rows", detail: "50kg x 12" },
      { name: "Dumbbell Curls", detail: "14kg x 12" },
      { name: "Tricep Dips", detail: "BW x 15" },
    ],
    badges: [],
    caption: "Arms are officially pumped. High rep ranges + short rest = maximum hypertrophy.",
    hashtags: "#Hypertrophy #ArmDay #PumpChase",
  },
  {
    workoutTitle: "Deadlift Progression",
    workoutStats: { duration: "60 min", volume: "5,200 kg", sets: "16 sets" },
    exercises: [
      { name: "Conventional Deadlift", detail: "160kg x 3" },
      { name: "Deficit Deadlift", detail: "100kg x 8" },
      { name: "Barbell Rows", detail: "80kg x 8" },
    ],
    badges: ["PR", "New Max"],
    caption: "180kg deadlift unlocked! AI's stance adjustment was a game changer for power transfer.",
    hashtags: "#Deadlift #PR #FitAI #Powerlifting",
  },
  {
    workoutTitle: "Morning Yoga & Mobility",
    workoutStats: { duration: "30 min", volume: "0 kg", sets: "12 flows" },
    exercises: [
      { name: "Sun Salutation", detail: "5 rounds" },
      { name: "Pigeon Pose", detail: "90s each side" },
      { name: "Deep Squat Hold", detail: "3 min" },
    ],
    badges: [],
    caption: "Recovery day done right. Flexibility is improving steadily. Balance is everything.",
    hashtags: "#Yoga #Mobility #Recovery #MindBody",
  },
  {
    workoutTitle: "Calisthenics Flow",
    workoutStats: { duration: "40 min", volume: "0 kg", sets: "18 sets" },
    exercises: [
      { name: "Muscle-ups", detail: "5 reps x 3" },
      { name: "Handstand Push-ups", detail: "8 reps x 3" },
      { name: "Pistol Squats", detail: "6 each x 3" },
    ],
    badges: ["Skill PR"],
    caption: "First clean muscle-up set of 5! Calisthenics journey is paying off.",
    hashtags: "#Calisthenics #BodyWeight #MuscleUp #SkillWork",
  },
];

const COMMENT_TEMPLATES = [
  "Amazing work! Keep pushing!",
  "That's incredible progress! What program are you running?",
  "Insane PR! How long did it take you to get there?",
  "Love the consistency. You're an inspiration!",
  "Those numbers are solid. Goals right there.",
  "Great form! The AI tips really help, don't they?",
  "This motivates me to hit the gym today!",
  "Wow, your volume is impressive. Rest days important too though!",
  "Congrats on the PR! What's your nutrition like?",
  "Beast mode activated! Keep grinding!",
  "I need to try this workout. Looks brutal!",
  "The FitAI recommendations are game changers fr",
  "How do you keep showing up every day? Respect.",
  "That deadlift form must be dialed in. Nice!",
  "Started my fitness journey because of posts like this.",
];

async function getSeedUsers() {
  const emails = [
    "jake.lifts@fitai-demo.com",
    "sarah.fit@fitai-demo.com",
    "mike.strong@fitai-demo.com",
    "emma.wellness@fitai-demo.com",
    "alex.gains@fitai-demo.com",
    "lisa.transform@fitai-demo.com",
    "chris.athlete@fitai-demo.com",
    "yuna.fit@fitai-demo.com",
    "daniel.power@fitai-demo.com",
    "mia.active@fitai-demo.com",
  ];

  const users = [];
  for (const email of emails) {
    const q = query(collection(db, "users"), where("email", "==", email));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const docSnap = snap.docs[0];
      users.push({ uid: docSnap.id, ...docSnap.data() });
    }
  }
  return users;
}

async function main() {
  console.log("=== FitAI Post Seed Script ===\n");

  const users = await getSeedUsers();
  console.log(`Found ${users.length} seed users\n`);

  if (users.length === 0) {
    console.log("No seed users found. Run seed-users.mjs first.");
    process.exit(1);
  }

  const allPostIds = [];
  let postCount = 0;
  let commentCount = 0;
  let hourOffset = 1;

  for (const user of users) {
    const numPosts = randomInt(2, 3);
    console.log(`[${user.displayName}] Creating ${numPosts} posts...`);

    for (let p = 0; p < numPosts; p++) {
      const template = POST_TEMPLATES[randomInt(0, POST_TEMPLATES.length - 1)];
      const postDate = hoursAgo(hourOffset);
      hourOffset += randomInt(2, 8);

      const postRef = await addDoc(collection(db, "posts"), {
        authorId: user.uid,
        authorName: user.displayName,
        authorUsername: user.username,
        authorPhotoURL: user.photoURL || null,
        workoutTitle: template.workoutTitle,
        workoutStats: template.workoutStats,
        exercises: template.exercises,
        badges: template.badges,
        caption: template.caption,
        hashtags: template.hashtags,
        likes: [],
        commentCount: 0,
        bookmarks: [],
        createdAt: Timestamp.fromDate(postDate),
      });

      allPostIds.push({
        id: postRef.id,
        authorId: user.uid,
        authorName: user.displayName,
      });
      postCount++;
    }
  }

  console.log(`\n${postCount} posts created. Adding comments...\n`);

  for (const post of allPostIds) {
    const numComments = randomInt(2, 5);
    const commenters = users
      .filter((u) => u.uid !== post.authorId)
      .sort(() => Math.random() - 0.5)
      .slice(0, numComments);

    for (const commenter of commenters) {
      const text = COMMENT_TEMPLATES[randomInt(0, COMMENT_TEMPLATES.length - 1)];
      const commentDate = hoursAgo(randomInt(0, 12));

      await addDoc(collection(db, "posts", post.id, "comments"), {
        postId: post.id,
        authorId: commenter.uid,
        authorName: commenter.displayName,
        text,
        likes: [],
        parentId: null,
        createdAt: Timestamp.fromDate(commentDate),
      });
      commentCount++;
    }

    const likerCount = randomInt(3, 8);
    const likers = users
      .sort(() => Math.random() - 0.5)
      .slice(0, likerCount)
      .map((u) => u.uid);

    const { updateDoc, doc } = await import("firebase/firestore");
    await updateDoc(doc(db, "posts", post.id), {
      likes: likers,
      commentCount: commenters.length,
    });
  }

  console.log(`\nDone! ${postCount} posts, ${commentCount} comments created.`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
