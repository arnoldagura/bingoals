"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Trophy, Star, Heart, Rocket, Target, Crown, Gem, Medal, Flame, Sparkles,
  Mountain, Sunrise, Zap, Award, Gift, Music, Camera, Book, Briefcase,
  Dumbbell, Palette, Plane, Home, Users, GraduationCap, Plus, Check, type LucideIcon
} from "lucide-react";
import { CircularProgress } from "./circular-progress";
import { Goal, GoalIconName } from "@/types";
import { cn } from "@/lib/utils";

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

interface BingoCellProps {
  goal?: Goal;
  position: number;
  isHighlighted?: boolean;
  onCellClick: (position: number) => void;
  onProgressUpdate?: (position: number, progress: number) => void;
  gridSize: number;
  exportMode?: boolean;
}

export function BingoCell({
  goal,
  position,
  isHighlighted = false,
  onCellClick,
  gridSize,
  exportMode = false,
}: BingoCellProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  const isCompleted = goal?.isCompleted || goal?.progress === 100;
  const isEmpty = !goal?.title;
  const isGraceSquare = goal?.isGraceSquare || false;

  return (
    <motion.div
      className={cn(
        "relative aspect-square cursor-pointer",
        isHighlighted && "milestone-glow"
      )}
      style={{ perspective: "1000px" }} // Required for 3D effect
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => onCellClick(position)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <motion.div
        className="w-full h-full relative"
        initial={false}
        animate={{ rotateY: isCompleted && !exportMode ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* --- FRONT FACE: Progress View --- */}
        <div
          className={cn(
            "absolute inset-0 w-full h-full backface-hidden",
            "bg-white flex flex-col items-center justify-center p-2 md:p-3 border border-neutral-100 shadow-sm",
            isHovered && !isCompleted && "bg-neutral-50"
          )}
          style={{ backfaceVisibility: "hidden" }}
        >
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center gap-1 text-neutral-300">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-dashed border-current flex items-center justify-center">
                <Plus className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2} />
              </div>
              <span className="text-[9px] md:text-[10px] font-medium">Add Goal</span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-1 md:gap-2 w-full">
              <CircularProgress
                progress={goal?.progress ?? 0}
                size={40}
                strokeWidth={3}
                showPercentage={true}
              />
              <p className="text-center font-medium line-clamp-2 leading-tight text-neutral-800 text-[10px] md:text-xs px-1">
                {goal?.title}
              </p>
            </div>
          )}
        </div>

        {/* --- BACK FACE: Completed View (Image Background) --- */}
        <div
          className={cn(
            "absolute inset-0 w-full h-full backface-hidden overflow-hidden",
            "bg-neutral-900 flex flex-col items-center justify-center"
          )}
          style={{ 
            backfaceVisibility: "hidden", 
            transform: "rotateY(180deg)" 
          }}
        >
          {goal?.imageUrl ? (
            <>
              {/* IMAGE AS BACKGROUND */}
              <img
                src={goal.imageUrl}
                alt={goal.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* VIGNETTE/OVERLAY FOR READABILITY */}
              <div className="absolute inset-0 bg-black/40" />
              
              <div className="relative z-10 flex flex-col items-center justify-center w-full h-full p-2">
               
                <p className="text-white text-[9px] md:text-[10px] font-bold line-clamp-2 text-center drop-shadow-md leading-tight">
                  {goal.title}
                </p>
              </div>
            </>
          ) : isGraceSquare ? (
            /* Grace Square - special golden design */
            <div className="flex flex-col items-center justify-center gap-1 p-2 w-full h-full bg-linear-to-br from-amber-400 via-yellow-500 to-amber-600">
              <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-white drop-shadow-md" strokeWidth={2} />
              {/* <p className="text-center font-bold text-white text-[9px] md:text-[10px] px-1 drop-shadow-md">
                {goal?.title || "Grace"}
              </p> */}
            </div>
          ) : (
            /* Fallback if no image */
            <div className="flex flex-col items-center justify-center gap-2 p-2 w-full h-full bg-emerald-600">
              <Check className="w-6 h-6 text-white" strokeWidth={3} />
              <p className="text-center font-bold text-white text-[10px] px-1 uppercase">Done</p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}