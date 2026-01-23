import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const boardId = searchParams.get("boardId");

  try {
    let board;

    if (boardId) {
      board = await db.board.findFirst({
        where: {
          id: boardId,
          userId: session.user.id,
        },
        include: {
          goals: {
            include: {
              reflection: true,
              miniGoals: true,
            },
            orderBy: {
              position: "asc",
            },
          },
        },
      });

      if (!board) {
        return NextResponse.json({ error: "Board not found" }, { status: 404 });
      }
    } else {
      board = await db.board.findFirst({
        where: {
          userId: session.user.id,
          isDefault: true,
        },
        include: {
          goals: {
            include: {
              reflection: true,
              miniGoals: true,
            },
            orderBy: {
              position: "asc",
            },
          },
        },
      });

      if (!board) {
        board = await db.board.findFirst({
          where: { userId: session.user.id },
          include: {
            goals: {
              include: {
                reflection: true,
                miniGoals: true,
              },
              orderBy: {
                position: "asc",
              },
            },
          },
        });
      }

      if (!board) {
        const year = new Date().getFullYear();
        const gridSize = 5;
        const centerPosition = Math.floor((gridSize * gridSize) / 2);

        board = await db.board.create({
          data: {
            userId: session.user.id,
            year,
            title: `My ${year} Goals`,
            gridSize,
            isDefault: true,
            graceSquareTitle: "Grace",
            goals: {
              create: {
                position: centerPosition,
                title: "Grace",
                description: "Your free space - a gift to yourself!",
                progress: 100,
                isCompleted: true,
                isGraceSquare: true,
                iconName: "sparkles",
                completedAt: new Date(),
              },
            },
          },
          include: {
            goals: {
              include: {
                reflection: true,
                miniGoals: true,
              },
            },
          },
        });
      }
    }

    return NextResponse.json(board);
  } catch (error) {
    console.error("Failed to fetch board:", error);
    return NextResponse.json(
      { error: "Failed to fetch board" },
      { status: 500 }
    );
  }
}
