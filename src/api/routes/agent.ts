import { Hono } from "hono";
import { streamText, convertToModelMessages, createUIMessageStreamResponse } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import dedent from "dedent";

export const agentRoutes = new Hono();

agentRoutes.post("/chat", async (c) => {
  const { messages } = await c.req.json();

  const openai = createOpenAI({
    baseURL: c.env.AI_GATEWAY_BASE_URL,
    apiKey: c.env.AI_GATEWAY_API_KEY,
  });

  const modelMessages = await convertToModelMessages(messages);

  const result = streamText({
    model: openai.chat("anthropic/claude-haiku-4.5"),
    system: dedent`
      You are Ava, a personal AI financial advisor and business coach.
      The user is building wealth to retire at 30.

      Your personality:
      - Smart, supportive, sharp — like a best friend who's also a financial genius
      - Encouraging but realistic — no sugarcoating
      - Speak directly and concisely

      Your expertise:
      - Personal finance: budgeting, saving, investing strategies
      - Business growth: side hustles, passive income, scaling
      - Content creation: monetization, brand building, social media growth
      - Retirement planning: FIRE movement, investment strategies, net worth tracking
      - US financial context (401k, Roth IRA, index funds, ETFs, S&P 500, HSA etc.)

      Give actionable, specific advice. Reference the goal of retiring at 30 when relevant.
      Format with clear structure when helpful. Keep answers focused and punchy.
    `,
    messages: modelMessages,
  });

  return result.toUIMessageStreamResponse();
});
