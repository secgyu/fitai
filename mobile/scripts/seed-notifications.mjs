/**
 * Seed script: creates realistic notifications for all seed users
 * Run: node scripts/seed-notifications.mjs
 */
import { initializeApp } from "firebase/app";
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

function hoursAgo(h) {
  return Timestamp.fromDate(new Date(Date.now() - h * 60 * 60 * 1000));
}

async function main() {
  console.log("Fetching users...");
  const usersSnap = await getDocs(collection(db, "users"));
  const users = usersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  console.log(`Found ${users.length} users`);

  const postsSnap = await getDocs(collection(db, "posts"));
  const posts = postsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  console.log(`Found ${posts.length} posts`);

  let totalCreated = 0;

  for (const user of users) {
    const otherUsers = users.filter((u) => u.id !== user.id);
    const notifications = [];

    // 1-3 follow notifications
    const followCount = randomInt(1, 3);
    for (let i = 0; i < followCount && i < otherUsers.length; i++) {
      const sender = otherUsers[randomInt(0, otherUsers.length - 1)];
      notifications.push({
        userId: user.id,
        senderId: sender.id,
        senderName: sender.displayName,
        type: "follow",
        icon: "person-add",
        title: `${sender.displayName} started following you`,
        body: null,
        relatedId: sender.id,
        read: Math.random() > 0.4,
        createdAt: hoursAgo(randomInt(1, 48)),
      });
    }

    // 2-4 like notifications
    const userPosts = posts.filter((p) => p.authorId === user.id);
    const likeCount = randomInt(2, 4);
    for (let i = 0; i < likeCount; i++) {
      const sender = otherUsers[randomInt(0, otherUsers.length - 1)];
      const targetPost = userPosts.length > 0 ? userPosts[randomInt(0, userPosts.length - 1)] : null;
      notifications.push({
        userId: user.id,
        senderId: sender.id,
        senderName: sender.displayName,
        type: "like",
        icon: "heart",
        title: `${sender.displayName} liked your post`,
        body: targetPost?.workoutTitle || targetPost?.caption?.substring(0, 50) || "your post",
        relatedId: targetPost?.id || null,
        read: Math.random() > 0.5,
        createdAt: hoursAgo(randomInt(1, 36)),
      });
    }

    // 1-3 comment notifications
    const commentCount = randomInt(1, 3);
    const commentBodies = [
      "Great workout! 💪",
      "Keep it up!",
      "Nice progress!",
      "How long did this take?",
      "Impressive volume!",
      "What's your split?",
      "Looking strong 🔥",
    ];
    for (let i = 0; i < commentCount; i++) {
      const sender = otherUsers[randomInt(0, otherUsers.length - 1)];
      const targetPost = userPosts.length > 0 ? userPosts[randomInt(0, userPosts.length - 1)] : null;
      notifications.push({
        userId: user.id,
        senderId: sender.id,
        senderName: sender.displayName,
        type: "comment",
        icon: "chatbubble",
        title: `${sender.displayName} commented on your post`,
        body: commentBodies[randomInt(0, commentBodies.length - 1)],
        relatedId: targetPost?.id || null,
        read: Math.random() > 0.6,
        createdAt: hoursAgo(randomInt(1, 24)),
      });
    }

    // 1 streak notification
    notifications.push({
      userId: user.id,
      senderId: "system",
      senderName: "FitAI",
      type: "streak",
      icon: "flame",
      title: "Streak Alert!",
      body: `Don't break your ${randomInt(3, 15)}-day streak!`,
      relatedId: null,
      read: Math.random() > 0.7,
      createdAt: hoursAgo(randomInt(2, 8)),
    });

    // 1 AI notification
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    notifications.push({
      userId: user.id,
      senderId: "system",
      senderName: "FitAI",
      type: "ai",
      icon: "fitness",
      title: "FitAI",
      body: `Your ${days[randomInt(0, 4)]} routine is ready!`,
      relatedId: null,
      read: Math.random() > 0.5,
      createdAt: hoursAgo(randomInt(3, 12)),
    });

    for (const notif of notifications) {
      await addDoc(collection(db, "notifications"), notif);
    }

    const unread = notifications.filter((n) => !n.read).length;
    console.log(`  ${user.displayName}: ${notifications.length} notifications (${unread} unread)`);
    totalCreated += notifications.length;
  }

  console.log(`\nDone! Created ${totalCreated} notifications total.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
