"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { Goal, Board, MilestoneType } from "@/types";
import { checkMilestones } from "@/components/bingo/bingo-grid";

function createEmptyBoard(gridSize: number, year: number): Board {
  return {
    id: "",
    userId: "",
    year,
    title: `${year} Goals`,
    gridSize,
    graceSquareTitle: "Grace",
    isDefault: false,
    goals: [],
  };
}

function transformApiBoard(apiBoard: Record<string, unknown>): Board {
  return {
    id: apiBoard.id as string,
    userId: apiBoard.userId as string,
    year: apiBoard.year as number,
    title: apiBoard.title as string,
    gridSize: apiBoard.gridSize as number,
    graceSquareTitle: (apiBoard.graceSquareTitle as string) || "Grace",
    isDefault: (apiBoard.isDefault as boolean) || false,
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
      isGraceSquare: (g.isGraceSquare as boolean) || false,
      completedAt: g.completedAt ? new Date(g.completedAt as string) : undefined,
      reflection: g.reflection as Goal["reflection"],
      miniGoals: (g.miniGoals as Goal["miniGoals"]) || [],
    })),
  };
}

export function useBoard(
  initialGridSize: number = 5,
  userId: string | null = null,
  boardId: string | null = null
) {
  const currentYear = new Date().getFullYear();

  const [board, setBoard] = useState<Board>(() =>
    createEmptyBoard(initialGridSize, currentYear)
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previousMilestones, setPreviousMilestones] = useState<MilestoneType[]>([]);
  const [loadedBoardId, setLoadedBoardId] = useState<string | null | undefined>(undefined);

  const needsLoad = loadedBoardId !== boardId;

  useEffect(() => {
    if (!needsLoad) return;

    if (!userId) {
      setBoard(createEmptyBoard(initialGridSize, currentYear));
      setLoadedBoardId(boardId);
      setIsLoaded(true);
      return;
    }

    const fetchBoard = async () => {
      setIsLoading(true);
      try {
        const url = boardId ? `/api/board?boardId=${boardId}` : "/api/board";
        const res = await fetch(url);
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
        setLoadedBoardId(boardId);
        setIsLoaded(true);
        setIsLoading(false);
      }
    };

    fetchBoard();
  }, [needsLoad, userId, boardId, currentYear, initialGridSize]);

  const currentMilestones = useMemo(
    () => checkMilestones(board.goals, board.gridSize),
    [board.goals, board.gridSize]
  );

  const newMilestones = useMemo(() => {
    const prevLabels = new Set(previousMilestones.map((m) => m.label));
    return currentMilestones.filter((m) => !prevLabels.has(m.label));
  }, [currentMilestones, previousMilestones]);

  const getGoalAtPosition = useCallback(
    (position: number): Goal | undefined => {
      return board.goals.find((g) => g.position === position);
    },
    [board.goals]
  );

  const upsertGoal = useCallback(
    async (position: number, data: Partial<Goal>) => {
      if (!userId) return;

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
            isGraceSquare: data.isGraceSquare ?? false,
            completedAt: data.completedAt,
            reflection: data.reflection,
          };
          return { ...prev, goals: [...prev.goals, newGoal] };
        }
      });

      try {
        const res = await fetch("/api/board/goals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            position,
            title: data.title,
            description: data.description,
            progress: data.progress ?? 0,
            boardId: board.id,
          }),
        });

        if (res.ok) {
          const savedGoal = await res.json();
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
    [userId, board.id]
  );

  const completeGoal = useCallback(
    async (
      position: number,
      reflection: {
        obstacles: string;
        victories: string;
        notes?: string;
        iconName?: string;
        imageUrl?: string;
        reflectionPrompt?: string;
        reflectionAnswer?: string;
      }
    ) => {
      if (!userId) return;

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
            reflectionPrompt: reflection.reflectionPrompt,
            reflectionAnswer: reflection.reflectionAnswer,
          },
        };

        return { ...prev, goals: updatedGoals };
      });

      setPreviousMilestones(currentMilestones);

      try {
        const res = await fetch("/api/board/goals/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            position,
            ...reflection,
            boardId: board.id,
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
    [userId, board.id, currentMilestones]
  );

  const deleteGoal = useCallback(
    async (position: number) => {
      if (!userId) return;

      setBoard((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.position !== position),
      }));

      try {
        await fetch(`/api/board/goals?position=${position}&boardId=${board.id}`, {
          method: "DELETE",
        });
      } catch (error) {
        console.error("Failed to delete goal:", error);
      }
    },
    [userId, board.id]
  );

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
    [userId, board.id]
  );

  const setGridSize = useCallback((size: number) => {
    setBoard((prev) => {
      const maxPosition = size * size;
      const filteredGoals = prev.goals.filter((g) => g.position < maxPosition);
      return { ...prev, gridSize: size, goals: filteredGoals };
    });
  }, []);

  const setTitle = useCallback((title: string) => {
    setBoard((prev) => ({ ...prev, title }));
  }, []);

  const acknowledgeMilestones = useCallback(() => {
    setPreviousMilestones(currentMilestones);
  }, [currentMilestones]);

  const addMiniGoal = useCallback(
    async (position: number, title: string, percentage: number) => {
      if (!userId) return;

      try {
        const res = await fetch(`/api/board/goals/${position}/mini-goals`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, percentage, boardId: board.id }),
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
    [userId, board.id]
  );

  const toggleMiniGoal = useCallback(
    async (position: number, miniGoalId: string, isComplete: boolean) => {
      if (!userId) return;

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
          body: JSON.stringify({ id: miniGoalId, isComplete, boardId: board.id }),
        });

        if (res.ok) {
          const { goalProgress } = await res.json();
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
    [userId, board.id]
  );

  const deleteMiniGoal = useCallback(
    async (position: number, miniGoalId: string) => {
      if (!userId) return;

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
        await fetch(`/api/board/goals/${position}/mini-goals?id=${miniGoalId}&boardId=${board.id}`, {
          method: "DELETE",
        });
      } catch (error) {
        console.error("Failed to delete mini-goal:", error);
      }
    },
    [userId, board.id]
  );

  const updateMiniGoal = useCallback(
    async (position: number, miniGoalId: string, updates: { title?: string; percentage?: number }) => {
      if (!userId) return;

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
          body: JSON.stringify({ id: miniGoalId, ...updates, boardId: board.id }),
        });

        if (res.ok) {
          const { goalProgress } = await res.json();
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
    [userId, board.id]
  );

  const stats = useMemo(() => {
    // Exclude grace square from stats
    const regularGoals = board.goals.filter((g) => !g.isGraceSquare);
    const total = regularGoals.length > 0 ? regularGoals.length : board.gridSize * board.gridSize - 1;
    const completed = regularGoals.filter((g) => g.isCompleted).length;
    const inProgress = regularGoals.filter((g) => g.progress > 0 && !g.isCompleted).length;
    const notStarted = total - completed - inProgress;
    const overallProgress = total > 0
      ? regularGoals.reduce((sum, g) => sum + g.progress, 0) / total
      : 0;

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
