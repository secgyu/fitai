import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";

export function useUnreadNotifications(uid?: string) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!uid) return;
    const q = query(collection(db, "notifications"), where("userId", "==", uid));
    const unsubscribe = onSnapshot(q, (snap) => {
      setCount(snap.docs.filter((d) => d.data().read === false).length);
    });
    return () => unsubscribe();
  }, [uid]);

  return count;
}
