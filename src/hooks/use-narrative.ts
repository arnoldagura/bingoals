"use client";

import { useState, useCallback } from "react";
import { Goal } from "@/types";

interface NarrativeState {
  narrative: string | null;
  isLoading: boolean;
  error: string | null;
}

export function useNarrative() {
  const [state, setState] = useState<NarrativeState>({
    narrative: null,
    isLoading: false,
    error: null,
  });

  const generateNarrative = useCallback(async (goals: Goal[], year: number) => {
    // Filter to completed goals with reflections
    const completedWithReflections = goals.filter(
      (g) => g.isCompleted && g.reflection
    );

    if (completedWithReflections.length === 0) {
      setState({
        narrative: null,
        isLoading: false,
        error: "No completed goals with reflections to generate a narrative from.",
      });
      return;
    }

    setState({ narrative: null, isLoading: true, error: null });

    try {
      const response = await fetch("/api/ai/narrative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year,
          reflections: completedWithReflections.map((g) => ({
            goalTitle: g.title,
            obstacles: g.reflection!.obstacles,
            victories: g.reflection!.victories,
            notes: g.reflection!.notes,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate narrative");
      }

      const data = await response.json();
      setState({ narrative: data.narrative, isLoading: false, error: null });
    } catch (error) {
      setState({
        narrative: null,
        isLoading: false,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }, []);

  const clearNarrative = useCallback(() => {
    setState({ narrative: null, isLoading: false, error: null });
  }, []);

  return {
    ...state,
    generateNarrative,
    clearNarrative,
  };
}
