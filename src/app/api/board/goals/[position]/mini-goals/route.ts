import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// POST /api/board/goals/[position]/mini-goals - Add a mini-goal
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ position: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const year = new Date().getFullYear();
  const { position } = await params;
  const positionNum = parseInt(position, 10);

  if (isNaN(positionNum)) {
    return NextResponse.json({ error: "Invalid position" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { title, percentage } = body;

    if (!title || typeof percentage !== "number") {
      return NextResponse.json(
        { error: "Title and percentage are required" },
        { status: 400 }
      );
    }

    const board = await db.board.findUnique({
      where: {
        userId_year: {
          userId: session.user.id,
          year,
        },
      },
    });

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

// DELETE /api/board/goals/[position]/mini-goals?id=xxx - Delete a mini-goal
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ position: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const year = new Date().getFullYear();
  const { position } = await params;
  const positionNum = parseInt(position, 10);

  if (isNaN(positionNum)) {
    return NextResponse.json({ error: "Invalid position" }, { status: 400 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const miniGoalId = searchParams.get("id");

    if (!miniGoalId) {
      return NextResponse.json(
        { error: "Mini-goal ID is required" },
        { status: 400 }
      );
    }

    const board = await db.board.findUnique({
      where: {
        userId_year: {
          userId: session.user.id,
          year,
        },
      },
    });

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

    // Verify mini-goal belongs to this goal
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

// PATCH /api/board/goals/[position]/mini-goals - Update mini-goal (toggle completion, edit title/percentage)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ position: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const year = new Date().getFullYear();
  const { position } = await params;
  const positionNum = parseInt(position, 10);

  if (isNaN(positionNum)) {
    return NextResponse.json({ error: "Invalid position" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { id, isComplete, title, percentage } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Mini-goal ID is required" },
        { status: 400 }
      );
    }

    // At least one field to update must be provided
    if (typeof isComplete !== "boolean" && !title && typeof percentage !== "number") {
      return NextResponse.json(
        { error: "At least one field to update is required (isComplete, title, or percentage)" },
        { status: 400 }
      );
    }

    const board = await db.board.findUnique({
      where: {
        userId_year: {
          userId: session.user.id,
          year,
        },
      },
    });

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

    // Verify mini-goal belongs to this goal
    const miniGoal = goal.miniGoals.find((mg) => mg.id === id);
    if (!miniGoal) {
      return NextResponse.json(
        { error: "Mini-goal not found" },
        { status: 404 }
      );
    }

    // Build update data
    const updateData: { isComplete?: boolean; title?: string; percentage?: number } = {};
    if (typeof isComplete === "boolean") updateData.isComplete = isComplete;
    if (title) updateData.title = title;
    if (typeof percentage === "number") updateData.percentage = percentage;

    // Update mini-goal
    const updatedMiniGoal = await db.miniGoal.update({
      where: { id },
      data: updateData,
    });

    // Calculate new progress from all mini-goals (with updated values)
    const allMiniGoals = goal.miniGoals.map((mg) =>
      mg.id === id ? { ...mg, ...updateData } : mg
    );
    const newProgress = allMiniGoals
      .filter((mg) => mg.isComplete)
      .reduce((sum, mg) => sum + mg.percentage, 0);

    // Update goal progress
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
