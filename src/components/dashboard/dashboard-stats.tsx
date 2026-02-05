"use client";

import { motion } from "framer-motion";
import { Target, Gem, TrendingUp, Calendar } from "lucide-react";
import { BoardSummary } from "@/types";

interface DashboardStatsProps {
  boards: BoardSummary[];
  year: number;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subValue?: string;
  delay: number;
}

function StatCard({ icon, label, value, subValue, delay }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="glass-card rounded-2xl p-6 stat-glow"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {label}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-display font-bold text-foreground">
              {value}
            </span>
            {subValue && (
              <span className="text-sm text-muted-foreground">{subValue}</span>
            )}
          </div>
        </div>
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          {icon}
        </div>
      </div>
    </motion.div>
  );
}

export function DashboardStats({ boards, year }: DashboardStatsProps) {
  const totalGoals = boards.reduce((sum, b) => sum + b.goalCount, 0);
  const completedGoals = boards.reduce((sum, b) => sum + b.completedCount, 0);
  const overallProgress = totalGoals > 0
    ? Math.round((completedGoals / totalGoals) * 100)
    : 0;
  const totalGems = boards.reduce((sum, b) => sum + b.completedCount * 3, 0); // Rough estimate

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        icon={<Target className="w-6 h-6 text-primary" />}
        label="Goals Complete"
        value={completedGoals}
        subValue={`of ${totalGoals}`}
        delay={0}
      />
      <StatCard
        icon={<TrendingUp className="w-6 h-6 text-primary" />}
        label="Overall Progress"
        value={`${overallProgress}%`}
        delay={0.1}
      />
      <StatCard
        icon={<Gem className="w-6 h-6 text-primary" />}
        label="Gems Earned"
        value={totalGems}
        delay={0.2}
      />
      <StatCard
        icon={<Calendar className="w-6 h-6 text-primary" />}
        label="Active Boards"
        value={boards.length}
        subValue={`in ${year}`}
        delay={0.3}
      />
    </div>
  );
}
