/**
 * Seed script: creates follow relationships between seed users
 * Run: node scripts/seed-follows.mjs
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
const db = getFirestore(app);

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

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
      users.push({ uid: docSnap.id, name: docSnap.data().displayName });
    }
  }
  return users;
}

async function main() {
  console.log("=== FitAI Follow Seed Script ===\n");

  const users = await getSeedUsers();
  console.log(`Found ${users.length} seed users\n`);

  let count = 0;

  for (const user of users) {
    const others = users.filter((u) => u.uid !== user.uid);
    const followCount = randomInt(3, 6);
    const toFollow = others.sort(() => Math.random() - 0.5).slice(0, followCount);

    for (const target of toFollow) {
      await addDoc(collection(db, "follows"), {
        followerId: user.uid,
        followingId: target.uid,
        createdAt: Timestamp.now(),
      });
      count++;
    }
    console.log(`${user.name} → follows ${toFollow.map((t) => t.name).join(", ")}`);
  }

  console.log(`\nDone! ${count} follow relationships created.`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
