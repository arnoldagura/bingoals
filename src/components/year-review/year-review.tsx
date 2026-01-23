"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Trophy,
  Gem,
  Target,
  Sparkles,
  X,
  Download,
} from "lucide-react";
import { Goal } from "@/types";
import { cn } from "@/lib/utils";

interface YearReviewProps {
  isOpen: boolean;
  onClose: () => void;
  goals: Goal[];
  year: number;
  narrative?: string | null;
}

export function YearReview({
  isOpen,
  onClose,
  goals,
  year,
  narrative,
}: YearReviewProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const completedGoals = goals.filter((g) => g.isCompleted && !g.isGraceSquare);
  const totalGems = goals.reduce(
    (sum, g) => sum + (g.miniGoals?.length || 0),
    0
  );
  const completedGems = goals.reduce(
    (sum, g) =>
      sum + (g.miniGoals?.filter((mg) => mg.isComplete).length || 0),
    0
  );

  // Slides: Intro stats, then each completed goal, then AI narrative
  const slides = [
    { type: "intro" as const },
    ...completedGoals.map((g) => ({ type: "goal" as const, goal: g })),
    ...(narrative ? [{ type: "narrative" as const }] : []),
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const currentSlideData = slides[currentSlide];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg p-0 bg-transparent border-none shadow-none overflow-hidden">
        <div className="relative bg-linear-to-br from-amber-50 to-amber-100 dark:from-amber-950 dark:to-amber-900 rounded-2xl overflow-hidden shadow-2xl">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-20 p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>

          {/* Slide content */}
          <div className="relative min-h-[500px] flex flex-col">
            <AnimatePresence mode="wait">
              {currentSlideData.type === "intro" && (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex-1 flex flex-col items-center justify-center p-8 text-center"
                >
                  <Sparkles className="w-16 h-16 text-amber-500 mb-4" />
                  <h2 className="text-3xl font-bold text-amber-900 dark:text-amber-100 mb-2">
                    Your Progress So Far
                  </h2>
                  <p className="text-amber-700 dark:text-amber-300 mb-8">{year}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-6 w-full max-w-sm">
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 rounded-full bg-amber-500/20 flex items-center justify-center mb-2">
                        <Trophy className="w-7 h-7 text-amber-600" />
                      </div>
                      <span className="text-2xl font-bold text-amber-900 dark:text-amber-100">
                        {completedGoals.length}
                      </span>
                      <span className="text-xs text-amber-600 dark:text-amber-400">Goals Done</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 rounded-full bg-amber-500/20 flex items-center justify-center mb-2">
                        <Gem className="w-7 h-7 text-amber-600" />
                      </div>
                      <span className="text-2xl font-bold text-amber-900 dark:text-amber-100">
                        {completedGems}
                      </span>
                      <span className="text-xs text-amber-600 dark:text-amber-400">Gems Earned</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 rounded-full bg-amber-500/20 flex items-center justify-center mb-2">
                        <Target className="w-7 h-7 text-amber-600" />
                      </div>
                      <span className="text-2xl font-bold text-amber-900 dark:text-amber-100">
                        {goals.length}
                      </span>
                      <span className="text-xs text-amber-600 dark:text-amber-400">Total Goals</span>
                    </div>
                  </div>

                  {completedGoals.length > 0 && (
                    <p className="mt-8 text-sm text-amber-600 dark:text-amber-400">
                      Swipe to see your Goal-den Moments
                    </p>
                  )}
                </motion.div>
              )}

              {currentSlideData.type === "goal" && currentSlideData.goal && (
                <motion.div
                  key={`goal-${currentSlideData.goal.id}`}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  className="flex-1 flex flex-col"
                >
                  {/* Goal image or icon */}
                  {currentSlideData.goal.imageUrl ? (
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={currentSlideData.goal.imageUrl}
                        alt={currentSlideData.goal.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4">
                        <h3 className="text-xl font-bold text-white drop-shadow-md">
                          {currentSlideData.goal.title}
                        </h3>
                      </div>
                    </div>
                  ) : (
                    <div className="h-64 bg-linear-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                      <div className="text-center">
                        <Trophy className="w-16 h-16 text-white/80 mx-auto mb-2" />
                        <h3 className="text-xl font-bold text-white px-4">
                          {currentSlideData.goal.title}
                        </h3>
                      </div>
                    </div>
                  )}

                  {/* Goal-den Moment */}
                  <div className="flex-1 p-6 bg-white dark:bg-amber-950">
                    {currentSlideData.goal.reflection?.reflectionPrompt &&
                    currentSlideData.goal.reflection?.reflectionAnswer ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                          <Sparkles className="w-4 h-4" />
                          <span className="text-xs font-medium uppercase tracking-wide">
                            Goal-den Moment
                          </span>
                        </div>
                        <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                          {currentSlideData.goal.reflection.reflectionPrompt}
                        </p>
                        <p className="text-foreground italic">
                          &ldquo;{currentSlideData.goal.reflection.reflectionAnswer}&rdquo;
                        </p>
                      </div>
                    ) : currentSlideData.goal.reflection ? (
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs font-medium text-amber-600 dark:text-amber-400 uppercase mb-1">
                            Victories
                          </p>
                          <p className="text-sm text-foreground">
                            {currentSlideData.goal.reflection.victories}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center">
                        Goal completed!
                      </p>
                    )}
                  </div>
                </motion.div>
              )}

              {currentSlideData.type === "narrative" && narrative && (
                <motion.div
                  key="narrative"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex-1 flex flex-col items-center p-8"
                >
                  <Sparkles className="w-10 h-10 text-amber-500 mb-4" />
                  <h3 className="text-lg font-bold text-amber-900 dark:text-amber-100 mb-4">
                    Your Story
                  </h3>
                  <div className="flex-1 overflow-y-auto">
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                      {narrative.slice(0, 500)}
                      {narrative.length > 500 && "..."}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation */}
            <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4 px-4">
              <button
                onClick={prevSlide}
                className="p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors disabled:opacity-50"
                disabled={slides.length <= 1}
              >
                <ChevronLeft className="w-5 h-5 text-white" />
              </button>

              {/* Dots */}
              <div className="flex gap-1.5">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all",
                      i === currentSlide
                        ? "bg-amber-500 w-4"
                        : "bg-amber-300/50 hover:bg-amber-300"
                    )}
                  />
                ))}
              </div>

              <button
                onClick={nextSlide}
                className="p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors disabled:opacity-50"
                disabled={slides.length <= 1}
              >
                <ChevronRight className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
