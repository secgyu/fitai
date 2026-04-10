import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "fitai_bookmarked_exercises";

interface BookmarkContextType {
  bookmarks: Set<string>;
  isBookmarked: (exerciseId: string) => boolean;
  toggleBookmark: (exerciseId: string) => void;
}

const BookmarkContext = createContext<BookmarkContextType>({
  bookmarks: new Set(),
  isBookmarked: () => false,
  toggleBookmark: () => {},
});

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) setBookmarks(new Set(JSON.parse(stored)));
    })();
  }, []);

  const persist = useCallback(async (next: Set<string>) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
  }, []);

  const isBookmarked = useCallback((id: string) => bookmarks.has(id), [bookmarks]);

  const toggleBookmark = useCallback(
    (id: string) => {
      setBookmarks((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  return (
    <BookmarkContext.Provider value={{ bookmarks, isBookmarked, toggleBookmark }}>{children}</BookmarkContext.Provider>
  );
}

export const useBookmarks = () => useContext(BookmarkContext);
