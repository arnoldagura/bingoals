"use client";

import { useState, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { BingoGrid } from "@/components/bingo/bingo-grid";
import { GoalModal } from "@/components/modals/goal-modal";
import { JourneyModal } from "@/components/modals/journey-modal";
import { Confetti, MilestoneBanner } from "@/components/celebration/confetti";
import { VisionBoard } from "@/components/vision-board/vision-board";
import { ExportTools } from "@/components/export/export-tools";
import { NarrativeDisplay } from "@/components/narrative/narrative-display";
import { YearReview } from "@/components/year-review/year-review";
import { BoardHeader } from "@/components/board-header";
import { useBoard } from "@/hooks/use-board";
import { useNarrative } from "@/hooks/use-narrative";
import { ViewMode } from "@/types";

interface BoardPageClientProps {
  boardId: string;
}

export function BoardPageClient({ boardId }: BoardPageClientProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const userId = session?.user?.id ?? null;

  const {
    goals,
    gridSize,
    title,
    year,
    stats,
    currentMilestones,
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
  } = useBoard(5, userId, boardId);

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
  } = useNarrative();

  const selectedGoal = selectedPosition !== null
    ? getGoalAtPosition(selectedPosition)
    : null;

  const handleCellClick = useCallback((position: number) => {
    setSelectedPosition(position);
    setIsGoalModalOpen(true);
  }, []);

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

  if (status === "loading") {
    return (
      <div className="min-h-screen noise-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session?.user) {
    router.push("/login");
    return null;
  }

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
      <BoardHeader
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
        onNarrativeClick={handleYearReviewOpen}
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
