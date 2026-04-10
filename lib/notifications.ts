import { db } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export type NotificationType = "follow" | "like" | "comment" | "streak" | "workout" | "ai";

interface CreateNotificationParams {
  recipientId: string;
  senderId: string;
  senderName: string;
  type: NotificationType;
  title: string;
  body?: string;
  relatedId?: string;
}

const ICON_MAP: Record<NotificationType, string> = {
  follow: "person-add",
  like: "heart",
  comment: "chatbubble",
  streak: "flame",
  workout: "trophy",
  ai: "fitness",
};

export async function createNotification(params: CreateNotificationParams) {
  if (params.recipientId === params.senderId) return;
  try {
    await addDoc(collection(db, "notifications"), {
      userId: params.recipientId,
      senderId: params.senderId,
      senderName: params.senderName,
      type: params.type,
      icon: ICON_MAP[params.type],
      title: params.title,
      body: params.body || null,
      relatedId: params.relatedId || null,
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.error("Failed to create notification:", err);
  }
}
