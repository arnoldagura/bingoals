import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// PATCH /api/boards/[id] - Update board (rename, set default)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    // Verify board belongs to user
    const existingBoard = await db.board.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existingBoard) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    const body = await request.json();
    const { title, isDefault } = body;

    // If setting as default, unset other boards first
    if (isDefault === true) {
      await db.board.updateMany({
        where: { userId: session.user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    const board = await db.board.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(isDefault !== undefined && { isDefault }),
      },
    });

    return NextResponse.json(board);
  } catch (error) {
    console.error("Failed to update board:", error);
    return NextResponse.json(
      { error: "Failed to update board" },
      { status: 500 }
    );
  }
}

// DELETE /api/boards/[id] - Delete a board
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    // Verify board belongs to user
    const existingBoard = await db.board.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existingBoard) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 });
    }

    // Don't allow deleting the last board
    // const boardCount = await db.board.count({
    //   where: { userId: session.user.id },
    // });

    // if (boardCount <= 1) {
    //   return NextResponse.json(
    //     { error: "Cannot delete your only board" },
    //     { status: 400 }
    //   );
    // }

    // If deleting default board, set another as default
    if (existingBoard.isDefault) {
      const anotherBoard = await db.board.findFirst({
        where: { userId: session.user.id, id: { not: id } },
      });
      if (anotherBoard) {
        await db.board.update({
          where: { id: anotherBoard.id },
          data: { isDefault: true },
        });
      }
    }

    await db.board.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete board:", error);
    return NextResponse.json(
      { error: "Failed to delete board" },
      { status: 500 }
    );
  }
}
