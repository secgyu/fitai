"use client";

import Pagination from "@/components/ui/pagination";
import TableSkeleton from "@/components/ui/table-skeleton";
import { useFirestoreCollection } from "@/hooks/use-firestore-collection";
import { db } from "@/lib/firebase";
import type { Post } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { deleteDoc, doc } from "firebase/firestore";
import { Heart, MessageSquare, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

const PAGE_SIZE = 10;

export default function PostsPage() {
  const { data: posts, loading } = useFirestoreCollection<Post>("posts");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!searchQuery) return posts;
    return posts.filter(
      (p) =>
        p.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.authorName?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [posts, searchQuery]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleDelete = async (id: string) => {
    if (!confirm("정말 이 포스트를 삭제하시겠습니까?")) return;
    try {
      await deleteDoc(doc(db, "posts", id));
    } catch (err) {
      console.error("Delete post error:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Posts</h1>
        <p className="mt-1 text-text-secondary">{posts.length} total posts. Manage community content.</p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search posts by content or author..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {loading ? (
          <TableSkeleton />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                <th className="px-4 py-3 font-medium">Content</th>
                <th className="px-4 py-3 font-medium">Author</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Engagement</th>
                <th className="px-4 py-3 font-medium">Images</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-text-muted">
                    {searchQuery ? "검색 결과가 없습니다" : "등록된 포스트가 없습니다"}
                  </td>
                </tr>
              ) : (
                paged.map((post) => (
                  <tr
                    key={post.id}
                    className="border-b border-border/50 text-text-secondary hover:bg-surface-hover/50 transition-colors"
                  >
                    <td className="max-w-xs truncate px-4 py-4 font-medium text-text-primary">
                      {post.content?.slice(0, 60) ?? "—"}
                      {(post.content?.length ?? 0) > 60 && "..."}
                    </td>
                    <td className="px-4 py-4">{post.authorName ?? "—"}</td>
                    <td className="px-4 py-4">{formatDate(post.createdAt)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3 text-xs text-text-muted">
                        <span className="flex items-center gap-1">
                          <Heart className="h-3 w-3" /> {post.likes?.length ?? 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" /> {post.commentCount ?? 0}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {post.imageURLs?.length ? (
                        <span className="text-xs text-accent">{post.imageURLs.length} images</span>
                      ) : (
                        <span className="text-xs text-text-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="rounded-lg p-1.5 text-text-muted hover:bg-danger/10 hover:text-danger transition-colors"
                        title="삭제"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
        {!loading && (
          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            label="posts"
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}
