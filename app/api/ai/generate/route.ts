import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { generateArticle, generateExcerpt, generateSeoMeta, generateTagSuggestions } from "@/lib/ai/claude";
import { generateArticleSchema } from "@/lib/validations";
import { aiRateLimiter } from "@/lib/cache/redis";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id!;
  const { success, remaining } = await aiRateLimiter.limit(userId);
  if (!success) {
    return NextResponse.json(
      { error: "AI rate limit exceeded. You can generate 10 articles per hour." },
      { status: 429, headers: { "X-RateLimit-Remaining": remaining.toString() } }
    );
  }

  try {
    const body = await req.json();
    const validated = generateArticleSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: "Validation failed", details: validated.error.flatten() }, { status: 400 });
    }

    const result = await generateArticle(validated.data, userId);
    return NextResponse.json({ data: result });
  } catch (err) {
    console.error("AI generate error:", err);
    return NextResponse.json({ error: "AI generation failed" }, { status: 500 });
  }
}
