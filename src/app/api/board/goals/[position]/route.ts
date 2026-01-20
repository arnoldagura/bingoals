import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// PATCH /api/board/goals/[position] - Update a goal (including completed goals)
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
    const { title, description, progress, iconName, imageUrl, reflection } = body;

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
          position: positionNum,
        },
      },
      include: {
        reflection: true,
      },
    });

    if (!goal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    // Update goal and reflection in a transaction
    const updatedGoal = await db.$transaction(async (tx) => {
      // Update the goal
      const updated = await tx.goal.update({
        where: { id: goal.id },
        data: {
          ...(title !== undefined && { title }),
          ...(description !== undefined && { description }),
          ...(progress !== undefined && { progress }),
          ...(iconName !== undefined && { iconName }),
          ...(imageUrl !== undefined && { imageUrl }),
        },
      });

      // Update or create reflection if provided
      if (reflection) {
        await tx.reflection.upsert({
          where: { goalId: goal.id },
          update: {
            ...(reflection.obstacles !== undefined && { obstacles: reflection.obstacles }),
            ...(reflection.victories !== undefined && { victories: reflection.victories }),
            ...(reflection.notes !== undefined && { notes: reflection.notes }),
          },
          create: {
            goalId: goal.id,
            obstacles: reflection.obstacles || "",
            victories: reflection.victories || "",
            notes: reflection.notes || null,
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
    console.error("Failed to update goal:", error);
    return NextResponse.json(
      { error: "Failed to update goal" },
      { status: 500 }
    );
  }
}
