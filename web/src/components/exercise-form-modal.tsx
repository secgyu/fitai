"use client";

import { db } from "@/lib/firebase";
import type { Exercise } from "@/lib/types";
import { addDoc, collection, doc, updateDoc } from "firebase/firestore";
import { Loader2, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

const BODY_PARTS = ["chest", "back", "legs", "shoulders", "arms", "cardio", "core", "waist", "neck"];
const EQUIPMENT = ["barbell", "dumbbell", "bodyweight", "machine", "cable", "kettlebell", "band", "other"];

interface Props {
  exercise: Exercise | null;
  onClose: () => void;
  onSaved: (exercise: Exercise) => void;
}

export default function ExerciseFormModal({ exercise, onClose, onSaved }: Props) {
  const isEdit = !!exercise;

  const [name, setName] = useState("");
  const [koreanName, setKoreanName] = useState("");
  const [bodyPart, setBodyPart] = useState("chest");
  const [equipment, setEquipment] = useState("barbell");
  const [target, setTarget] = useState("");
  const [gifUrl, setGifUrl] = useState("");
  const [secondaryMuscles, setSecondaryMuscles] = useState("");
  const [instructions, setInstructions] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (exercise) {
      setName(exercise.name);
      setKoreanName(exercise.koreanName ?? "");
      setBodyPart(exercise.bodyPart);
      setEquipment(exercise.equipment);
      setTarget(exercise.target ?? "");
      setGifUrl(exercise.gifUrl ?? "");
      setSecondaryMuscles(exercise.secondaryMuscles?.join(", ") ?? "");
      setInstructions(exercise.instructions?.join("\n") ?? "");
    }
  }, [exercise]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("운동 이름을 입력하세요.");
      return;
    }

    setError("");
    setSaving(true);

    const data = {
      name: name.trim(),
      koreanName: koreanName.trim() || null,
      bodyPart: bodyPart.toLowerCase(),
      equipment: equipment.toLowerCase(),
      target: target.trim() || null,
      gifUrl: gifUrl.trim() || null,
      secondaryMuscles: secondaryMuscles
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      instructions: instructions
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (isEdit) {
        await updateDoc(doc(db, "exercises", exercise.id), data);
        onSaved({ ...exercise, ...data } as Exercise);
      } else {
        const docRef = await addDoc(collection(db, "exercises"), data);
        onSaved({ id: docRef.id, ...data } as Exercise);
      }
    } catch (err) {
      console.error("Save error:", err);
      setError("저장에 실패했습니다. 다시 시도해주세요.");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-surface p-6">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-text-muted hover:bg-surface-hover hover:text-text-primary transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-xl font-bold">{isEdit ? "Edit Exercise" : "Add Exercise"}</h2>
        <p className="mt-1 text-sm text-text-muted">
          {isEdit ? "운동 정보를 수정합니다." : "새로운 운동을 추가합니다."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && <div className="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-text-secondary">Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Bench Press"
                required
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary">Korean Name</label>
              <input
                type="text"
                value={koreanName}
                onChange={(e) => setKoreanName(e.target.value)}
                placeholder="벤치 프레스"
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-text-secondary">Body Part *</label>
              <select
                value={bodyPart}
                onChange={(e) => setBodyPart(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              >
                {BODY_PARTS.map((bp) => (
                  <option key={bp} value={bp}>
                    {bp.charAt(0).toUpperCase() + bp.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-text-secondary">Equipment *</label>
              <select
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary focus:border-accent focus:outline-none"
              >
                {EQUIPMENT.map((eq) => (
                  <option key={eq} value={eq}>
                    {eq.charAt(0).toUpperCase() + eq.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-text-secondary">Target Muscle</label>
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="pectorals"
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-text-secondary">GIF URL</label>
            <input
              type="url"
              value={gifUrl}
              onChange={(e) => setGifUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-text-secondary">
              Secondary Muscles <span className="text-text-muted font-normal">(쉼표로 구분)</span>
            </label>
            <input
              type="text"
              value={secondaryMuscles}
              onChange={(e) => setSecondaryMuscles(e.target.value)}
              placeholder="triceps, anterior deltoids"
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-text-secondary">
              Instructions <span className="text-text-muted font-normal">(줄바꿈으로 구분)</span>
            </label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder={
                "Lie on a flat bench.\nGrip the barbell slightly wider than shoulder-width.\nLower the bar to your chest.\nPress the bar back up."
              }
              rows={4}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-secondary hover:bg-surface-hover transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-background hover:bg-accent-hover disabled:opacity-50 transition-colors"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isEdit ? "Save Changes" : "Add Exercise"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
