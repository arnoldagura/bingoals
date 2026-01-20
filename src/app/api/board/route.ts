import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// GET /api/board - Get user's board for current year
export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const year = new Date().getFullYear();

  try {
  console.log('arnold here session.user.id', session.user.id);
  console.log('arnold here year', year);
  
  // Find or create board for this user and year
    let board = await db.board.findUnique({
      where: {
        userId_year: {
          userId: session.user.id,
          year,
        },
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

    // Create board if it doesn't exist
    if (!board) {
      board = await db.board.create({
        data: {
          userId: session.user.id,
          year,
          title: `My ${year} Goals`,
          gridSize: 5,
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

    return NextResponse.json(board);
  } catch (error) {
    console.error("Failed to fetch board:", error);
    return NextResponse.json(
      { error: "Failed to fetch board" },
      { status: 500 }
    );
  }
}
