import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

interface ReflectionInput {
  goalTitle: string;
  obstacles: string;
  victories: string;
  notes?: string;
}

export async function POST(request: NextRequest) {
  try {
    const { reflections, year } = (await request.json()) as {
      reflections: ReflectionInput[];
      year: number;
    };

    if (!reflections || reflections.length === 0) {
      return NextResponse.json(
        { error: "No reflections provided" },
        { status: 400 }
      );
    }

    // Format reflections for the prompt
    const reflectionsSummary = reflections
      .map(
        (r, i) => `
Goal ${i + 1}: "${r.goalTitle}"
- Obstacles overcome: ${r.obstacles}
- Victories celebrated: ${r.victories}
${r.notes ? `- Additional notes: ${r.notes}` : ""}
`
      )
      .join("\n");

    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      system: `You are a warm, inspiring narrative writer who creates personalized year-in-review stories.
Your writing style is:
- Warm and celebratory, but not cheesy
- Personal and reflective
- Concise yet impactful
- Uses vivid, specific language
- Acknowledges both struggles and triumphs

Generate a narrative summary (2-3 paragraphs) that synthesizes the user's goal reflections into a cohesive story of their year. Focus on the emotional journey, growth, and transformation. End with an uplifting note about what they've become through this journey.`,
      prompt: `Create a narrative summary of this person's ${year} journey based on their completed goals and reflections:

${reflectionsSummary}

Write a warm, personalized narrative that tells the story of their year.`,
    });

    return NextResponse.json({ narrative: text });
  } catch (error) {
    console.error("AI narrative generation failed:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to generate narrative", details: errorMessage },
      { status: 500 }
    );
  }
}
