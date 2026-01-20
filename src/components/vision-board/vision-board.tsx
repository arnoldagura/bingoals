"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Trophy, Star, Heart, Rocket, Target, Crown, Gem, Medal, Flame, Sparkles,
  Mountain, Sunrise, Zap, Award, Gift, Music, Camera, Book, Briefcase,
  Dumbbell, Palette, Plane, Home, Users, GraduationCap, type LucideIcon
} from "lucide-react";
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

interface VisionBoardProps {
  goals: Goal[];
  title?: string;
  year?: number;
}

export function VisionBoard({ goals, title = "My Vision Board", year }: VisionBoardProps) {
  const completedGoals = useMemo(
    () => goals.filter((g) => g.isCompleted),
    [goals]
  );

  // Generate random rotations and sizes for polaroid effect
  const polaroidStyles = useMemo(() => {
    return completedGoals.map((_, index) => ({
      rotation: (Math.random() - 0.5) * 8,
      scale: 0.95 + Math.random() * 0.1,
      gridSpan: Math.random() > 0.7 ? 2 : 1,
    }));
  }, [completedGoals.length]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 200,
        damping: 20,
      },
    },
  };

  if (completedGoals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8">
        <Sparkles className="w-16 h-16 text-gold/30 mb-4" />
        <h3 className="text-xl font-display text-muted-foreground mb-2">
          Your vision board awaits
        </h3>
        <p className="text-muted-foreground/70 max-w-md">
          Complete your goals to see them appear here as beautiful memories.
          Each completed goal becomes part of your story.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8">
      {/* Header */}
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl md:text-5xl font-display text-gold mb-2">
          {title}
        </h1>
        {year && (
          <p className="text-lg text-muted-foreground">
            Memories of {year}
          </p>
        )}
        <p className="text-sm text-muted-foreground/70 mt-2">
          {completedGoals.length} goal{completedGoals.length !== 1 ? "s" : ""} achieved
        </p>
      </motion.div>

      {/* Masonry Grid */}
      <motion.div
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {completedGoals.map((goal, index) => {
          const style = polaroidStyles[index];
          const IconComponent = goal.iconName
            ? iconMap[goal.iconName as GoalIconName]
            : Trophy;

          return (
            <motion.div
              key={goal.id}
              variants={itemVariants}
              className={cn(
                "polaroid cursor-pointer hover:scale-105 transition-transform",
                style.gridSpan === 2 && "md:col-span-2"
              )}
              style={{
                "--rotation": `${style.rotation}deg`,
                transform: `rotate(${style.rotation}deg) scale(${style.scale})`,
              } as React.CSSProperties}
              whileHover={{
                rotate: 0,
                scale: 1.05,
                zIndex: 10,
              }}
            >
              {/* Image or Icon */}
              <div
                className={cn(
                  "aspect-square bg-secondary/50 rounded overflow-hidden mb-3",
                  "flex items-center justify-center"
                )}
              >
                {goal.imageUrl ? (
                  <img
                    src={goal.imageUrl}
                    alt={goal.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 p-4">
                    <div className="p-4 rounded-full bg-gold/10">
                      <IconComponent className="w-12 h-12 text-gold" />
                    </div>
                  </div>
                )}
              </div>
              {/* Caption */}
              <div className="px-1">
                <h3 className="font-display text-sm md:text-base text-gray-800 leading-tight mb-1">
                  {goal.title}
                </h3>
                {goal.completedAt && (
                  <p className="text-xs text-gray-500">
                    {new Date(goal.completedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
