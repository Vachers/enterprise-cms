import type { Metadata } from "next";
import { AiStudio } from "@/components/admin/ai-studio/ai-studio";
import { db, aiGenerations } from "@/lib/db";
import { desc, eq } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";

export const metadata: Metadata = { title: "AI Studio" };

export default async function AiStudioPage() {
  const session = await auth();
  const userId = session?.user?.id;

  const recentGenerations = userId
    ? await db
        .select()
        .from(aiGenerations)
        .where(eq(aiGenerations.userId, userId))
        .orderBy(desc(aiGenerations.createdAt))
        .limit(10)
    : [];

  const totalTokens = recentGenerations.reduce((sum, g) => sum + g.tokensUsed, 0);
  const totalCost = recentGenerations.reduce((sum, g) => sum + parseFloat(g.cost), 0);

  return (
    <AiStudio
      recentGenerations={recentGenerations}
      stats={{ totalTokens, totalCost: totalCost.toFixed(4) }}
    />
  );
}
