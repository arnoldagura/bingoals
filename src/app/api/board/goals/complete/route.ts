import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// POST /api/board/goals/complete - Mark a goal as complete with reflection
export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const year = new Date().getFullYear();

  try {
    const body = await request.json();
    const { position, obstacles, victories, notes, iconName, imageUrl } = body;

    if (typeof position !== "number") {
      return NextResponse.json(
        { error: "Position is required" },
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

    // Find the goal
    const goal = await db.goal.findUnique({
      where: {
        boardId_position: {
          boardId: board.id,
          position,
        },
      },
    });

    if (!goal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    // Update goal and create/update reflection in a transaction
    const updatedGoal = await db.$transaction(async (tx) => {
      // Update the goal
      const updated = await tx.goal.update({
        where: { id: goal.id },
        data: {
          isCompleted: true,
          completedAt: new Date(),
          progress: 100,
          iconName: iconName || null,
          imageUrl: imageUrl || null,
        },
      });

      // Upsert reflection
      if (obstacles || victories || notes) {
        await tx.reflection.upsert({
          where: { goalId: goal.id },
          update: {
            obstacles: obstacles || "",
            victories: victories || "",
            notes: notes || null,
          },
          create: {
            goalId: goal.id,
            obstacles: obstacles || "",
            victories: victories || "",
            notes: notes || null,
          },
        });
      }

      // Return with reflection
      return tx.goal.findUnique({
        where: { id: goal.id },
        include: { reflection: true },
      });
    });

    return NextResponse.json(updatedGoal);
  } catch (error) {
    console.error("Failed to complete goal:", error);
    return NextResponse.json(
      { error: "Failed to complete goal" },
      { status: 500 }
    );
  }
}
