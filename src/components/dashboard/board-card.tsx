"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Star, ArrowRight, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { BoardSummary } from "@/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";

interface BoardCardProps {
  board: BoardSummary;
  index: number;
  onRename?: (boardId: string, title: string) => Promise<boolean>;
  onDelete?: (boardId: string) => Promise<boolean>;
  onSetDefault?: (boardId: string) => Promise<boolean>;
  totalBoards: number;
}

function MiniGridPreview({ completed, total, gridSize = 5 }: { completed: number; total: number; gridSize?: number }) {
  const cells = Array.from({ length: gridSize * gridSize }, (_, i) => {
    const isCenter = gridSize % 2 === 1 && i === Math.floor((gridSize * gridSize) / 2);
    const isCompleted = i < completed;
    return { isCenter, isCompleted };
  });

  return (
    <div
      className="mini-grid-preview"
      style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
    >
      {cells.map((cell, i) => (
        <div
          key={i}
          className={`mini-grid-cell ${cell.isCompleted ? "completed" : ""} ${cell.isCenter ? "grace" : ""}`}
        />
      ))}
    </div>
  );
}

function CircularProgress({ progress }: { progress: number }) {
  const circumference = 2 * Math.PI * 36;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-20 h-20">
      <svg className="w-20 h-20 dashboard-progress-ring" viewBox="0 0 80 80">
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          strokeWidth="6"
          className="stroke-border"
        />
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className="stroke-primary"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-bold text-foreground">{progress}%</span>
      </div>
    </div>
  );
}

export function BoardCard({
  board,
  index,
  onRename,
  onDelete,
  onSetDefault,
  totalBoards,
}: BoardCardProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [newTitle, setNewTitle] = useState(board.title);
  const progress = board.goalCount > 0
    ? Math.round((board.completedCount / board.goalCount) * 100)
    : 0;

  const handleRename = async () => {
    if (onRename && newTitle.trim() && newTitle !== board.title) {
      await onRename(board.id, newTitle.trim());
    }
    setIsRenaming(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="glass-card rounded-2xl overflow-hidden group"
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            {isRenaming ? (
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onBlur={handleRename}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleRename();
                  if (e.key === "Escape") {
                    setNewTitle(board.title);
                    setIsRenaming(false);
                  }
                }}
                autoFocus
                className="text-xl font-display font-semibold text-foreground bg-transparent border-b-2 border-primary outline-none w-full"
              />
            ) : (
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-display font-semibold text-foreground truncate">
                  {board.title}
                </h3>
                {board.isDefault && (
                  <Star className="w-4 h-4 text-primary fill-primary flex-shrink-0" />
                )}
              </div>
            )}
            <p className="text-sm text-muted-foreground mt-1">
              {board.completedCount} of {board.goalCount} goals complete
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 hover:bg-muted rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setIsRenaming(true)}>
                <Pencil className="w-4 h-4 mr-2" />
                Rename
              </DropdownMenuItem>
              {!board.isDefault && onSetDefault && (
                <DropdownMenuItem onClick={() => onSetDefault(board.id)}>
                  <Star className="w-4 h-4 mr-2" />
                  Set as default
                </DropdownMenuItem>
              )}
              {totalBoards > 1 && onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(board.id)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-6">
          <CircularProgress progress={progress} />
          <div className="flex-1">
            <MiniGridPreview
              completed={board.completedCount}
              total={board.goalCount}
            />
          </div>
        </div>
      </div>

      <Link
        href={`/board/${board.id}`}
        className="flex items-center justify-between px-6 py-4 bg-muted/30 border-t border-border/50 hover:bg-muted/50 transition-colors"
      >
        <span className="text-sm font-medium text-foreground">Open Board</span>
        <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
      </Link>
    </motion.div>
  );
}
