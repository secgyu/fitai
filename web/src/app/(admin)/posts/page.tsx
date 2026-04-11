import { Eye, Heart, MessageSquare, MoreVertical, Search } from "lucide-react";

const posts = [
  {
    title: "My 30-day transformation journey",
    author: "Jake Kim",
    date: "May 12, 2024",
    views: 1240,
    comments: 45,
    likes: 234,
    status: "Published",
  },
  {
    title: "Best protein shake recipes",
    author: "Sarah Lee",
    date: "May 11, 2024",
    views: 890,
    comments: 32,
    likes: 156,
    status: "Published",
  },
  {
    title: "Home workout routine for beginners",
    author: "Mike Park",
    date: "May 10, 2024",
    views: 2100,
    comments: 78,
    likes: 445,
    status: "Published",
  },
  {
    title: "Spam post example",
    author: "Unknown",
    date: "May 09, 2024",
    views: 12,
    comments: 0,
    likes: 0,
    status: "Flagged",
  },
];

export default function PostsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Posts</h1>
        <p className="mt-1 text-text-secondary">Manage community posts and content moderation.</p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search posts..."
            className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <select className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none">
          <option>All Status</option>
          <option>Published</option>
          <option>Flagged</option>
          <option>Hidden</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
              <th className="px-4 py-3 font-medium">Post</th>
              <th className="px-4 py-3 font-medium">Author</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Engagement</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr
                key={post.title}
                className="border-b border-border/50 text-text-secondary hover:bg-surface-hover/50 transition-colors"
              >
                <td className="px-4 py-4 font-medium text-text-primary max-w-xs truncate">{post.title}</td>
                <td className="px-4 py-4">{post.author}</td>
                <td className="px-4 py-4">{post.date}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3 text-xs text-text-muted">
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" /> {post.views}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" /> {post.comments}
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="h-3 w-3" /> {post.likes}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      post.status === "Published"
                        ? "bg-accent-muted text-accent"
                        : post.status === "Flagged"
                          ? "bg-danger/15 text-danger"
                          : "bg-surface-hover text-text-muted"
                    }`}
                  >
                    {post.status}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <button className="rounded-lg p-1.5 text-text-muted hover:bg-surface-hover transition-colors">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
