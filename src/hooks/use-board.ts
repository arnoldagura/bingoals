"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { Goal, Board, MilestoneType } from "@/types";
import { checkMilestones } from "@/components/bingo/bingo-grid";

// Create empty board with default values
function createEmptyBoard(gridSize: number, year: number): Board {
  return {
    id: "",
    userId: "",
    year,
    title: `${year} Goals`,
    gridSize,
    goals: [],
  };
}

// Transform API response to Board type
function transformApiBoard(apiBoard: Record<string, unknown>): Board {
  return {
    id: apiBoard.id as string,
    userId: apiBoard.userId as string,
    year: apiBoard.year as number,
    title: apiBoard.title as string,
    gridSize: apiBoard.gridSize as number,
    goals: ((apiBoard.goals as Record<string, unknown>[]) || []).map((g) => ({
      id: g.id as string,
      boardId: g.boardId as string,
      position: g.position as number,
      title: g.title as string,
      description: g.description as string | undefined,
      progress: g.progress as number,
      iconName: g.iconName as string | undefined,
      imageUrl: g.imageUrl as string | undefined,
      isCompleted: g.isCompleted as boolean,
      completedAt: g.completedAt ? new Date(g.completedAt as string) : undefined,
      reflection: g.reflection as Goal["reflection"],
      miniGoals: (g.miniGoals as Goal["miniGoals"]) || [],
    })),
  };
}

export function useBoard(initialGridSize: number = 5, userId: string | null = null) {
  const currentYear = new Date().getFullYear();

  const [board, setBoard] = useState<Board>(() =>
    createEmptyBoard(initialGridSize, currentYear)
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previousMilestones, setPreviousMilestones] = useState<MilestoneType[]>([]);
  const [loadedForUser, setLoadedForUser] = useState<string | null | undefined>(undefined);

  // Fetch board from API when userId changes
  const needsLoad = loadedForUser !== userId;

  useEffect(() => {
    if (!needsLoad) return;

    // If no user, show empty board for guests
    if (!userId) {
      setBoard(createEmptyBoard(initialGridSize, currentYear));
      setLoadedForUser(userId);
      setIsLoaded(true);
      return;
    }

    // Fetch from API for logged-in users
    const fetchBoard = async () => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/board");
        if (res.ok) {
          const data = await res.json();
          setBoard(transformApiBoard(data));
        } else {
          console.error("Failed to fetch board:", res.status);
          setBoard(createEmptyBoard(initialGridSize, currentYear));
        }
      } catch (error) {
        console.error("Failed to fetch board:", error);
        setBoard(createEmptyBoard(initialGridSize, currentYear));
      } finally {
        setLoadedForUser(userId);
        setIsLoaded(true);
        setIsLoading(false);
      }
    };

    fetchBoard();
  }, [needsLoad, userId, currentYear, initialGridSize]);

  // Check for new milestones
  const currentMilestones = useMemo(
    () => checkMilestones(board.goals, board.gridSize),
    [board.goals, board.gridSize]
  );

  // Detect newly completed milestones
  const newMilestones = useMemo(() => {
    const prevLabels = new Set(previousMilestones.map((m) => m.label));
    return currentMilestones.filter((m) => !prevLabels.has(m.label));
  }, [currentMilestones, previousMilestones]);

  // Get goal at position
  const getGoalAtPosition = useCallback(
    (position: number): Goal | undefined => {
      return board.goals.find((g) => g.position === position);
    },
    [board.goals]
  );

  // Add or update a goal
  const upsertGoal = useCallback(
    async (position: number, data: Partial<Goal>) => {
      if (!userId) return; // Guests can't save

      // Optimistic update
      setBoard((prev) => {
        const existingIndex = prev.goals.findIndex((g) => g.position === position);

        if (existingIndex >= 0) {
          const updatedGoals = [...prev.goals];
          updatedGoals[existingIndex] = {
            ...updatedGoals[existingIndex],
            ...data,
          };
          return { ...prev, goals: updatedGoals };
        } else {
          const newGoal: Goal = {
            id: `temp-${position}`,
            boardId: prev.id,
            position,
            title: data.title || "",
            description: data.description,
            progress: data.progress ?? 0,
            iconName: data.iconName,
            imageUrl: data.imageUrl,
            isCompleted: data.isCompleted ?? false,
            completedAt: data.completedAt,
            reflection: data.reflection,
          };
          return { ...prev, goals: [...prev.goals, newGoal] };
        }
      });

      // Save to API
      try {
        const res = await fetch("/api/board/goals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            position,
            title: data.title,
            description: data.description,
            progress: data.progress ?? 0,
          }),
        });

        if (res.ok) {
          const savedGoal = await res.json();
          // Update with server response (includes real ID)
          setBoard((prev) => {
            const updatedGoals = prev.goals.map((g) =>
              g.position === position
                ? {
                    ...g,
                    id: savedGoal.id,
                    boardId: savedGoal.boardId,
                  }
                : g
            );
            return { ...prev, goals: updatedGoals };
          });
        }
      } catch (error) {
        console.error("Failed to save goal:", error);
      }
    },
    [userId]
  );

  // Complete a goal with reflection
  const completeGoal = useCallback(
    async (
      position: number,
      reflection: {
        obstacles: string;
        victories: string;
        notes?: string;
        iconName?: string;
        imageUrl?: string;
      }
    ) => {
      if (!userId) return;

      // Optimistic update
      setBoard((prev) => {
        const goalIndex = prev.goals.findIndex((g) => g.position === position);
        if (goalIndex < 0) return prev;

        const updatedGoals = [...prev.goals];
        updatedGoals[goalIndex] = {
          ...updatedGoals[goalIndex],
          progress: 100,
          isCompleted: true,
          completedAt: new Date(),
          iconName: reflection.iconName || updatedGoals[goalIndex].iconName,
          imageUrl: reflection.imageUrl || updatedGoals[goalIndex].imageUrl,
          reflection: {
            id: `temp-reflection`,
            goalId: updatedGoals[goalIndex].id,
            obstacles: reflection.obstacles,
            victories: reflection.victories,
            notes: reflection.notes,
          },
        };

        return { ...prev, goals: updatedGoals };
      });

      // Update milestone tracking
      setPreviousMilestones(currentMilestones);

      // Save to API
      try {
        const res = await fetch("/api/board/goals/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            position,
            ...reflection,
          }),
        });

        if (res.ok) {
          const completedGoal = await res.json();
          setBoard((prev) => {
            const updatedGoals = prev.goals.map((g) =>
              g.position === position
                ? {
                    ...g,
                    id: completedGoal.id,
                    reflection: completedGoal.reflection,
                  }
                : g
            );
            return { ...prev, goals: updatedGoals };
          });
        }
      } catch (error) {
        console.error("Failed to complete goal:", error);
      }
    },
    [userId, currentMilestones]
  );

  // Delete a goal
  const deleteGoal = useCallback(
    async (position: number) => {
      if (!userId) return;

      // Optimistic update
      setBoard((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.position !== position),
      }));

      // Delete from API
      try {
        await fetch(`/api/board/goals?position=${position}`, {
          method: "DELETE",
        });
      } catch (error) {
        console.error("Failed to delete goal:", error);
      }
    },
    [userId]
  );

  // Update a completed goal (edit reflection, icon, image)
  const updateCompletedGoal = useCallback(
    async (
      position: number,
      data: {
        obstacles?: string;
        victories?: string;
        notes?: string;
        iconName?: string;
        imageUrl?: string;
      }
    ) => {
      if (!userId) return;

      // Optimistic update
      setBoard((prev) => {
        const goalIndex = prev.goals.findIndex((g) => g.position === position);
        if (goalIndex < 0) return prev;

        const updatedGoals = [...prev.goals];
        updatedGoals[goalIndex] = {
          ...updatedGoals[goalIndex],
          iconName: data.iconName ?? updatedGoals[goalIndex].iconName,
          imageUrl: data.imageUrl ?? updatedGoals[goalIndex].imageUrl,
          reflection: {
            id: updatedGoals[goalIndex].reflection?.id || "temp",
            goalId: updatedGoals[goalIndex].id,
            obstacles: data.obstacles ?? updatedGoals[goalIndex].reflection?.obstacles ?? "",
            victories: data.victories ?? updatedGoals[goalIndex].reflection?.victories ?? "",
            notes: data.notes ?? updatedGoals[goalIndex].reflection?.notes,
          },
        };

        return { ...prev, goals: updatedGoals };
      });

      // Save to API
      try {
        const res = await fetch(`/api/board/goals/${position}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            iconName: data.iconName,
            imageUrl: data.imageUrl,
            reflection: {
              obstacles: data.obstacles,
              victories: data.victories,
              notes: data.notes,
            },
          }),
        });

        if (res.ok) {
          const updatedGoal = await res.json();
          setBoard((prev) => {
            const updatedGoals = prev.goals.map((g) =>
              g.position === position
                ? {
                    ...g,
                    iconName: updatedGoal.iconName,
                    imageUrl: updatedGoal.imageUrl,
                    reflection: updatedGoal.reflection,
                  }
                : g
            );
            return { ...prev, goals: updatedGoals };
          });
        }
      } catch (error) {
        console.error("Failed to update completed goal:", error);
      }
    },
    [userId]
  );

  // Update grid size (local only for now)
  const setGridSize = useCallback((size: number) => {
    setBoard((prev) => {
      const maxPosition = size * size;
      const filteredGoals = prev.goals.filter((g) => g.position < maxPosition);
      return { ...prev, gridSize: size, goals: filteredGoals };
    });
  }, []);

  // Update board title (local only for now)
  const setTitle = useCallback((title: string) => {
    setBoard((prev) => ({ ...prev, title }));
  }, []);

  // Acknowledge milestone (clear new milestone notification)
  const acknowledgeMilestones = useCallback(() => {
    setPreviousMilestones(currentMilestones);
  }, [currentMilestones]);

  // Add a mini-goal to a goal
  const addMiniGoal = useCallback(
    async (position: number, title: string, percentage: number) => {
      if (!userId) return;

      try {
        const res = await fetch(`/api/board/goals/${position}/mini-goals`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, percentage }),
        });

        if (res.ok) {
          const newMiniGoal = await res.json();
          setBoard((prev) => {
            const updatedGoals = prev.goals.map((g) =>
              g.position === position
                ? { ...g, miniGoals: [...(g.miniGoals || []), newMiniGoal] }
                : g
            );
            return { ...prev, goals: updatedGoals };
          });
        }
      } catch (error) {
        console.error("Failed to add mini-goal:", error);
      }
    },
    [userId]
  );

  // Toggle mini-goal completion
  const toggleMiniGoal = useCallback(
    async (position: number, miniGoalId: string, isComplete: boolean) => {
      if (!userId) return;

      // Optimistic update
      setBoard((prev) => {
        const goalIndex = prev.goals.findIndex((g) => g.position === position);
        if (goalIndex < 0) return prev;

        const goal = prev.goals[goalIndex];
        const updatedMiniGoals = (goal.miniGoals || []).map((mg) =>
          mg.id === miniGoalId ? { ...mg, isComplete } : mg
        );
        const newProgress = updatedMiniGoals
          .filter((mg) => mg.isComplete)
          .reduce((sum, mg) => sum + mg.percentage, 0);

        const updatedGoals = [...prev.goals];
        updatedGoals[goalIndex] = {
          ...goal,
          miniGoals: updatedMiniGoals,
          progress: newProgress,
        };

        return { ...prev, goals: updatedGoals };
      });

      try {
        const res = await fetch(`/api/board/goals/${position}/mini-goals`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: miniGoalId, isComplete }),
        });

        if (res.ok) {
          const { goalProgress } = await res.json();
          // Update with server-confirmed progress
          setBoard((prev) => {
            const updatedGoals = prev.goals.map((g) =>
              g.position === position ? { ...g, progress: goalProgress } : g
            );
            return { ...prev, goals: updatedGoals };
          });
        }
      } catch (error) {
        console.error("Failed to toggle mini-goal:", error);
      }
    },
    [userId]
  );

  // Delete a mini-goal
  const deleteMiniGoal = useCallback(
    async (position: number, miniGoalId: string) => {
      if (!userId) return;

      // Optimistic update
      setBoard((prev) => {
        const goalIndex = prev.goals.findIndex((g) => g.position === position);
        if (goalIndex < 0) return prev;

        const goal = prev.goals[goalIndex];
        const updatedMiniGoals = (goal.miniGoals || []).filter(
          (mg) => mg.id !== miniGoalId
        );
        const newProgress = updatedMiniGoals
          .filter((mg) => mg.isComplete)
          .reduce((sum, mg) => sum + mg.percentage, 0);

        const updatedGoals = [...prev.goals];
        updatedGoals[goalIndex] = {
          ...goal,
          miniGoals: updatedMiniGoals,
          progress: newProgress,
        };

        return { ...prev, goals: updatedGoals };
      });

      try {
        await fetch(`/api/board/goals/${position}/mini-goals?id=${miniGoalId}`, {
          method: "DELETE",
        });
      } catch (error) {
        console.error("Failed to delete mini-goal:", error);
      }
    },
    [userId]
  );

  // Update a mini-goal (title and/or percentage)
  const updateMiniGoal = useCallback(
    async (position: number, miniGoalId: string, updates: { title?: string; percentage?: number }) => {
      if (!userId) return;

      // Optimistic update
      setBoard((prev) => {
        const goalIndex = prev.goals.findIndex((g) => g.position === position);
        if (goalIndex < 0) return prev;

        const goal = prev.goals[goalIndex];
        const updatedMiniGoals = (goal.miniGoals || []).map((mg) =>
          mg.id === miniGoalId ? { ...mg, ...updates } : mg
        );
        const newProgress = updatedMiniGoals
          .filter((mg) => mg.isComplete)
          .reduce((sum, mg) => sum + mg.percentage, 0);

        const updatedGoals = [...prev.goals];
        updatedGoals[goalIndex] = {
          ...goal,
          miniGoals: updatedMiniGoals,
          progress: newProgress,
        };

        return { ...prev, goals: updatedGoals };
      });

      try {
        const res = await fetch(`/api/board/goals/${position}/mini-goals`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: miniGoalId, ...updates }),
        });

        if (res.ok) {
          const { goalProgress } = await res.json();
          // Update with server-confirmed progress
          setBoard((prev) => {
            const updatedGoals = prev.goals.map((g) =>
              g.position === position ? { ...g, progress: goalProgress } : g
            );
            return { ...prev, goals: updatedGoals };
          });
        }
      } catch (error) {
        console.error("Failed to update mini-goal:", error);
      }
    },
    [userId]
  );

  // Get completion stats
  const stats = useMemo(() => {
    const total = board.gridSize * board.gridSize;
    const completed = board.goals.filter((g) => g.isCompleted).length;
    const inProgress = board.goals.filter((g) => g.progress > 0 && !g.isCompleted).length;
    const notStarted = total - completed - inProgress;
    const overallProgress = board.goals.reduce((sum, g) => sum + g.progress, 0) / total;

    return {
      total,
      completed,
      inProgress,
      notStarted,
      overallProgress: Math.round(overallProgress),
    };
  }, [board]);

  return {
    board,
    goals: board.goals,
    gridSize: board.gridSize,
    title: board.title,
    year: board.year,
    stats,
    isLoaded,
    isLoading,
    currentMilestones,
    newMilestones,
    getGoalAtPosition,
    upsertGoal,
    completeGoal,
    updateCompletedGoal,
    deleteGoal,
    setGridSize,
    setTitle,
    acknowledgeMilestones,
    addMiniGoal,
    toggleMiniGoal,
    deleteMiniGoal,
    updateMiniGoal,
  };
}
