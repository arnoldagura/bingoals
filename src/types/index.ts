export interface MiniGoal {
  id: string;
  goalId: string;
  title: string;
  percentage: number;
  isComplete: boolean;
}

export interface Goal {
  id: string;
  boardId: string;
  position: number;
  title: string;
  description?: string;
  progress: number;
  iconName?: string;
  imageUrl?: string;
  isCompleted: boolean;
  isGraceSquare: boolean;
  completedAt?: Date;
  reflection?: Reflection;
  miniGoals?: MiniGoal[];
}

export interface Reflection {
  id: string;
  goalId: string;
  obstacles: string;
  victories: string;
  notes?: string;
  reflectionPrompt?: string;
  reflectionAnswer?: string;
}

export interface Board {
  id: string;
  userId: string;
  year: number;
  title: string;
  gridSize: number;
  graceSquareTitle: string;
  isDefault: boolean;
  goals: Goal[];
}

// Lightweight board info for list display
export interface BoardSummary {
  id: string;
  title: string;
  year: number;
  isDefault: boolean;
  goalCount: number;
  completedCount: number;
}

export interface MilestoneType {
  type: 'row' | 'column' | 'diagonal' | 'corners' | 'blackout';
  indices: number[];
  label: string;
}

export type ViewMode = 'grid' | 'vision-board';

// Lucide icon names for goal completion
export const GOAL_ICONS = [
  'trophy',
  'star',
  'heart',
  'rocket',
  'target',
  'crown',
  'gem',
  'medal',
  'flame',
  'sparkles',
  'mountain',
  'sunrise',
  'zap',
  'award',
  'gift',
  'music',
  'camera',
  'book',
  'briefcase',
  'dumbbell',
  'palette',
  'plane',
  'home',
  'users',
  'graduation-cap',
] as const;

export type GoalIconName = typeof GOAL_ICONS[number];
