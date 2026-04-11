"use client";

import { db } from "@/lib/firebase";
import { collection, onSnapshot, orderBy, query, type QueryConstraint } from "firebase/firestore";
import { useEffect, useState } from "react";

export function useFirestoreCollection<T>(
  collectionName: string,
  constraints: QueryConstraint[] = [orderBy("createdAt", "desc")],
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, collectionName), ...constraints);
    const unsub = onSnapshot(q, (snap) => {
      setData(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T));
      setLoading(false);
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName]);

  return { data, loading };
}
