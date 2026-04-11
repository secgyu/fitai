"use client";

import ExerciseFormModal from "@/components/exercise-form-modal";
import { db } from "@/lib/firebase";
import type { Exercise } from "@/lib/types";
import { collection, deleteDoc, doc, getDocs } from "firebase/firestore";
import { Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const bodyPartColor: Record<string, string> = {
  chest: "bg-accent text-background",
  back: "bg-accent text-background",
  legs: "bg-info/20 text-info",
  shoulders: "bg-warning/20 text-warning",
  arms: "bg-accent-muted text-accent",
  cardio: "bg-danger/15 text-danger",
  core: "bg-accent-muted text-accent",
};

const PAGE_SIZE = 10;

export default function ExercisesPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [bodyPartFilter, setBodyPartFilter] = useState("all");
  const [equipmentFilter, setEquipmentFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDocs(collection(db, "exercises"));
        setExercises(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Exercise));
      } catch (err) {
        console.error("Exercises fetch error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const bodyParts = useMemo(
    () => [...new Set(exercises.map((e) => e.bodyPart?.toLowerCase()).filter(Boolean))],
    [exercises],
  );
  const equipments = useMemo(
    () => [...new Set(exercises.map((e) => e.equipment?.toLowerCase()).filter(Boolean))],
    [exercises],
  );

  const filtered = useMemo(() => {
    return exercises.filter((ex) => {
      const matchesSearch =
        !searchQuery ||
        ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.koreanName?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPart = bodyPartFilter === "all" || ex.bodyPart?.toLowerCase() === bodyPartFilter;
      const matchesEquip = equipmentFilter === "all" || ex.equipment?.toLowerCase() === equipmentFilter;
      return matchesSearch && matchesPart && matchesEquip;
    });
  }, [exercises, searchQuery, bodyPartFilter, equipmentFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleDelete = async (id: string) => {
    if (!confirm("정말 이 운동을 삭제하시겠습니까?")) return;
    try {
      await deleteDoc(doc(db, "exercises", id));
      setExercises((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleOpenAdd = () => {
    setEditingExercise(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (ex: Exercise) => {
    setEditingExercise(ex);
    setModalOpen(true);
  };

  const handleSaved = (saved: Exercise) => {
    if (editingExercise) {
      setExercises((prev) => prev.map((e) => (e.id === saved.id ? saved : e)));
    } else {
      setExercises((prev) => [saved, ...prev]);
    }
    setModalOpen(false);
    setEditingExercise(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Exercise Database</h1>
          <p className="mt-1 text-text-secondary">
            <span className="font-medium text-text-primary">{exercises.length}</span> exercises
            {exercises.length > 0 && (
              <span className="ml-2 inline-flex items-center gap-1 text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Live in library
              </span>
            )}
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-background hover:bg-accent-hover transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Exercise
        </button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search exercises..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <select
          value={bodyPartFilter}
          onChange={(e) => {
            setBodyPartFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none"
        >
          <option value="all">Body Part</option>
          {bodyParts.map((bp) => (
            <option key={bp} value={bp}>
              {bp.charAt(0).toUpperCase() + bp.slice(1)}
            </option>
          ))}
        </select>
        <select
          value={equipmentFilter}
          onChange={(e) => {
            setEquipmentFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-secondary focus:border-accent focus:outline-none"
        >
          <option value="all">Equipment</option>
          {equipments.map((eq) => (
            <option key={eq} value={eq}>
              {eq.charAt(0).toUpperCase() + eq.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {loading ? (
          <div className="space-y-0">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 animate-pulse border-b border-border bg-surface-hover/30" />
            ))}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                <th className="px-4 py-3 font-medium">GIF</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Korean Name</th>
                <th className="px-4 py-3 font-medium">Body Part</th>
                <th className="px-4 py-3 font-medium">Equipment</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-text-muted">
                    {searchQuery
                      ? "검색 결과가 없습니다"
                      : "등록된 운동이 없습니다. 'Add Exercise' 버튼으로 추가하세요."}
                  </td>
                </tr>
              ) : (
                paged.map((ex) => (
                  <tr
                    key={ex.id}
                    className="border-b border-border/50 text-text-secondary hover:bg-surface-hover/50 transition-colors"
                  >
                    <td className="px-4 py-4">
                      {ex.gifUrl ? (
                        <img src={ex.gifUrl} alt={ex.name} className="h-12 w-12 rounded-lg object-cover" />
                      ) : (
                        <div className="h-12 w-12 rounded-lg bg-surface-hover" />
                      )}
                    </td>
                    <td className="px-4 py-4 font-medium text-text-primary">{ex.name}</td>
                    <td className="px-4 py-4">{ex.koreanName ?? "—"}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium uppercase ${bodyPartColor[ex.bodyPart?.toLowerCase()] ?? "bg-surface-hover text-text-muted"}`}
                      >
                        {ex.bodyPart}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded border border-border px-2 py-0.5 text-xs uppercase">{ex.equipment}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEdit(ex)}
                          className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-hover transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(ex.id)}
                          className="text-xs font-medium text-danger hover:text-danger/80 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
        {!loading && filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <p className="text-sm text-text-muted">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}{" "}
              exercises
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover disabled:opacity-30"
              >
                ‹
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${p === page ? "bg-accent text-background" : "text-text-secondary hover:bg-surface-hover"}`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-lg px-3 py-1.5 text-sm text-text-muted hover:bg-surface-hover disabled:opacity-30"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <ExerciseFormModal
          exercise={editingExercise}
          onClose={() => {
            setModalOpen(false);
            setEditingExercise(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
