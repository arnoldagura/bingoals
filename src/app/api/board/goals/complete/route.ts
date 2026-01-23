import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { position, obstacles, victories, notes, iconName, imageUrl, reflectionPrompt, reflectionAnswer, boardId } = body;

    if (typeof position !== "number") {
      return NextResponse.json(
        { error: "Position is required" },
        { status: 400 }
      );
    }

    let board;
    if (boardId) {
      board = await db.board.findFirst({
        where: { id: boardId, userId: session.user.id },
      });
    } else {
      board = await db.board.findFirst({
        where: { userId: session.user.id, isDefault: true },
      });
      if (!board) {
        board = await db.board.findFirst({
          where: { userId: session.user.id },
        });
      }
    }

    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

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

    const updatedGoal = await db.$transaction(async (tx) => {
      await tx.goal.update({
        where: { id: goal.id },
        data: {
          isCompleted: true,
          completedAt: new Date(),
          progress: 100,
          iconName: iconName || null,
          imageUrl: imageUrl || null,
        },
      });

      if (obstacles || victories || notes) {
        await tx.reflection.upsert({
          where: { goalId: goal.id },
          update: {
            obstacles: obstacles || "",
            victories: victories || "",
            notes: notes || null,
            reflectionPrompt: reflectionPrompt || null,
            reflectionAnswer: reflectionAnswer || null,
          },
          create: {
            goalId: goal.id,
            obstacles: obstacles || "",
            victories: victories || "",
            notes: notes || null,
            reflectionPrompt: reflectionPrompt || null,
            reflectionAnswer: reflectionAnswer || null,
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
    console.error("Failed to complete goal:", error);
    return NextResponse.json(
      { error: "Failed to complete goal" },
      { status: 500 }
    );
  }
}
