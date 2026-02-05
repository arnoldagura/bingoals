"use client";

import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Plus, Target, Sparkles, ArrowRight, LayoutGrid } from "lucide-react";
import { useBoards } from "@/hooks/use-boards";
import { DashboardStats, BoardCard } from "@/components/dashboard/index";
import { Button } from "@/components/ui/button";
import { ThemeSelector } from "@/components/theme-selector";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "next-auth/react";
import { LogOut, User } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

export default function Home() {
  const { data: session, status } = useSession();
  const userId = session?.user?.id ?? undefined;
  const {
    boards,
    isLoading,
    createBoard,
    renameBoard,
    deleteBoard,
    setDefaultBoard,
  } = useBoards(userId);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const currentYear = new Date().getFullYear();

  const handleCreateBoard = async () => {
    if (!newBoardTitle.trim()) return;
    setIsCreating(true);
    await createBoard(newBoardTitle.trim());
    setNewBoardTitle("");
    setIsCreateOpen(false);
    setIsCreating(false);
  };

  // Loading state
  if (status === "loading" || (session?.user && isLoading)) {
    return (
      <div className="min-h-screen noise-bg flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Loading your goals...</p>
        </motion.div>
      </div>
    );
  }

  // Not logged in - show landing
  if (!session?.user) {
    return (
      <div className="min-h-screen noise-bg">
        <header className="header-glass sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-6 h-6 text-primary" />
              <span className="font-display text-xl font-semibold text-foreground">BinGoals</span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeSelector />
              <Link href="/login">
                <Button>Sign In</Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-8"
          >
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-display font-bold text-foreground">
                Transform Goals Into
                <br />
                <span className="text-primary">Visual Memories</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                A gamified goal-tracking experience with beautiful bingo grids,
                milestone celebrations, and AI-powered year-in-review stories.
              </p>
            </div>

            <div className="flex items-center justify-center gap-4">
              <Link href="/login">
                <Button size="lg" className="gap-2 px-8">
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            {/* Feature highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
              {[
                {
                  icon: <LayoutGrid className="w-6 h-6" />,
                  title: "Bingo Grid",
                  desc: "Track 25 goals in an engaging 5x5 grid format",
                },
                {
                  icon: <Sparkles className="w-6 h-6" />,
                  title: "Celebrations",
                  desc: "Confetti and milestones when you complete rows",
                },
                {
                  icon: <Target className="w-6 h-6" />,
                  title: "Goal Gems",
                  desc: "Break big goals into achievable mini-tasks",
                },
              ].map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="glass-card rounded-2xl p-6 text-center"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                    {feature.icon}
                  </div>
                  <h3 className="font-display font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  // Logged in with no boards
  if (boards.length === 0) {
    return (
      <div className="min-h-screen noise-bg">
        <header className="header-glass sticky top-0 z-40">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-6 h-6 text-primary" />
              <span className="font-display text-xl font-semibold text-foreground">BinGoals</span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeSelector />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="focus:outline-none focus:ring-2 focus:ring-ring rounded-full">
                    <Avatar className="w-8 h-8 cursor-pointer">
                      <AvatarImage src={session.user.image || undefined} />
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
                  <DropdownMenuItem
                    onClick={() => signOut()}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center min-h-[80vh] px-4"
        >
          <div className="max-w-md w-full text-center space-y-8">
            <div className="mx-auto w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Target className="w-10 h-10 text-primary" />
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-display font-semibold text-foreground">
                Create Your First Board
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Start tracking your goals with a beautiful bingo-style board.
                Create boards for different areas of your life.
              </p>
            </div>

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="gap-2 px-8">
                  <Plus className="w-5 h-5" />
                  Create Board
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Board</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="board-title">Board Name</Label>
                    <Input
                      id="board-title"
                      placeholder="e.g., Career Goals 2026"
                      value={newBoardTitle}
                      onChange={(e) => setNewBoardTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleCreateBoard();
                      }}
                    />
                  </div>
                  <Button
                    onClick={handleCreateBoard}
                    disabled={!newBoardTitle.trim() || isCreating}
                    className="w-full"
                  >
                    {isCreating ? "Creating..." : "Create Board"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <div className="pt-4 flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Track progress
              </span>
              <span className="flex items-center gap-1.5">
                <Target className="w-4 h-4" />
                Set mini-goals
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Logged in with boards - show dashboard
  return (
    <div className="min-h-screen noise-bg">
      {/* Header */}
      <header className="header-glass sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-6 h-6 text-primary" />
              <span className="font-display text-xl font-semibold text-foreground">BinGoals</span>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/boards">
                <Button variant="outline" size="sm" className="gap-2">
                  <LayoutGrid className="w-4 h-4" />
                  <span className="hidden sm:inline">All Boards</span>
                </Button>
              </Link>
              <ThemeSelector />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="focus:outline-none focus:ring-2 focus:ring-ring rounded-full">
                    <Avatar className="w-8 h-8 cursor-pointer">
                      <AvatarImage src={session.user.image || undefined} />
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
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
            Welcome back{session.user.name ? `, ${session.user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="text-muted-foreground">
            Here's how your goals are progressing in {currentYear}
          </p>
        </motion.div>

        {/* Stats Overview */}
        <DashboardStats boards={boards} year={currentYear} />

        {/* Recent Boards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-semibold text-foreground">
              Your Boards
            </h2>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Board
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Board</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="board-title-2">Board Name</Label>
                    <Input
                      id="board-title-2"
                      placeholder="e.g., Career Goals 2026"
                      value={newBoardTitle}
                      onChange={(e) => setNewBoardTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleCreateBoard();
                      }}
                    />
                  </div>
                  <Button
                    onClick={handleCreateBoard}
                    disabled={!newBoardTitle.trim() || isCreating}
                    className="w-full"
                  >
                    {isCreating ? "Creating..." : "Create Board"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {boards.slice(0, 6).map((board, index) => (
              <BoardCard
                key={board.id}
                board={board}
                index={index}
                onRename={renameBoard}
                onDelete={deleteBoard}
                onSetDefault={setDefaultBoard}
                totalBoards={boards.length}
              />
            ))}
          </div>

          {boards.length > 6 && (
            <div className="text-center pt-4">
              <Link href="/boards">
                <Button variant="outline" className="gap-2">
                  View All {boards.length} Boards
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
