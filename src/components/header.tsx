"use client";

import { motion } from "framer-motion";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Grid3X3,
  Download,
  Eye,
  Sparkles,
  LogOut,
  User,
} from "lucide-react";
import { ViewMode, BoardSummary } from "@/types";
import { cn } from "@/lib/utils";
import { ThemeSelector } from "@/components/theme-selector";
import { BoardSelector } from "@/components/board-selector";

interface HeaderProps {
  title: string;
  year: number;
  viewMode: ViewMode;
  stats: {
    completed: number;
    total: number;
    overallProgress: number;
  };
  boards: BoardSummary[];
  activeBoardId: string | null;
  onViewModeChange: (mode: ViewMode) => void;
  onExportClick: () => void;
  onNarrativeClick: () => void;
  onSelectBoard: (boardId: string) => void;
  onCreateBoard: (title: string, gridSize?: number) => Promise<unknown>;
  onRenameBoard: (boardId: string, title: string) => Promise<boolean>;
  onDeleteBoard: (boardId: string) => Promise<boolean>;
  onSetDefaultBoard: (boardId: string) => Promise<boolean>;
}

export function Header({
  title,
  year,
  viewMode,
  stats,
  boards,
  activeBoardId,
  onViewModeChange,
  onExportClick,
  onNarrativeClick,
  onSelectBoard,
  onCreateBoard,
  onRenameBoard,
  onDeleteBoard,
  onSetDefaultBoard,
}: HeaderProps) {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left: Board Selector and Stats */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              {session?.user  && (
                <BoardSelector
                  boards={boards}
                  activeBoardId={activeBoardId}
                  onSelectBoard={onSelectBoard}
                  onCreateBoard={onCreateBoard}
                  onRenameBoard={onRenameBoard}
                  onDeleteBoard={onDeleteBoard}
                  onSetDefault={onSetDefaultBoard}
                />
              )}
              {!session?.user && (
                <motion.h1
                  className="text-xl md:text-2xl font-semibold text-neutral-900 truncate"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {title}
                </motion.h1>
              )}
            </div>
            <div className="flex items-center gap-3 mt-1 text-sm text-neutral-500">
              <span>{year}</span>
              <span className="w-1 h-1 rounded-full bg-neutral-300" />
              <span>
                {stats.completed}/{stats.total} complete
              </span>
              <span className="w-1 h-1 rounded-full bg-neutral-300" />
              <span className="text-neutral-900 font-medium">{stats.overallProgress}%</span>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-neutral-100 rounded-lg p-1">
              <button
                onClick={() => onViewModeChange("grid")}
                className={cn(
                  "px-3 py-1.5 text-sm font-medium transition-all flex items-center gap-2 rounded-md",
                  viewMode === "grid"
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-700"
                )}
              >
                <Grid3X3 className="w-4 h-4" />
                <span className="hidden sm:inline">Grid</span>
              </button>
              <button
                onClick={() => onViewModeChange("vision-board")}
                className={cn(
                  "px-3 py-1.5 text-sm font-medium transition-all flex items-center gap-2 rounded-md",
                  viewMode === "vision-board"
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-700"
                )}
              >
                <Eye className="w-4 h-4" />
                <span className="hidden sm:inline">Vision</span>
              </button>
            </div>

            {/* Progress Review Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={onNarrativeClick}
              className="gap-2 border-neutral-200 hover:bg-neutral-50"
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">My Progress</span>
            </Button>

            {/* Export Button */}
            <Button
              size="sm"
              onClick={onExportClick}
              className="gap-2 bg-neutral-900 hover:bg-neutral-800 text-white"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>

            {/* Theme Selector */}
            <ThemeSelector />

            {/* User Menu */}
            {status === "loading" ? (
              <div className="w-8 h-8 rounded-full bg-neutral-200 animate-pulse" />
            ) : session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="focus:outline-none focus:ring-2 focus:ring-neutral-400 rounded-full">
                    <Avatar className="w-8 h-8 cursor-pointer">
                      <AvatarImage src={session.user.image || undefined} alt={session.user.name || "User"} />
                      <AvatarFallback className="bg-neutral-200 text-neutral-600 text-sm">
                        {session.user.name?.charAt(0) || <User className="w-4 h-4" />}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5 text-sm text-neutral-500 border-b border-neutral-100">
                    {session.user.email}
                  </div>
                  <DropdownMenuItem
                    onClick={() => signOut()}
                    className="cursor-pointer text-red-600 focus:text-red-600"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/login">
                <Button variant="outline" size="sm" className="gap-2">
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign in</span>
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
