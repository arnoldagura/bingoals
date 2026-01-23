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
    const { title, description, progress, iconName, imageUrl, reflection, boardId } = body;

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
        reflection: true,
      },
    });

    if (!goal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    const updatedGoal = await db.$transaction(async (tx) => {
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
