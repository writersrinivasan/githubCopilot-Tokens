import { Annotation, StateGraph } from "@langchain/langgraph";
import { ChatGroq } from "@langchain/groq";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { labs } from "../../../lib/workshop";

export const runtime = "nodejs";

const CoachState = Annotation.Root({
  question: Annotation(),
  lab: Annotation(),
  answer: Annotation(),
});

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Please send a valid JSON request." }, { status: 400 });
  }

  const { provider, apiKey, model, question, labId } = body || {};
  const lab = labs.find((item) => item.id === labId);
  if (!["groq", "openai"].includes(provider) || typeof apiKey !== "string" ||
      !apiKey.trim() || apiKey.length > 500 || typeof model !== "string" ||
      !model.trim() || model.length > 120 || typeof question !== "string" ||
      !question.trim() || question.length > 4000 || !lab) {
    return Response.json({ error: "Choose a provider and lab, then provide a model, API key and question (up to 4,000 characters)." }, { status: 400 });
  }

  try {
    const chat = provider === "groq"
      ? new ChatGroq({ apiKey: apiKey.trim(), model: model.trim(), temperature: 0.3, maxRetries: 0 })
      : new ChatOpenAI({ apiKey: apiKey.trim(), model: model.trim(), temperature: 0.3, maxRetries: 0 });

    const graph = new StateGraph(CoachState)
      .addNode("coach", async (state) => {
        const result = await chat.invoke([
          new SystemMessage(`You are a practical mentor for a three-hour GitHub Copilot token-efficiency workshop. Help participants learn by doing, not by delivering a lecture. Give concise, actionable guidance, a concrete next step and a way to verify it. Do not claim to see their files, Copilot token usage, or run tools. Do not invent token counts, prices, Copilot features, or GitHub commands. Distinguish estimates from measured usage. Never ask for secrets. Current lab: ${state.lab.title}. Scenario: ${state.lab.scenario}. Technique: ${state.lab.technique}. Exercise: ${state.lab.challenge}`),
          new HumanMessage(state.question),
        ]);
        const answer = typeof result.content === "string"
          ? result.content
          : result.content.filter((part) => part.type === "text").map((part) => part.text).join("\n");
        if (!answer.trim()) throw new Error("The provider returned an empty response.");
        return { answer };
      })
      .addEdge("__start__", "coach")
      .addEdge("coach", "__end__")
      .compile();
    const result = await graph.invoke({ question: question.trim(), lab });
    return Response.json({ answer: result.answer });
  } catch (error) {
    console.error("Coach provider request failed:", error?.name);
    return Response.json({ error: "The AI provider request failed. Check your key, model availability and provider account, then try again." }, { status: 502 });
  }
}
