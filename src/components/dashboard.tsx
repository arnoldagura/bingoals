"use client";

import { useState, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Target, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "./header";
import { BingoGrid } from "./bingo/bingo-grid";
import { GoalModal } from "./modals/goal-modal";
import { JourneyModal } from "./modals/journey-modal";
import { Confetti, MilestoneBanner } from "./celebration/confetti";
import { VisionBoard } from "./vision-board/vision-board";
import { ExportTools } from "./export/export-tools";
import { NarrativeDisplay } from "./narrative/narrative-display";
import { YearReview } from "./year-review/year-review";
import { useBoard } from "@/hooks/use-board";
import { useBoards } from "@/hooks/use-boards";
import { useNarrative } from "@/hooks/use-narrative";
import { ViewMode } from "@/types";

export function Dashboard() {
  const { data: session } = useSession();
  const userId = session?.user?.id ?? null;

  const {
    boards,
    activeBoardId,
    isLoading: isBoardsLoading,
    createBoard,
    deleteBoard,
    renameBoard,
    setDefaultBoard,
    switchBoard,
  } = useBoards(userId ?? undefined);

  const [isCreatingBoard, setIsCreatingBoard] = useState(false);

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
  } = useBoard(5, userId, activeBoardId);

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
  const [isYearReviewOpen, setIsYearReviewOpen] = useState(false);

  const boardRef = useRef<HTMLDivElement>(null);

  const {
    narrative,
    isLoading: isNarrativeLoading,
    error: narrativeError,
    generateNarrative,
    clearNarrative,
  } = useNarrative();

  const selectedGoal = selectedPosition !== null
    ? getGoalAtPosition(selectedPosition)
    : null;

  const handleCellClick = useCallback((position: number) => {
    setSelectedPosition(position);
    const goal = getGoalAtPosition(position);

    if (!goal?.title) {
      setIsGoalModalOpen(true);
    } else if (goal.isCompleted) {
      setIsGoalModalOpen(true);
    } else {
      setIsGoalModalOpen(true);
    }
  }, [getGoalAtPosition]);

  const handleGoalSave = useCallback(
    (data: { title: string; description?: string; progress: number }) => {
      if (selectedPosition === null) return;

      const existingGoal = getGoalAtPosition(selectedPosition);

      if (data.progress === 100 && !existingGoal?.isCompleted) {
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
      reflectionPrompt?: string;
      reflectionAnswer?: string;
    }) => {
      if (selectedPosition === null) return;

      if (isEditingJourney) {
        updateCompletedGoal(selectedPosition, reflection);
      } else {
        completeGoal(selectedPosition, reflection);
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

  const handleYearReviewOpen = useCallback(() => {
    setIsYearReviewOpen(true);
    if (!narrative) {
      generateNarrative(goals, year);
    }
  }, [narrative, generateNarrative, goals, year]);

  const handleNarrativeRegenerate = useCallback(() => {
    generateNarrative(goals, year);
  }, [generateNarrative, goals, year]);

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
        boards={boards}
        activeBoardId={activeBoardId}
        onViewModeChange={setViewMode}
        onExportClick={() => setIsExportOpen(true)}
        onNarrativeClick={handleYearReviewOpen}
        onSelectBoard={switchBoard}
        onCreateBoard={createBoard}
        onRenameBoard={renameBoard}
        onDeleteBoard={deleteBoard}
        onSetDefaultBoard={setDefaultBoard}
      />

      {/* Main Content */}
      <main className="relative z-10 pb-20">
        {/* Empty State - No boards yet */}
        {userId && boards.length === 0 && !isBoardsLoading ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center min-h-[60vh] px-4"
          >
            <div className="max-w-md w-full text-center space-y-8">
              {/* Icon */}
              <div className="mx-auto w-20 h-20 rounded-2xl bg-linear-to-br from-neutral-100 to-neutral-200 flex items-center justify-center">
                <Target className="w-10 h-10 text-neutral-400" />
              </div>

              {/* Text */}
              <div className="space-y-3">
                <h2 className="text-2xl font-semibold text-neutral-900">
                  Create Your First Board
                </h2>
                <p className="text-neutral-500 leading-relaxed">
                  Start tracking your goals with a beautiful bingo-style board.
                  Create boards for different areas of your life — career, health, personal growth, and more.
                </p>
              </div>

              {/* CTA Button */}
              <Button
                size="lg"
                onClick={async () => {
                  setIsCreatingBoard(true);
                  await createBoard("My Goals");
                  setIsCreatingBoard(false);
                }}
                disabled={isCreatingBoard}
                className="gap-2 px-8 py-6 text-base bg-neutral-900 hover:bg-neutral-800"
              >
                {isCreatingBoard ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    Create Board
                  </>
                )}
              </Button>

              {/* Features hint */}
              <div className="pt-4 flex items-center justify-center gap-6 text-sm text-neutral-400">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Track progress
                </span>
                <span className="flex items-center gap-1.5">
                  <Target className="w-4 h-4" />
                  Set mini-goals
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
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
        )}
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

      <YearReview
        isOpen={isYearReviewOpen}
        onClose={() => setIsYearReviewOpen(false)}
        goals={goals}
        year={year}
        narrative={narrative}
      />
    </div>
  );
}
