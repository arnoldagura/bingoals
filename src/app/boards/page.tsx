"use client";

import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Plus, LayoutGrid, ArrowLeft } from "lucide-react";
import { useBoards } from "@/hooks/use-boards";
import { BoardCard } from "@/components/dashboard/index";
import { Button } from "@/components/ui/button";
import { ThemeSelector } from "@/components/theme-selector";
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

export default function BoardsPage() {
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

  const handleCreateBoard = async () => {
    if (!newBoardTitle.trim()) return;
    setIsCreating(true);
    await createBoard(newBoardTitle.trim());
    setNewBoardTitle("");
    setIsCreateOpen(false);
    setIsCreating(false);
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen noise-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen noise-bg flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-2xl font-display font-semibold text-foreground">
            Sign in to view your boards
          </h1>
          <Link href="/login">
            <Button>Sign In</Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen noise-bg">
      {/* Header */}
      <header className="sticky top-0 z-40 header-glass">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-muted-foreground" />
              </Link>
              <div>
                <h1 className="text-2xl font-display font-semibold text-foreground">
                  Your Boards
                </h1>
                <p className="text-sm text-muted-foreground">
                  {boards.length} board{boards.length !== 1 ? "s" : ""} total
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeSelector />
              <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">New Board</span>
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
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {boards.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center min-h-[50vh] text-center"
          >
            <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-6">
              <LayoutGrid className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-display font-semibold text-foreground mb-2">
              No boards yet
            </h2>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Create your first board to start tracking your goals with a beautiful bingo grid.
            </p>
            <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Create Your First Board
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {boards.map((board, index) => (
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
        )}
      </main>
    </div>
  );
}
