import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { improveText, generateExcerpt, generateSeoMeta, generateTagSuggestions, translateContent } from "@/lib/ai/claude";
import { improveTextSchema, translateContentSchema } from "@/lib/validations";
import { aiRateLimiter } from "@/lib/cache/redis";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = session.user.id!;
  const { success } = await aiRateLimiter.limit(userId);
  if (!success) {
    return NextResponse.json({ error: "AI rate limit exceeded" }, { status: 429 });
  }

  try {
    const body = await req.json();
    const { action, ...data } = body;

    let result: any;

    switch (action) {
      case "improve":
      case "summarize":
      case "expand":
      case "simplify":
      case "professional":
      case "casual": {
        const validated = improveTextSchema.safeParse({ text: data.text, instruction: action });
        if (!validated.success) {
          return NextResponse.json({ error: "Validation failed" }, { status: 400 });
        }
        result = await improveText(validated.data.text, validated.data.instruction, userId);
        break;
      }
      case "excerpt": {
        if (!data.content) return NextResponse.json({ error: "Content required" }, { status: 400 });
        result = await generateExcerpt(data.content, userId);
        break;
      }
      case "seo": {
        if (!data.title || !data.content) return NextResponse.json({ error: "Title and content required" }, { status: 400 });
        result = await generateSeoMeta(data.title, data.content, userId);
        break;
      }
      case "tags": {
        if (!data.content) return NextResponse.json({ error: "Content required" }, { status: 400 });
        result = await generateTagSuggestions(data.content, userId);
        break;
      }
      case "translate": {
        const validated = translateContentSchema.safeParse(data);
        if (!validated.success) return NextResponse.json({ error: "Validation failed" }, { status: 400 });
        result = await translateContent(validated.data.content, validated.data.targetLang, userId);
        break;
      }
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    return NextResponse.json({ data: result });
  } catch (err) {
    console.error("AI improve error:", err);
    return NextResponse.json({ error: "AI processing failed" }, { status: 500 });
  }
}
