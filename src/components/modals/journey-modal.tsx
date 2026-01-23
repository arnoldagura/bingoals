"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Trophy, Star, Heart, Rocket, Target, Crown, Gem, Medal, Flame, Sparkles,
  Mountain, Sunrise, Zap, Award, Gift, Music, Camera, Book, Briefcase,
  Dumbbell, Palette, Plane, Home, Users, GraduationCap, Upload, X, Check,
  type LucideIcon
} from "lucide-react";
import { Goal, GoalIconName, GOAL_ICONS } from "@/types";
import { cn } from "@/lib/utils";
import { getRandomPrompt } from "@/lib/constants";

const iconMap: Record<GoalIconName, LucideIcon> = {
  trophy: Trophy,
  star: Star,
  heart: Heart,
  rocket: Rocket,
  target: Target,
  crown: Crown,
  gem: Gem,
  medal: Medal,
  flame: Flame,
  sparkles: Sparkles,
  mountain: Mountain,
  sunrise: Sunrise,
  zap: Zap,
  award: Award,
  gift: Gift,
  music: Music,
  camera: Camera,
  book: Book,
  briefcase: Briefcase,
  dumbbell: Dumbbell,
  palette: Palette,
  plane: Plane,
  home: Home,
  users: Users,
  "graduation-cap": GraduationCap,
};

interface JourneyModalProps {
  goal: Goal | null;
  isOpen: boolean;
  isEditing?: boolean;
  onClose: () => void;
  onSave: (data: {
    obstacles: string;
    victories: string;
    notes?: string;
    iconName?: string;
    imageUrl?: string;
    reflectionPrompt?: string;
    reflectionAnswer?: string;
  }) => void;
}

export function JourneyModal({ goal, isOpen, isEditing = false, onClose, onSave }: JourneyModalProps) {
  const [obstacles, setObstacles] = useState("");
  const [victories, setVictories] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedIcon, setSelectedIcon] = useState<GoalIconName>("trophy");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"icon" | "photo">("icon");
  const [reflectionPrompt, setReflectionPrompt] = useState("");
  const [reflectionAnswer, setReflectionAnswer] = useState("");

  useEffect(() => {
    if (isOpen && isEditing && goal?.isCompleted) {
      setObstacles(goal.reflection?.obstacles || "");
      setVictories(goal.reflection?.victories || "");
      setNotes(goal.reflection?.notes || "");
      setReflectionPrompt(goal.reflection?.reflectionPrompt || "");
      setReflectionAnswer(goal.reflection?.reflectionAnswer || "");
      if (goal.iconName) {
        setSelectedIcon(goal.iconName as GoalIconName);
        setActiveTab("icon");
      } else if (goal.imageUrl) {
        setImagePreview(goal.imageUrl);
        setActiveTab("photo");
      }
    } else if (isOpen && !isEditing) {
      setObstacles("");
      setVictories("");
      setNotes("");
      setSelectedIcon("trophy");
      setImagePreview(null);
      setActiveTab("icon");
      setReflectionPrompt(getRandomPrompt());
      setReflectionAnswer("");
    }
  }, [isOpen, isEditing, goal]);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setActiveTab("photo");
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const handleSave = () => {
    onSave({
      obstacles,
      victories,
      notes: notes || undefined,
      iconName: activeTab === "icon" ? selectedIcon : undefined,
      imageUrl: activeTab === "photo" ? imagePreview || undefined : undefined,
      reflectionPrompt: reflectionPrompt || undefined,
      reflectionAnswer: reflectionAnswer || undefined,
    });
    setObstacles("");
    setVictories("");
    setNotes("");
    setSelectedIcon("trophy");
    setImagePreview(null);
    setActiveTab("icon");
    setReflectionPrompt("");
    setReflectionAnswer("");
  };

  const isValid = obstacles.trim().length > 0 && victories.trim().length > 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-gold/30">
        <DialogHeader>
          <DialogTitle className="text-2xl text-gold flex items-center gap-3">
            <Trophy className="w-7 h-7" />
            {isEditing ? "Edit Your Journey" : "Complete Your Journey"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {goal?.title && (
              <span className="block mt-2 text-lg text-foreground font-medium">
                &ldquo;{goal.title}&rdquo;
              </span>
            )}
            {isEditing ? "Update your reflection for this goal." : "Reflect on your path to achieving this goal."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Obstacles */}
          <div className="space-y-2">
            <Label htmlFor="obstacles" className="text-gold font-medium flex items-center gap-2">
              <Mountain className="w-4 h-4" />
              What obstacles did you overcome?
            </Label>
            <Textarea
              id="obstacles"
              placeholder="Share the challenges you faced..."
              value={obstacles}
              onChange={(e) => setObstacles(e.target.value)}
              className="min-h-[100px] bg-secondary/50 border-border focus:border-gold resize-none"
            />
          </div>

          {/* Victories */}
          <div className="space-y-2">
            <Label htmlFor="victories" className="text-gold font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              What victories are you celebrating?
            </Label>
            <Textarea
              id="victories"
              placeholder="Share your wins and achievements..."
              value={victories}
              onChange={(e) => setVictories(e.target.value)}
              className="min-h-[100px] bg-secondary/50 border-border focus:border-gold resize-none"
            />
          </div>

          {/* Optional Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-muted-foreground font-medium">
              Additional Notes (optional)
            </Label>
            <Textarea
              id="notes"
              placeholder="Any other thoughts or memories..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[80px] bg-secondary/50 border-border focus:border-gold resize-none"
            />
          </div>

          {/* Memory Visual Selection */}
          <div className="space-y-3">
            <Label className="text-gold font-medium">
              Choose your memory visual
            </Label>

            {/* Tabs */}
            <div className="flex gap-2 p-1 bg-secondary/50 rounded-lg w-fit">
              <button
                onClick={() => setActiveTab("icon")}
                className={cn(
                  "px-4 py-2 rounded-md text-sm font-medium transition-all",
                  activeTab === "icon"
                    ? "bg-gold text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Choose Icon
              </button>
              <button
                onClick={() => setActiveTab("photo")}
                className={cn(
                  "px-4 py-2 rounded-md text-sm font-medium transition-all",
                  activeTab === "photo"
                    ? "bg-gold text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Upload Photo
              </button>
            </div>

            <AnimatePresence mode="wait">
              {activeTab === "icon" ? (
                <motion.div
                  key="icons"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="grid grid-cols-5 sm:grid-cols-7 gap-2 p-3 bg-secondary/30 rounded-lg"
                >
                  {GOAL_ICONS.map((iconName) => {
                    const Icon = iconMap[iconName];
                    return (
                      <button
                        key={iconName}
                        onClick={() => setSelectedIcon(iconName)}
                        className={cn(
                          "p-3 rounded-lg transition-all",
                          selectedIcon === iconName
                            ? "bg-gold/20 border-2 border-gold"
                            : "bg-secondary/50 border-2 border-transparent hover:border-gold/30"
                        )}
                      >
                        <Icon
                          className={cn(
                            "w-6 h-6 mx-auto",
                            selectedIcon === iconName ? "text-gold" : "text-muted-foreground"
                          )}
                        />
                      </button>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.div
                  key="photo"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-3"
                >
                  {imagePreview ? (
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-secondary">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => setImagePreview(null)}
                        className="absolute top-2 right-2 p-1 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gold/30 rounded-lg cursor-pointer bg-secondary/30 hover:bg-secondary/50 transition-colors">
                      <Upload className="w-10 h-10 text-gold/50 mb-2" />
                      <span className="text-sm text-muted-foreground">
                        Click to upload a memory photo
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Goal-den Moment - Random Reflection Prompt */}
          {(activeTab === "photo" && imagePreview) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2 p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800"
            >
              <Label className="text-amber-700 dark:text-amber-300 font-medium flex items-center gap-2">
                <Camera className="w-4 h-4" />
                Goal-den Moment
              </Label>
              <p className="text-sm text-amber-800 dark:text-amber-200 font-medium">
                {reflectionPrompt}
              </p>
              <Textarea
                placeholder="Share your thoughts..."
                value={reflectionAnswer}
                onChange={(e) => setReflectionAnswer(e.target.value)}
                className="min-h-[80px] bg-white dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 focus:border-amber-500 resize-none"
              />
            </motion.div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!isValid}
            className="bg-gold hover:bg-gold-light text-primary-foreground gap-2"
          >
            <Check className="w-4 h-4" />
            {isEditing ? "Save Changes" : "Complete Goal"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
