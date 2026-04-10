import { auth, db } from "@/lib/firebase";
import { createNotification } from "@/lib/notifications";
import { addDoc, collection, deleteDoc, doc, getDocs, query, where } from "firebase/firestore";
import { useCallback, useState } from "react";

export function useFollows(uid?: string) {
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());

  const loadFollowing = useCallback(async () => {
    if (!uid) return;
    try {
      const q = query(collection(db, "follows"), where("followerId", "==", uid));
      const snap = await getDocs(q);
      setFollowingIds(new Set(snap.docs.map((d) => d.data().followingId)));
    } catch (err) {
      console.error("Failed to load following:", err);
    }
  }, [uid]);

  const toggleFollow = useCallback(
    async (targetUserId: string) => {
      if (!uid || uid === targetUserId) return;
      const isFollowing = followingIds.has(targetUserId);

      setFollowingIds((prev) => {
        const next = new Set(prev);
        if (isFollowing) next.delete(targetUserId);
        else next.add(targetUserId);
        return next;
      });

      try {
        if (isFollowing) {
          const q = query(
            collection(db, "follows"),
            where("followerId", "==", uid),
            where("followingId", "==", targetUserId),
          );
          const snap = await getDocs(q);
          for (const d of snap.docs) await deleteDoc(doc(db, "follows", d.id));
        } else {
          await addDoc(collection(db, "follows"), {
            followerId: uid,
            followingId: targetUserId,
            createdAt: new Date(),
          });
          const senderName = auth.currentUser?.displayName || "Someone";
          createNotification({
            recipientId: targetUserId,
            senderId: uid,
            senderName,
            type: "follow",
            title: `${senderName} started following you`,
            relatedId: uid,
          });
        }
      } catch (err) {
        console.error("Failed to toggle follow:", err);
      }
    },
    [uid, followingIds],
  );

  const isFollowing = useCallback((targetId: string) => followingIds.has(targetId), [followingIds]);

  return { followingIds, loadFollowing, toggleFollow, isFollowing };
}
