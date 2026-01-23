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
    const { position, title, description, progress, boardId } = body;

    if (typeof position !== "number" || !title) {
      return NextResponse.json(
        { error: "Position and title are required" },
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

    const goal = await db.goal.upsert({
      where: {
        boardId_position: {
          boardId: board.id,
          position,
        },
      },
      update: {
        title,
        description: description || null,
        progress: progress ?? 0,
      },
      create: {
        boardId: board.id,
        position,
        title,
        description: description || null,
        progress: progress ?? 0,
      },
      include: {
        reflection: true,
        miniGoals: true,
      },
    });

    return NextResponse.json(goal);
  } catch (error) {
    console.error("Failed to save goal:", error);
    return NextResponse.json({ error: "Failed to save goal" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const position = searchParams.get("position");
    const boardId = searchParams.get("boardId");

    if (position === null) {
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

    await db.goal.delete({
      where: {
        boardId_position: {
          boardId: board.id,
          position: parseInt(position, 10),
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete goal:", error);
    return NextResponse.json(
      { error: "Failed to delete goal" },
      { status: 500 }
    );
  }
}
