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
  ArrowLeft,
  LayoutGrid,
} from "lucide-react";
import { ViewMode } from "@/types";
import { cn } from "@/lib/utils";
import { ThemeSelector } from "@/components/theme-selector";

interface BoardHeaderProps {
  title: string;
  year: number;
  viewMode: ViewMode;
  stats: {
    completed: number;
    total: number;
    overallProgress: number;
  };
  onViewModeChange: (mode: ViewMode) => void;
  onExportClick: () => void;
  onNarrativeClick: () => void;
}

export function BoardHeader({
  title,
  year,
  viewMode,
  stats,
  onViewModeChange,
  onExportClick,
  onNarrativeClick,
}: BoardHeaderProps) {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-40 header-glass">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left: Back Button and Board Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-muted-foreground" />
              </Link>
              <motion.h1
                className="text-xl md:text-2xl font-display font-semibold text-foreground truncate"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {title}
              </motion.h1>
            </div>
            <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground ml-10">
              <span>{year}</span>
              <span className="w-1 h-1 rounded-full bg-border" />
              <span>
                {stats.completed}/{stats.total} complete
              </span>
              <span className="w-1 h-1 rounded-full bg-border" />
              <span className="text-foreground font-medium">{stats.overallProgress}%</span>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-muted rounded-lg p-1">
              <button
                onClick={() => onViewModeChange("grid")}
                className={cn(
                  "px-3 py-1.5 text-sm font-medium transition-all flex items-center gap-2 rounded-md",
                  viewMode === "grid"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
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
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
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
              className="gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">My Progress</span>
            </Button>

            {/* Export Button */}
            <Button
              size="sm"
              onClick={onExportClick}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>

            {/* Theme Selector */}
            <ThemeSelector />

            {/* User Menu */}
            {status === "loading" ? (
              <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
            ) : session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="focus:outline-none focus:ring-2 focus:ring-ring rounded-full">
                    <Avatar className="w-8 h-8 cursor-pointer">
                      <AvatarImage src={session.user.image || undefined} alt={session.user.name || "User"} />
                      <AvatarFallback className="bg-muted text-muted-foreground text-sm">
                        {session.user.name?.charAt(0) || <User className="w-4 h-4" />}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5 text-sm text-muted-foreground border-b border-border">
                    {session.user.email}
                  </div>
                  <DropdownMenuItem asChild>
                    <Link href="/boards" className="cursor-pointer">
                      <LayoutGrid className="w-4 h-4 mr-2" />
                      All Boards
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => signOut()}
                    className="cursor-pointer text-destructive focus:text-destructive"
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
