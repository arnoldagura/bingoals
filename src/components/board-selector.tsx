"use client";

import { useState } from "react";
import { ChevronDown, Plus, Check, Pencil, Trash2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { BoardSummary } from "@/types";

interface BoardSelectorProps {
  boards: BoardSummary[];
  activeBoardId: string | null;
  onSelectBoard: (boardId: string) => void;
  onCreateBoard: (title: string, gridSize?: number) => Promise<unknown>;
  onRenameBoard: (boardId: string, title: string) => Promise<boolean>;
  onDeleteBoard: (boardId: string) => Promise<boolean>;
  onSetDefault: (boardId: string) => Promise<boolean>;
}

export function BoardSelector({
  boards,
  activeBoardId,
  onSelectBoard,
  onCreateBoard,
  onRenameBoard,
  onDeleteBoard,
  onSetDefault,
}: BoardSelectorProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState("");
  const [editingBoard, setEditingBoard] = useState<BoardSummary | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeBoard = boards.find((b) => b.id === activeBoardId);
  const currentYear = new Date().getFullYear();
  const defaultBoardTitle = `My ${currentYear} Goals`;

  const openCreateDialog = () => {
    setNewBoardTitle(defaultBoardTitle);
    setIsCreateOpen(true);
  };

  const handleCreate = async () => {
    if (!newBoardTitle.trim()) return;
    setIsSubmitting(true);
    await onCreateBoard(newBoardTitle.trim());
    setNewBoardTitle("");
    setIsCreateOpen(false);
    setIsSubmitting(false);
  };

  const handleRename = async () => {
    if (!editingBoard || !newBoardTitle.trim()) return;
    setIsSubmitting(true);
    await onRenameBoard(editingBoard.id, newBoardTitle.trim());
    setNewBoardTitle("");
    setEditingBoard(null);
    setIsRenameOpen(false);
    setIsSubmitting(false);
  };

  const handleDelete = async () => {
    if (!editingBoard) return;
    setIsSubmitting(true);
    await onDeleteBoard(editingBoard.id);
    setEditingBoard(null);
    setIsDeleteOpen(false);
    setIsSubmitting(false);
  };

  const openRename = (board: BoardSummary) => {
    setEditingBoard(board);
    setNewBoardTitle(board.title);
    setIsRenameOpen(true);
  };

  const openDelete = (board: BoardSummary) => {
    setEditingBoard(board);
    setIsDeleteOpen(true);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2 max-w-[200px]">
            <span className="truncate">{activeBoard?.title || "Select Board"}</span>
            <ChevronDown className="w-4 h-4 shrink-0" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          {boards.map((board) => (
            <div key={board.id} className="flex items-center group">
              <DropdownMenuItem
                onClick={() => onSelectBoard(board.id)}
                className="flex-1 cursor-pointer"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {board.id === activeBoardId && (
                    <Check className="w-4 h-4 text-green-600 shrink-0" />
                  )}
                  {board.id !== activeBoardId && <div className="w-4" />}
                  <span className="truncate">{board.title}</span>
                  {board.isDefault && (
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                  )}
                </div>
                <span className="text-xs text-neutral-400 ml-2">
                  {board.completedCount}/{board.goalCount}
                </span>
              </DropdownMenuItem>
              {/* Action buttons - visible on hover */}
              <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openRename(board);
                  }}
                  className="p-1.5 hover:bg-neutral-100 rounded"
                  title="Rename"
                >
                  <Pencil className="w-3.5 h-3.5 text-neutral-500" />
                </button>
                {!board.isDefault && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSetDefault(board.id);
                    }}
                    className="p-1.5 hover:bg-neutral-100 rounded"
                    title="Set as default"
                  >
                    <Star className="w-3.5 h-3.5 text-neutral-500" />
                  </button>
                )}
               
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openDelete(board);
                  }}
                  className="p-1.5 hover:bg-red-50 rounded"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-500" />
                </button>
              
              </div>
            </div>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={openCreateDialog}
            className="cursor-pointer text-neutral-600"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create new board
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Create Board Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Create New Board</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="Enter board name..."
              value={newBoardTitle}
              onChange={(e) => setNewBoardTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              autoFocus
            />
            <p className="text-xs text-muted-foreground mt-2">
              Examples: Career Goals, Health & Fitness, Personal Growth
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={!newBoardTitle.trim() || isSubmitting}>
              {isSubmitting ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename Board Dialog */}
      <Dialog open={isRenameOpen} onOpenChange={setIsRenameOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Rename Board</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="Board name"
              value={newBoardTitle}
              onChange={(e) => setNewBoardTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRename()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRenameOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRename} disabled={!newBoardTitle.trim() || isSubmitting}>
              {isSubmitting ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Board Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete Board</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-neutral-600">
              Are you sure you want to delete &quot;{editingBoard?.title}&quot;? This will permanently
              remove all goals and progress. This action cannot be undone.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}>
              {isSubmitting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
