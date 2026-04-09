import Anthropic from "@anthropic-ai/sdk";
import { db, aiGenerations } from "@/lib/db";
import type { GenerateArticleInput, GenerateArticleOutput } from "@/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const MODEL = "claude-sonnet-4-6";

// Cost per 1M tokens (approximate)
const INPUT_COST_PER_M = 3.0;
const OUTPUT_COST_PER_M = 15.0;

function calculateCost(inputTokens: number, outputTokens: number): string {
  const cost = (inputTokens / 1_000_000) * INPUT_COST_PER_M + (outputTokens / 1_000_000) * OUTPUT_COST_PER_M;
  return cost.toFixed(6);
}

async function trackGeneration(data: {
  prompt: string;
  result: string;
  type: string;
  userId: string;
  postId?: string;
  inputTokens: number;
  outputTokens: number;
}) {
  const tokensUsed = data.inputTokens + data.outputTokens;
  const cost = calculateCost(data.inputTokens, data.outputTokens);

  await db.insert(aiGenerations).values({
    prompt: data.prompt,
    result: data.result,
    model: MODEL,
    tokensUsed,
    inputTokens: data.inputTokens,
    outputTokens: data.outputTokens,
    cost,
    type: data.type as any,
    userId: data.userId,
    postId: data.postId,
    status: "completed",
  });
}

export async function generateArticle(
  input: GenerateArticleInput,
  userId: string
): Promise<GenerateArticleOutput> {
  const lengthMap = { short: "600-800", medium: "1200-1500", long: "2000-2500" };
  const wordCount = lengthMap[input.length];

  const prompt = `You are an expert content writer. Generate a comprehensive, SEO-optimized article.

Topic: ${input.topic}
Tone: ${input.tone}
Target word count: ${wordCount} words
Target audience: ${input.targetAudience ?? "general readers"}
Keywords to include: ${input.keywords?.join(", ") ?? "none specified"}

Please provide your response in the following JSON format:
{
  "titles": ["Title Option 1", "Title Option 2", "Title Option 3"],
  "content": "Full article content in Markdown format...",
  "excerpt": "A compelling 2-3 sentence summary",
  "metaDescription": "SEO meta description (120-160 chars)",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "coverImagePrompt": "A detailed DALL-E prompt for the cover image"
}

The article should:
- Have a compelling introduction
- Use proper headings (H2, H3)
- Include relevant statistics or examples where appropriate
- Have a strong conclusion with a call-to-action
- Be optimized for the specified keywords
- Match the requested tone perfectly`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";

  let result: GenerateArticleOutput;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    result = JSON.parse(jsonMatch?.[0] ?? text);
  } catch {
    result = {
      titles: [input.topic],
      content: text,
      excerpt: text.slice(0, 200),
      metaDescription: text.slice(0, 160),
      tags: [],
      coverImagePrompt: `High quality blog post cover image for article about ${input.topic}`,
    };
  }

  await trackGeneration({
    prompt,
    result: JSON.stringify(result),
    type: "article",
    userId,
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  });

  return result;
}

export async function generateExcerpt(content: string, userId: string): Promise<string> {
  const prompt = `Summarize the following article in 2-3 compelling sentences for use as an excerpt. Be concise and engaging.

Article:
${content.slice(0, 3000)}

Return only the excerpt text, nothing else.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 200,
    messages: [{ role: "user", content: prompt }],
  });

  const result = response.content[0].type === "text" ? response.content[0].text.trim() : "";

  await trackGeneration({
    prompt,
    result,
    type: "excerpt",
    userId,
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  });

  return result;
}

export async function improveText(
  text: string,
  instruction: "improve" | "summarize" | "expand" | "simplify" | "professional" | "casual",
  userId: string
): Promise<string> {
  const instructionMap = {
    improve: "Improve this text for clarity, flow, and engagement. Keep the same meaning.",
    summarize: "Summarize this text concisely while keeping the key points.",
    expand: "Expand this text with more detail, examples, and depth.",
    simplify: "Simplify this text for a general audience. Use plain language.",
    professional: "Rewrite this text in a professional, formal tone.",
    casual: "Rewrite this text in a friendly, casual, conversational tone.",
  };

  const prompt = `${instructionMap[instruction]}

Text:
${text}

Return only the rewritten text, nothing else.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const result = response.content[0].type === "text" ? response.content[0].text.trim() : text;

  await trackGeneration({
    prompt,
    result,
    type: "improve",
    userId,
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  });

  return result;
}

export async function generateSeoMeta(
  title: string,
  content: string,
  userId: string
): Promise<{ seoTitle: string; seoDescription: string; keywords: string[] }> {
  const prompt = `Generate SEO metadata for this article.

Title: ${title}
Content preview: ${content.slice(0, 1000)}

Provide JSON response:
{
  "seoTitle": "Optimized title (50-60 chars)",
  "seoDescription": "Compelling meta description (120-160 chars)",
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"]
}

Return only the JSON, nothing else.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 300,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "{}";

  let result = { seoTitle: title.slice(0, 60), seoDescription: "", keywords: [] as string[] };
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    result = JSON.parse(jsonMatch?.[0] ?? "{}");
  } catch {
    // Use defaults
  }

  await trackGeneration({
    prompt,
    result: JSON.stringify(result),
    type: "seo",
    userId,
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  });

  return result;
}

export async function generateTagSuggestions(content: string, userId: string): Promise<string[]> {
  const prompt = `Analyze this article and suggest 5-8 relevant tags/categories.

Article preview: ${content.slice(0, 1500)}

Return a JSON array of tag names only. Example: ["technology", "ai", "machine-learning"]
Return only the JSON array, nothing else.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 150,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "[]";

  let tags: string[] = [];
  try {
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    tags = JSON.parse(jsonMatch?.[0] ?? "[]");
  } catch {
    // Return empty
  }

  await trackGeneration({
    prompt,
    result: JSON.stringify(tags),
    type: "tags",
    userId,
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  });

  return tags;
}

export async function translateContent(
  content: string,
  targetLang: string,
  userId: string
): Promise<string> {
  const prompt = `Translate the following content to ${targetLang}. Preserve the formatting, headings, and structure.

Content:
${content}

Return only the translated content, nothing else.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  const result = response.content[0].type === "text" ? response.content[0].text : content;

  await trackGeneration({
    prompt,
    result,
    type: "translate",
    userId,
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  });

  return result;
}

export async function streamGenerateArticle(
  input: GenerateArticleInput
): Promise<ReadableStream<Uint8Array>> {
  const lengthMap = { short: "600-800", medium: "1200-1500", long: "2000-2500" };
  const wordCount = lengthMap[input.length];

  const prompt = `Write a ${input.tone} article about "${input.topic}" for ${input.targetAudience ?? "general readers"}. 
Target length: ${wordCount} words.
Keywords: ${input.keywords?.join(", ") ?? "none"}.
Use proper Markdown formatting with headings, paragraphs, and lists.`;

  const stream = await client.messages.stream({
    model: MODEL,
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  return new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
          controller.enqueue(new TextEncoder().encode(chunk.delta.text));
        }
      }
      controller.close();
    },
  });
}
