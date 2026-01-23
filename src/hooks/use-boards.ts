import { useState, useEffect, useCallback } from "react";
import { BoardSummary } from "@/types";

const ACTIVE_BOARD_KEY = "bingoals-active-board";

export function useBoards(userId: string | undefined) {
  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load boards list
  const fetchBoards = useCallback(async () => {
    if (!userId) {
      setBoards([]);
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/boards");
      if (response.ok) {
        const data = await response.json();
        setBoards(data);

        // Set active board from localStorage or default
        const storedBoardId = localStorage.getItem(ACTIVE_BOARD_KEY);
        const validStoredBoard = data.find(
          (b: BoardSummary) => b.id === storedBoardId
        );

        if (validStoredBoard) {
          setActiveBoardId(validStoredBoard.id);
        } else {
          // Use default board or first board
          const defaultBoard = data.find((b: BoardSummary) => b.isDefault);
          setActiveBoardId(defaultBoard?.id || data[0]?.id || null);
        }
      } else {
        // Non-401 errors are logged (401 is expected when not logged in)
        if (response.status !== 401) {
          const errorData = await response.json().catch(() => ({}));
          console.error("Failed to fetch boards:", response.status, errorData);
        }
        setBoards([]);
      }
    } catch (error) {
      console.error("Failed to fetch boards:", error);
      setBoards([]);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchBoards();
  }, [fetchBoards]);

  // Save active board to localStorage when it changes
  useEffect(() => {
    if (activeBoardId) {
      localStorage.setItem(ACTIVE_BOARD_KEY, activeBoardId);
    }
  }, [activeBoardId]);

  // Create new board
  const createBoard = useCallback(
    async (title: string, gridSize: number = 5) => {
      if (!userId) return null;

      try {
        const response = await fetch("/api/boards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, gridSize }),
        });

        if (response.ok) {
          const newBoard = await response.json();
          await fetchBoards(); // Refresh list
          setActiveBoardId(newBoard.id); // Switch to new board
          return newBoard;
        }
      } catch (error) {
        console.error("Failed to create board:", error);
      }
      return null;
    },
    [userId, fetchBoards]
  );

  // Delete board
  const deleteBoard = useCallback(
    async (boardId: string) => {
      if (!userId) return false;

      try {
        const response = await fetch(`/api/boards/${boardId}`, {
          method: "DELETE",
        });

        if (response.ok) {
          await fetchBoards(); // Refresh list
          // If deleted active board, switch to another
          if (activeBoardId === boardId) {
            const remaining = boards.filter((b) => b.id !== boardId);
            setActiveBoardId(remaining[0]?.id || null);
          }
          return true;
        }
      } catch (error) {
        console.error("Failed to delete board:", error);
      }
      return false;
    },
    [userId, fetchBoards, activeBoardId, boards]
  );

  // Rename board
  const renameBoard = useCallback(
    async (boardId: string, title: string) => {
      if (!userId) return false;

      try {
        const response = await fetch(`/api/boards/${boardId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        });

        if (response.ok) {
          await fetchBoards();
          return true;
        }
      } catch (error) {
        console.error("Failed to rename board:", error);
      }
      return false;
    },
    [userId, fetchBoards]
  );

  // Set default board
  const setDefaultBoard = useCallback(
    async (boardId: string) => {
      if (!userId) return false;

      try {
        const response = await fetch(`/api/boards/${boardId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isDefault: true }),
        });

        if (response.ok) {
          await fetchBoards();
          return true;
        }
      } catch (error) {
        console.error("Failed to set default board:", error);
      }
      return false;
    },
    [userId, fetchBoards]
  );

  // Switch active board
  const switchBoard = useCallback((boardId: string) => {
    setActiveBoardId(boardId);
  }, []);

  return {
    boards,
    activeBoardId,
    isLoading,
    createBoard,
    deleteBoard,
    renameBoard,
    setDefaultBoard,
    switchBoard,
    refreshBoards: fetchBoards,
  };
}
