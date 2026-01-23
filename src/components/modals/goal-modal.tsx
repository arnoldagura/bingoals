"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Target, Trash2, Save, Pencil, Check, X, Gem, Sparkles } from "lucide-react";
import { Goal, MiniGoal } from "@/types";

interface GoalModalProps {
  goal: Goal | null;
  position: number;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { title: string; description?: string; progress: number }) => void;
  onDelete?: () => void;
  onComplete?: () => void;
  onEditJourney?: () => void;
  onAddMiniGoal?: (title: string, percentage: number) => Promise<void>;
  onToggleMiniGoal?: (id: string, isComplete: boolean) => Promise<void>;
  onDeleteMiniGoal?: (id: string) => Promise<void>;
  onUpdateMiniGoal?: (id: string, updates: { title?: string; percentage?: number }) => Promise<void>;
}

export function GoalModal({
  goal,
  position,
  isOpen,
  onClose,
  onSave,
  onDelete,
  onComplete,
  onEditJourney,
  onAddMiniGoal,
  onToggleMiniGoal,
  onDeleteMiniGoal,
  onUpdateMiniGoal,
}: GoalModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [newMiniGoalTitle, setNewMiniGoalTitle] = useState("");
  const [newMiniGoalPercentage, setNewMiniGoalPercentage] = useState<string>("");
  const [isAddingMiniGoal, setIsAddingMiniGoal] = useState(false);
  const [editingMiniGoalId, setEditingMiniGoalId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingPercentage, setEditingPercentage] = useState<string>("");

  useEffect(() => {
    if (goal) {
      setTitle(goal.title);
      setDescription(goal.description || "");
    } else {
      setTitle("");
      setDescription("");
    }
    setNewMiniGoalTitle("");
    setNewMiniGoalPercentage("");
    setIsAddingMiniGoal(false);
    setEditingMiniGoalId(null);
    setEditingTitle("");
    setEditingPercentage("");
  }, [goal, isOpen]);

  const handleSave = () => {
    if (!title.trim()) return;
    const progress = calculateProgress();
    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      progress,
    });
  };

  const handleAddMiniGoal = async () => {
    if (!newMiniGoalTitle.trim() || !newMiniGoalPercentage || !onAddMiniGoal) return;

    const percentage = parseInt(newMiniGoalPercentage, 10);
    if (isNaN(percentage) || percentage < 1 || percentage > 100) return;

    await onAddMiniGoal(newMiniGoalTitle.trim(), percentage);
    setNewMiniGoalTitle("");
    setNewMiniGoalPercentage("");
    setIsAddingMiniGoal(false);
  };

  const handleToggleMiniGoal = async (miniGoal: MiniGoal) => {
    if (!onToggleMiniGoal) return;

    const newIsComplete = !miniGoal.isComplete;
    await onToggleMiniGoal(miniGoal.id, newIsComplete);

    if (newIsComplete && goal && !goal.isCompleted) {
      const newProgress = (goal.miniGoals || [])
        .map(mg => mg.id === miniGoal.id ? { ...mg, isComplete: true } : mg)
        .filter(mg => mg.isComplete)
        .reduce((sum, mg) => sum + mg.percentage, 0);

      if (newProgress >= 100 && onComplete) {
        onComplete();
      }
    }
  };

  const startEditingMiniGoal = (mg: MiniGoal) => {
    setEditingMiniGoalId(mg.id);
    setEditingTitle(mg.title);
    setEditingPercentage(mg.percentage.toString());
  };

  const cancelEditingMiniGoal = () => {
    setEditingMiniGoalId(null);
    setEditingTitle("");
    setEditingPercentage("");
  };

  const saveEditingMiniGoal = async () => {
    if (!editingMiniGoalId || !onUpdateMiniGoal) return;

    const newPercentage = parseInt(editingPercentage, 10);
    if (isNaN(newPercentage) || newPercentage < 1 || newPercentage > 100) return;
    if (!editingTitle.trim()) return;

    await onUpdateMiniGoal(editingMiniGoalId, {
      title: editingTitle.trim(),
      percentage: newPercentage,
    });
    cancelEditingMiniGoal();
  };

  const miniGoals = goal?.miniGoals || [];
  const totalAllocated = miniGoals.reduce((sum, mg) => sum + mg.percentage, 0);
  const calculateProgress = () => miniGoals.filter(mg => mg.isComplete).reduce((sum, mg) => sum + mg.percentage, 0);
  const progress = calculateProgress();
  const remainingToAllocate = 100 - totalAllocated;

  const isNew = !goal?.title;
  const isCompleted = goal?.isCompleted;
  const isGraceSquare = goal?.isGraceSquare || false;
  const canAddMiniGoal = remainingToAllocate > 0;

  if (isGraceSquare && goal) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md bg-card border-amber-400/50">
          <DialogHeader>
            <DialogTitle className="text-xl text-amber-500 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Grace Square
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Grace Square Visual */}
            <div className="w-full aspect-square max-w-[200px] mx-auto rounded-xl overflow-hidden bg-linear-to-br from-amber-400 via-yellow-500 to-amber-600 flex flex-col items-center justify-center p-4">
              <Sparkles className="w-12 h-12 text-white drop-shadow-md" />
              <p className="text-white font-bold text-lg mt-2 drop-shadow-md">{goal.title}</p>
            </div>

            {/* Description */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                {goal.description || "Your free space - a gift to yourself! This square is automatically completed."}
              </p>
            </div>

            {/* Info */}
            <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
              <p className="text-sm text-amber-800 dark:text-amber-200">
                The Grace Square represents self-compassion. It&apos;s a reminder that you don&apos;t have to be perfect to make progress.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (isCompleted && goal) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md bg-card border-gold/30">
          <DialogHeader>
            <DialogTitle className="text-xl text-gold flex items-center gap-2">
              <Target className="w-5 h-5" />
              Completed Goal
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Goal Image */}
            {goal.imageUrl && (
              <div className="w-full aspect-video rounded-lg overflow-hidden bg-secondary">
                <img
                  src={goal.imageUrl}
                  alt={goal.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Title */}
            <div>
              <h3 className="text-lg font-semibold text-foreground">{goal.title}</h3>
              {goal.description && (
                <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
              )}
            </div>

            {/* Completed Mini-Goals */}
            {miniGoals.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-gold uppercase tracking-wide flex items-center gap-1.5">
                  <Gem className="w-3 h-3" />
                  Goal Gems Completed
                </p>
                <div className="space-y-1">
                  {miniGoals.map((mg) => (
                    <div
                      key={mg.id}
                      className="flex items-center gap-2 text-sm text-foreground/80"
                    >
                      <Check className="w-3.5 h-3.5 text-gold" />
                      <span>{mg.title}</span>
                      <span className="text-muted-foreground ml-auto">{mg.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reflection */}
            {goal.reflection && (
              <div className="space-y-3 p-4 bg-secondary/30 rounded-lg">
                <div>
                  <p className="text-xs font-medium text-gold uppercase tracking-wide">Obstacles Overcome</p>
                  <p className="text-sm text-foreground mt-1">{goal.reflection.obstacles}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gold uppercase tracking-wide">Victories</p>
                  <p className="text-sm text-foreground mt-1">{goal.reflection.victories}</p>
                </div>
                {goal.reflection.notes && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Notes</p>
                    <p className="text-sm text-foreground mt-1">{goal.reflection.notes}</p>
                  </div>
                )}
              </div>
            )}

            {/* Goal-den Moment */}
            {goal.reflection?.reflectionPrompt && goal.reflection?.reflectionAnswer && (
              <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-xs font-medium text-amber-600 dark:text-amber-400 uppercase tracking-wide mb-1">Goal-den Moment</p>
                <p className="text-sm font-medium text-amber-800 dark:text-amber-200">{goal.reflection.reflectionPrompt}</p>
                <p className="text-sm text-foreground mt-2 italic">&ldquo;{goal.reflection.reflectionAnswer}&rdquo;</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-between gap-3 mt-6 pt-4 border-t border-border">
            <div>
              {onDelete && (
                <Button
                  variant="ghost"
                  onClick={onDelete}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              {onEditJourney && (
                <Button
                  onClick={onEditJourney}
                  className="bg-gold hover:bg-gold-light text-primary-foreground gap-2"
                >
                  <Pencil className="w-4 h-4" />
                  Edit Journey
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-card border-gold/30">
        <DialogHeader>
          <DialogTitle className="text-xl text-gold flex items-center gap-2">
            <Target className="w-5 h-5" />
            {isNew ? "Add New Goal" : "Edit Goal"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium">
              Goal Title
            </Label>
            <Input
              id="title"
              placeholder="What do you want to achieve?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-secondary/50 border-border focus:border-gold"
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium text-muted-foreground">
              Description (optional)
            </Label>
            <Textarea
              id="description"
              placeholder="Add more details about this goal..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[80px] bg-secondary/50 border-border focus:border-gold resize-none"
            />
          </div>

          {/* Mini-Goals Section - Only for existing goals */}
          {!isNew && (
            <div className="space-y-3">
              {/* Progress Header */}
              <div className="flex justify-between items-center">
                <Label className="text-sm font-medium flex items-center gap-1.5">
                  <Gem className="w-4 h-4 text-gold" />
                  Goal Gems
                </Label>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-muted-foreground">
                    {totalAllocated}/100% allocated
                  </span>
                  <span className="font-bold text-gold">{progress}% done</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
                {/* Allocated background */}
                <div
                  className="absolute inset-y-0 left-0 bg-border transition-all duration-300"
                  style={{ width: `${totalAllocated}%` }}
                />
                {/* Completed progress */}
                <div
                  className="absolute inset-y-0 left-0 bg-gold transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Mini-Goals List */}
              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {miniGoals.map((mg) => (
                  <div
                    key={mg.id}
                    className={`group flex items-center gap-2 p-2.5 rounded-lg border transition-all ${
                      mg.isComplete
                        ? "bg-gold/5 border-gold/30"
                        : "bg-secondary/30 border-border hover:border-gold/30"
                    }`}
                  >
                    {editingMiniGoalId === mg.id ? (
                      /* Edit Mode */
                      <>
                        <Input
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          className="flex-1 h-7 text-sm bg-background border-border focus:border-gold"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEditingMiniGoal();
                            if (e.key === "Escape") cancelEditingMiniGoal();
                          }}
                        />
                        <Input
                          type="number"
                          value={editingPercentage}
                          onChange={(e) => setEditingPercentage(e.target.value)}
                          className="w-16 h-7 text-sm text-center bg-background border-border focus:border-gold"
                          min={1}
                          max={100}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEditingMiniGoal();
                            if (e.key === "Escape") cancelEditingMiniGoal();
                          }}
                        />
                        <button
                          onClick={saveEditingMiniGoal}
                          className="p-1 text-gold hover:text-gold-light transition-colors"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={cancelEditingMiniGoal}
                          className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      /* View Mode */
                      <>
                        {/* Checkbox */}
                        <button
                          onClick={() => handleToggleMiniGoal(mg)}
                          className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                            mg.isComplete
                              ? "bg-gold border-gold text-white"
                              : "border-border hover:border-gold"
                          }`}
                        >
                          {mg.isComplete && <Check className="w-3 h-3" />}
                        </button>

                        {/* Title */}
                        <span
                          className={`flex-1 text-sm truncate ${
                            mg.isComplete ? "text-muted-foreground line-through" : "text-foreground"
                          }`}
                        >
                          {mg.title}
                        </span>

                        {/* Percentage Badge */}
                        <span
                          className={`flex-shrink-0 px-2 py-0.5 text-xs font-medium rounded-full ${
                            mg.isComplete
                              ? "bg-gold/20 text-gold"
                              : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {mg.percentage}%
                        </span>

                        {/* Edit Button */}
                        {onUpdateMiniGoal && (
                          <button
                            onClick={() => startEditingMiniGoal(mg)}
                            className="flex-shrink-0 opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-gold transition-all"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Delete Button */}
                        {onDeleteMiniGoal && (
                          <button
                            onClick={() => onDeleteMiniGoal(mg.id)}
                            className="flex-shrink-0 opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-all"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ))}

                {miniGoals.length === 0 && !isAddingMiniGoal && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No Goal Gems yet. Break down your goal into smaller steps!
                  </p>
                )}
              </div>

              {/* Add Mini-Goal Form */}
              {isAddingMiniGoal ? (
                <div className="space-y-2 p-3 bg-secondary/30 rounded-lg border border-border">
                  <Input
                    placeholder="Goal Gem title..."
                    value={newMiniGoalTitle}
                    onChange={(e) => setNewMiniGoalTitle(e.target.value)}
                    className="bg-background border-border focus:border-gold text-sm"
                    autoFocus
                  />
                  <div className="flex items-center gap-2">
                    <div className="flex-1 flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="%"
                        min={1}
                        max={remainingToAllocate}
                        value={newMiniGoalPercentage}
                        onChange={(e) => setNewMiniGoalPercentage(e.target.value)}
                        className="w-20 bg-background border-border focus:border-gold text-sm text-center"
                      />
                      <span className="text-xs text-muted-foreground">
                        (max {remainingToAllocate}%)
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsAddingMiniGoal(false)}
                      className="text-muted-foreground"
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleAddMiniGoal}
                      disabled={!newMiniGoalTitle.trim() || !newMiniGoalPercentage}
                      className="bg-gold hover:bg-gold-light text-primary-foreground"
                    >
                      Add
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddingMiniGoal(true)}
                  disabled={!canAddMiniGoal}
                  className="w-full border-dashed hover:border-gold hover:text-gold"
                >
                  <Gem className="w-4 h-4 mr-2" />
                  Add Goal Gem
                  {!canAddMiniGoal && " (100% allocated)"}
                </Button>
              )}

              {/* Helper Text */}
              <p className="text-xs text-muted-foreground">
                {totalAllocated === 100
                  ? "All percentage allocated! Complete Goal Gems to reach 100%."
                  : `Allocate ${remainingToAllocate}% more to Goal Gems to track full progress.`}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-between gap-3 mt-6 pt-4 border-t border-border">
          <div>
            {!isNew && onDelete && (
              <Button
                variant="ghost"
                onClick={onDelete}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!title.trim()}
              className="bg-gold hover:bg-gold-light text-primary-foreground gap-2"
            >
              <Save className="w-4 h-4" />
              {isNew ? "Add Goal" : "Save"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
