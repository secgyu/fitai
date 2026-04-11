"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Loader2 } from "lucide-react";
import Image from "next/image";

interface ExerciseDBItem {
  id: string;
  name: string;
  bodyPart: string;
  target: string;
  equipment: string;
  secondaryMuscles: string[];
  instructions: string[];
}

const API_KEY = "8a7f7796dcmsha98fc4f3ea84dcap17e0eajsn79f95b214cb6";
const API_HOST = "exercisedb.p.rapidapi.com";
const BASE_URL = `https://${API_HOST}`;
const HEADERS = { "X-RapidAPI-Key": API_KEY, "X-RapidAPI-Host": API_HOST };

const bodyPartColor: Record<string, string> = {
  chest: "bg-accent text-background",
  back: "bg-accent text-background",
  "lower legs": "bg-info/20 text-info",
  "upper legs": "bg-info/20 text-info",
  shoulders: "bg-warning/20 text-warning",
  "upper arms": "bg-accent-muted text-accent",
  "lower arms": "bg-accent-muted text-accent",
  cardio: "bg-danger/15 text-danger",
  waist: "bg-accent-muted text-accent",
  neck: "bg-surface-hover text-text-muted",
};

const PAGE_SIZE = 20;

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<ExerciseDBItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [bodyPartFilter, setBodyPartFilter] = useState("all");
  const [bodyParts, setBodyParts] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      fetch(`${BASE_URL}/exercises/bodyPartList`, { headers: HEADERS })
        .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
        .then((data) => { if (Array.isArray(data)) setBodyParts(data); })
        .catch(() => {});
    }, 200);
    return () => clearTimeout(timer);
  }, []);

  const fetchExercises = useCallback(async () => {
    setLoading(true);
    try {
      let url: string;
      const offset = (page - 1) * PAGE_SIZE;

      if (searchQuery) {
        url = `${BASE_URL}/exercises/name/${encodeURIComponent(searchQuery.toLowerCase())}?offset=${offset}&limit=${PAGE_SIZE}`;
      } else if (bodyPartFilter !== "all") {
        url = `${BASE_URL}/exercises/bodyPart/${encodeURIComponent(bodyPartFilter)}?offset=${offset}&limit=${PAGE_SIZE}`;
      } else {
        url = `${BASE_URL}/exercises?offset=${offset}&limit=${PAGE_SIZE}`;
      }

      const res = await fetch(url, { headers: HEADERS });

      if (res.status === 429) {
        setError("API 요청 제한에 도달했습니다. 잠시 후 다시 시도하세요.");
        setLoading(false);
        return;
      }
      if (!res.ok) throw new Error(`API error: ${res.status}`);

      const data: ExerciseDBItem[] = await res.json();
      setExercises(data);
      setError("");

      if (!searchQuery && bodyPartFilter === "all" && page === 1) {
        setTotal(1300);
      } else if (data.length < PAGE_SIZE) {
        setTotal(offset + data.length);
      }
    } catch (err) {
      console.error("ExerciseDB fetch error:", err);
      setError("데이터를 불러오는데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, bodyPartFilter]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      if (!cancelled) fetchExercises();
    }, 100);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [fetchExercises]);

  const handleSearch = () => {
    setSearchQuery(searchInput.trim());
    setPage(1);
  };

  const getImageUrl = (exerciseId: string) =>
    `${BASE_URL}/image?exerciseId=${exerciseId}&resolution=180&rapidapi-key=${API_KEY}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Exercise Database</h1>
        <p className="mt-1 text-text-secondary">
          ExerciseDB API로 운동 데이터를 조회합니다.
          {!loading && (
            <span className="ml-2 inline-flex items-center gap-1 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Live from API
            </span>
          )}
        </p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search exercises by name..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <button
          onClick={handleSearch}
          className="h-10 rounded-lg bg-accent px-4 text-sm font-medium text-background hover:bg-accent-hover transition-colors"
        >
          Search
        </button>
        <select
          value={bodyPartFilter}
          onChange={(e) => { setBodyPartFilter(e.target.value); setSearchQuery(""); setSearchInput(""); setPage(1); }}
          className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none"
        >
          <option value="all">All Body Parts</option>
          {bodyParts.map((bp) => (
            <option key={bp} value={bp}>{bp.charAt(0).toUpperCase() + bp.slice(1)}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {error && (
          <div className="flex items-center justify-between border-b border-border bg-danger/10 px-4 py-3 text-sm text-danger">
            <span>{error}</span>
            <button onClick={fetchExercises} className="rounded-lg bg-danger/20 px-3 py-1 text-xs font-medium hover:bg-danger/30 transition-colors">
              Retry
            </button>
          </div>
        )}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-accent" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                <th className="px-4 py-3 font-medium">Image</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Body Part</th>
                <th className="px-4 py-3 font-medium">Target</th>
                <th className="px-4 py-3 font-medium">Equipment</th>
              </tr>
            </thead>
            <tbody>
              {exercises.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-text-muted">
                    {searchQuery ? "검색 결과가 없습니다" : "데이터를 불러올 수 없습니다"}
                  </td>
                </tr>
              ) : (
                exercises.map((ex) => (
                  <tr key={ex.id} className="border-b border-border/50 text-text-secondary hover:bg-surface-hover/50 transition-colors">
                    <td className="px-4 py-3">
                      <Image
                        src={getImageUrl(ex.id)}
                        alt={ex.name}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-lg object-cover bg-surface-hover"
                        loading="lazy"
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-text-primary capitalize">{ex.name}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${bodyPartColor[ex.bodyPart] ?? "bg-surface-hover text-text-muted"}`}>
                        {ex.bodyPart}
                      </span>
                    </td>
                    <td className="px-4 py-3 capitalize">{ex.target}</td>
                    <td className="px-4 py-3">
                      <span className="rounded border border-border px-2 py-0.5 text-xs capitalize">{ex.equipment}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
        {!loading && exercises.length > 0 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <p className="text-sm text-text-muted">
              Page <span className="text-text-primary">{page}</span>
              {total > 0 && <> · ~{total.toLocaleString()} exercises</>}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover disabled:opacity-30"
              >
                ‹ Prev
              </button>
              <span className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-background">{page}</span>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={exercises.length < PAGE_SIZE}
                className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover disabled:opacity-30"
              >
                Next ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
