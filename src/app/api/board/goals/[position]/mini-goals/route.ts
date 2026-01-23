import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

async function findBoard(userId: string, boardId?: string) {
  if (boardId) {
    return db.board.findFirst({
      where: { id: boardId, userId },
    });
  }
  const defaultBoard = await db.board.findFirst({
    where: { userId, isDefault: true },
  });
  if (defaultBoard) return defaultBoard;
  return db.board.findFirst({ where: { userId } });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ position: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { position } = await params;
  const positionNum = parseInt(position, 10);

  if (isNaN(positionNum)) {
    return NextResponse.json({ error: "Invalid position" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { title, percentage, boardId } = body;

    if (!title || typeof percentage !== "number") {
      return NextResponse.json(
        { error: "Title and percentage are required" },
        { status: 400 }
      );
    }

    const board = await findBoard(session.user.id, boardId);

    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    const goal = await db.goal.findUnique({
      where: {
        boardId_position: {
          boardId: board.id,
          position: positionNum,
        },
      },
    });

    if (!goal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    const miniGoal = await db.miniGoal.create({
      data: {
        goalId: goal.id,
        title,
        percentage,
      },
    });

    return NextResponse.json(miniGoal);
  } catch (error) {
    console.error("Failed to create mini-goal:", error);
    return NextResponse.json(
      { error: "Failed to create mini-goal" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ position: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { position } = await params;
  const positionNum = parseInt(position, 10);

  if (isNaN(positionNum)) {
    return NextResponse.json({ error: "Invalid position" }, { status: 400 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const miniGoalId = searchParams.get("id");
    const boardId = searchParams.get("boardId") || undefined;

    if (!miniGoalId) {
      return NextResponse.json(
        { error: "Mini-goal ID is required" },
        { status: 400 }
      );
    }

    const board = await findBoard(session.user.id, boardId);

    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    const goal = await db.goal.findUnique({
      where: {
        boardId_position: {
          boardId: board.id,
          position: positionNum,
        },
      },
    });

    if (!goal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    const miniGoal = await db.miniGoal.findFirst({
      where: {
        id: miniGoalId,
        goalId: goal.id,
      },
    });

    if (!miniGoal) {
      return NextResponse.json(
        { error: "Mini-goal not found" },
        { status: 404 }
      );
    }

    await db.miniGoal.delete({
      where: { id: miniGoalId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete mini-goal:", error);
    return NextResponse.json(
      { error: "Failed to delete mini-goal" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ position: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { position } = await params;
  const positionNum = parseInt(position, 10);

  if (isNaN(positionNum)) {
    return NextResponse.json({ error: "Invalid position" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { id, isComplete, title, percentage, boardId } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Mini-goal ID is required" },
        { status: 400 }
      );
    }

    if (typeof isComplete !== "boolean" && !title && typeof percentage !== "number") {
      return NextResponse.json(
        { error: "At least one field to update is required (isComplete, title, or percentage)" },
        { status: 400 }
      );
    }

    const board = await findBoard(session.user.id, boardId);

    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    const goal = await db.goal.findUnique({
      where: {
        boardId_position: {
          boardId: board.id,
          position: positionNum,
        },
      },
      include: {
        miniGoals: true,
      },
    });

    if (!goal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    const miniGoal = goal.miniGoals.find((mg) => mg.id === id);
    if (!miniGoal) {
      return NextResponse.json(
        { error: "Mini-goal not found" },
        { status: 404 }
      );
    }

    const updateData: { isComplete?: boolean; title?: string; percentage?: number } = {};
    if (typeof isComplete === "boolean") updateData.isComplete = isComplete;
    if (title) updateData.title = title;
    if (typeof percentage === "number") updateData.percentage = percentage;

    const updatedMiniGoal = await db.miniGoal.update({
      where: { id },
      data: updateData,
    });

    const allMiniGoals = goal.miniGoals.map((mg) =>
      mg.id === id ? { ...mg, ...updateData } : mg
    );
    const newProgress = allMiniGoals
      .filter((mg) => mg.isComplete)
      .reduce((sum, mg) => sum + mg.percentage, 0);

    await db.goal.update({
      where: { id: goal.id },
      data: { progress: newProgress },
    });

    return NextResponse.json({
      miniGoal: updatedMiniGoal,
      goalProgress: newProgress,
    });
  } catch (error) {
    console.error("Failed to update mini-goal:", error);
    return NextResponse.json(
      { error: "Failed to update mini-goal" },
      { status: 500 }
    );
  }
}
