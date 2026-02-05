import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// GET /api/boards - List all user's boards
export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const boards = await db.board.findMany({
      where: { userId: session.user.id },
      include: {
        goals: {
          select: { id: true, isCompleted: true, isGraceSquare: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Transform to BoardSummary format (exclude grace squares from counts)
    const boardSummaries = boards.map((board) => {
      const regularGoals = board.goals.filter((g) => !g.isGraceSquare);
      return {
        id: board.id,
        title: board.title,
        year: board.year,
        isDefault: board.isDefault,
        goalCount: regularGoals.length,
        completedCount: regularGoals.filter((g) => g.isCompleted).length,
      };
    });

    // Sort with default board first
    boardSummaries.sort((a, b) => {
      if (a.isDefault && !b.isDefault) return -1;
      if (!a.isDefault && b.isDefault) return 1;
      return 0;
    });

    return NextResponse.json(boardSummaries);
  } catch (error) {
    console.error("Failed to fetch boards:", error);
    return NextResponse.json(
      { error: "Failed to fetch boards" },
      { status: 500 }
    );
  }
}

// POST /api/boards - Create a new board
export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, gridSize = 5 } = body;

    if (!title || typeof title !== "string") {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const year = new Date().getFullYear();

    // Check if this is the user's first board (make it default)
    const existingBoards = await db.board.count({
      where: { userId: session.user.id },
    });
    const isDefault = existingBoards === 0;

    const centerPosition = Math.floor((gridSize * gridSize) / 2);
    const isOddGrid = gridSize % 2 === 1;

    // Create board first
    const board = await db.board.create({
      data: {
        userId: session.user.id,
        year,
        title,
        gridSize,
        isDefault,
        graceSquareTitle: "Grace",
      },
    });

    // Create Grace Square for odd grids
    if (isOddGrid) {
      await db.goal.create({
        data: {
          boardId: board.id,
          position: centerPosition,
          title: "Grace",
          progress: 100,
          isCompleted: true,
          isGraceSquare: true,
          iconName: "sparkles",
          completedAt: new Date(),
        },
      });
    }

    // Fetch the complete board with goals
    const completeBoard = await db.board.findUnique({
      where: { id: board.id },
      include: {
        goals: {
          include: {
            reflection: true,
            miniGoals: true,
          },
        },
      },
    });

    return NextResponse.json(completeBoard);
  } catch (error) {
    console.error("Failed to create board:", error);
    return NextResponse.json(
      { error: "Failed to create board" },
      { status: 500 }
    );
  }
}
