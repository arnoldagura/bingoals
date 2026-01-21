"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import { AnimatePresence } from "framer-motion";
import { Header } from "./header";
import { BingoGrid } from "./bingo/bingo-grid";
import { GoalModal } from "./modals/goal-modal";
import { JourneyModal } from "./modals/journey-modal";
import { Confetti, MilestoneBanner } from "./celebration/confetti";
import { VisionBoard } from "./vision-board/vision-board";
import { ExportTools } from "./export/export-tools";
import { NarrativeDisplay } from "./narrative/narrative-display";
import { useBoard } from "@/hooks/use-board";
import { useNarrative } from "@/hooks/use-narrative";
import { ViewMode } from "@/types";

export function Dashboard() {
  const { data: session } = useSession();
  const userId = session?.user?.id ?? null;

  const {
    goals,
    gridSize,
    title,
    year,
    stats,
    currentMilestones,
    newMilestones,
    getGoalAtPosition,
    upsertGoal,
    completeGoal,
    updateCompletedGoal,
    deleteGoal,
    acknowledgeMilestones,
    addMiniGoal,
    toggleMiniGoal,
    deleteMiniGoal,
    updateMiniGoal,
  } = useBoard(5, userId);

  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedPosition, setSelectedPosition] = useState<number | null>(null);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isJourneyModalOpen, setIsJourneyModalOpen] = useState(false);
  const [isEditingJourney, setIsEditingJourney] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [milestoneBanner, setMilestoneBanner] = useState<string | null>(null);
  const [isNarrativeOpen, setIsNarrativeOpen] = useState(false);

  const boardRef = useRef<HTMLDivElement>(null);

  // AI Narrative
  const {
    narrative,
    isLoading: isNarrativeLoading,
    error: narrativeError,
    generateNarrative,
    clearNarrative,
  } = useNarrative();

  // Handle new milestone celebrations
  // useEffect(() => {
  //   if (newMilestones.length > 0) {
  //     const milestone = newMilestones[0];
  //     setShowConfetti(true);
  //     setMilestoneBanner(milestone.label);
  //   }
  // }, [newMilestones]);

  const selectedGoal = selectedPosition !== null
    ? getGoalAtPosition(selectedPosition)
    : null;

  const handleCellClick = useCallback((position: number) => {
    setSelectedPosition(position);
    const goal = getGoalAtPosition(position);

    if (!goal?.title) {
      // Empty cell - open goal modal to add new goal
      setIsGoalModalOpen(true);
    } else if (goal.isCompleted) {
      // Completed goal - just view (could add detail modal later)
      setIsGoalModalOpen(true);
    } else {
      // In progress goal - open edit modal
      setIsGoalModalOpen(true);
    }
  }, [getGoalAtPosition]);

  const handleGoalSave = useCallback(
    (data: { title: string; description?: string; progress: number }) => {
      if (selectedPosition === null) return;

      const existingGoal = getGoalAtPosition(selectedPosition);

      // Check if progress just hit 100%
      if (data.progress === 100 && !existingGoal?.isCompleted) {
        // Save the goal first, then open journey modal
        upsertGoal(selectedPosition, data);
        setIsGoalModalOpen(false);
        setIsJourneyModalOpen(true);
      } else {
        upsertGoal(selectedPosition, data);
        setIsGoalModalOpen(false);
        setSelectedPosition(null);
      }
    },
    [selectedPosition, getGoalAtPosition, upsertGoal]
  );

  const handleJourneySave = useCallback(
    (reflection: {
      obstacles: string;
      victories: string;
      notes?: string;
      iconName?: string;
      imageUrl?: string;
    }) => {
      if (selectedPosition === null) return;

      if (isEditingJourney) {
        // Editing an existing completed goal
        updateCompletedGoal(selectedPosition, reflection);
      } else {
        // Completing a goal for the first time
        completeGoal(selectedPosition, reflection);
        // Trigger celebration only for new completions
        setShowConfetti(true);
      }

      setIsJourneyModalOpen(false);
      setIsEditingJourney(false);
      setSelectedPosition(null);
    },
    [selectedPosition, completeGoal, updateCompletedGoal, isEditingJourney]
  );

  const handleEditJourney = useCallback(() => {
    setIsGoalModalOpen(false);
    setIsEditingJourney(true);
    setIsJourneyModalOpen(true);
  }, []);

  const handleGoalDelete = useCallback(() => {
    if (selectedPosition === null) return;
    deleteGoal(selectedPosition);
    setIsGoalModalOpen(false);
    setSelectedPosition(null);
  }, [selectedPosition, deleteGoal]);

  const handleTriggerCompletion = useCallback(() => {
    setIsGoalModalOpen(false);
    setIsJourneyModalOpen(true);
  }, []);

  const closeMilestoneBanner = useCallback(() => {
    setMilestoneBanner(null);
    acknowledgeMilestones();
  }, [acknowledgeMilestones]);

  const handleNarrativeOpen = useCallback(() => {
    setIsNarrativeOpen(true);
    if (!narrative) {
      generateNarrative(goals, year);
    }
  }, [narrative, generateNarrative, goals, year]);

  const handleNarrativeRegenerate = useCallback(() => {
    generateNarrative(goals, year);
  }, [generateNarrative, goals, year]);

  // Mini-goal handlers
  const handleAddMiniGoal = useCallback(
    async (title: string, percentage: number) => {
      if (selectedPosition === null) return;
      await addMiniGoal(selectedPosition, title, percentage);
    },
    [selectedPosition, addMiniGoal]
  );

  const handleToggleMiniGoal = useCallback(
    async (id: string, isComplete: boolean) => {
      if (selectedPosition === null) return;
      await toggleMiniGoal(selectedPosition, id, isComplete);
    },
    [selectedPosition, toggleMiniGoal]
  );

  const handleDeleteMiniGoal = useCallback(
    async (id: string) => {
      if (selectedPosition === null) return;
      await deleteMiniGoal(selectedPosition, id);
    },
    [selectedPosition, deleteMiniGoal]
  );

  const handleUpdateMiniGoal = useCallback(
    async (id: string, updates: { title?: string; percentage?: number }) => {
      if (selectedPosition === null) return;
      await updateMiniGoal(selectedPosition, id, updates);
    },
    [selectedPosition, updateMiniGoal]
  );

  return (
    <div className="min-h-screen noise-bg">
      {/* Celebrations */}
      <Confetti isActive={showConfetti} onComplete={() => setShowConfetti(false)} />
      <MilestoneBanner
        message={milestoneBanner || ""}
        isVisible={!!milestoneBanner}
        onClose={closeMilestoneBanner}
      />

      {/* Header */}
      <Header
        title={title}
        year={year}
        viewMode={viewMode}
        stats={{
          completed: stats.completed,
          total: stats.total,
          overallProgress: stats.overallProgress,
        }}
        onViewModeChange={setViewMode}
        onExportClick={() => setIsExportOpen(true)}
        onNarrativeClick={handleNarrativeOpen}
      />

      {/* Main Content */}
      <main className="relative z-10 pb-20">
        <AnimatePresence mode="wait">
          {viewMode === "grid" ? (
            <div ref={boardRef as React.RefObject<HTMLDivElement>} key="grid">
              <BingoGrid
                goals={goals}
                gridSize={gridSize}
                onCellClick={handleCellClick}
                completedMilestones={currentMilestones}
                exportMode={isExporting}
              />
            </div>
          ) : (
            <div ref={boardRef as React.RefObject<HTMLDivElement>} key="vision">
              <VisionBoard goals={goals} title={title} year={year} />
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <GoalModal
        goal={selectedGoal || null}
        position={selectedPosition ?? 0}
        isOpen={isGoalModalOpen}
        onClose={() => {
          setIsGoalModalOpen(false);
          setSelectedPosition(null);
        }}
        onSave={handleGoalSave}
        onDelete={selectedGoal?.title ? handleGoalDelete : undefined}
        onComplete={
          selectedGoal && selectedGoal.progress >= 95 && !selectedGoal.isCompleted
            ? handleTriggerCompletion
            : undefined
        }
        onEditJourney={selectedGoal?.isCompleted ? handleEditJourney : undefined}
        onAddMiniGoal={handleAddMiniGoal}
        onToggleMiniGoal={handleToggleMiniGoal}
        onDeleteMiniGoal={handleDeleteMiniGoal}
        onUpdateMiniGoal={handleUpdateMiniGoal}
      />

      <JourneyModal
        goal={selectedGoal || null}
        isOpen={isJourneyModalOpen}
        isEditing={isEditingJourney}
        onClose={() => {
          setIsJourneyModalOpen(false);
          setIsEditingJourney(false);
          setSelectedPosition(null);
        }}
        onSave={handleJourneySave}
      />

      <ExportTools
        targetRef={boardRef}
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        title="Export Your Board"
        onExportStart={() => setIsExporting(true)}
        onExportEnd={() => setIsExporting(false)}
      />

      <NarrativeDisplay
        isOpen={isNarrativeOpen}
        onClose={() => setIsNarrativeOpen(false)}
        narrative={narrative}
        isLoading={isNarrativeLoading}
        error={narrativeError}
        onRegenerate={handleNarrativeRegenerate}
        year={year}
      />
    </div>
  );
}
