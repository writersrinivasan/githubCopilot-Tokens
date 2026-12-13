# Tokenwise: the hands-on tokenomics lab

A mentor-led, three-hour GitHub Copilot workshop, with six 30-minute business scenarios, runnable JavaScript exercises, a measurement calculator, source links and an optional BYOK AI mentor powered by LangGraph.

## Get started

Requirements: Node.js 20.9 or newer, npm, GitHub Copilot access in a supported surface, and a working knowledge of Git and a programming language. The workshop itself works without an AI-provider key; the optional mentor requires a Groq or OpenAI API key and a model available to that account.

```bash
npm install
npm run dev
```

Open the local URL printed by Next.js (usually http://localhost:3000). Open this project in your editor and use GitHub Copilot for the exercises. The exercises use Node's built-in test runner, so they need no separate test dependencies. Tests **intentionally fail** at the start; participants fix the matching `.mjs` source files.

```bash
node --test workshop-labs/checkout.test.mjs
```

To restore a single source file for a fair comparison, run the matching command below. **This overwrites the named lab's source file**, so save any work you want to keep first.

```bash
npm run reset:lab -- checkout
# Other names: pricing, support, inventory, report, fraud
```

`npm run test:labs` runs all six acceptance tests; it will fail until all six exercises are fixed. `npm run build` checks the production app.

## Facilitation plan

Before the workshop, confirm participants can open the project, run a test, and use Copilot. Arrange pairs and ask them to switch driver and observer between labs. The observer notes time, test outcome, retries, model and any usage data actually exposed by the Copilot surface. The app's timer is per lab and resets when changing labs; checklists and scorecard inputs are saved locally in the browser. The AI key is not saved by the app.

Each lab has a business brief, a timed playbook, copyable focused prompt, test, mentor questions, evidence checklist and a relevant source. Start immediately with the failing test rather than a theory lecture:

| Time | Lab | Activity and debrief |
| --- | --- | --- |
| 00:00–00:30 | Checkout | Compare a broad baseline against a focused prompt from the same starter. Discuss what context was useful. |
| 00:30–01:00 | Pricing | Compare Auto, strong and small models when available, with the same prompt and test. Agree when to escalate. |
| 01:00–01:30 | Support | Narrow a failure down to the relevant source, test and assertion. Draft a concise reusable instruction. |
| 01:30–02:00 | Inventory | Compare continuing, compaction and a fresh handoff when the surface permits. Exchange handoffs and test continuity. |
| 02:00–02:30 | Reporting | Review a skill or integration against a real need; solve without unnecessary tooling. |
| 02:30–03:00 | Fraud | Compare targeted retrieval with the potential use of a graph on a larger project; fill out the measurement scorecard and commit to an action. |

Use the playbook's timeboxes rather than presenting each topic first. If a capability is unavailable, have participants record that limitation and compare the options they do have. For model comparisons, restore the starter source and start a fresh chat for each run. Keep the same prompt, test and quality bar. For the handoff activity, do not claim independent comparisons if your surface cannot branch the session.

### Measuring without invented numbers

Use `/context` and `/compact` only where the Copilot surface supports them; features, models, usage displays, routing and billing vary by product, plan and version. Context-window occupancy is not the same as cumulative tokens consumed or a bill. Note the source and units of each measurement. If token counts, cache information, model, or prices are not visible, record them as **unknown**. Compare observable outcomes such as tests passed, rework, elapsed time and tool calls instead.

The measurement page estimates API cost from user-entered uncached input, cached input, output and corresponding per-million rates. Enter non-overlapping token counts; if total input includes cached tokens, subtract cached input first. Enter zero only when verified. The calculation does not represent a GitHub Copilot bill or count additional charges; consult current provider and Copilot documentation for actual billing and whether reasoning tokens are included in output.

## Optional AI mentor

Open **Ask AI mentor**, select Groq or OpenAI, provide a key and an available model, and ask about the selected lab. The server sends the question and a short lab brief through a LangGraph workflow to the chosen provider. It does not inspect your repository, access Copilot usage, execute tools or retain a conversation between requests. Model availability can change; edit the model field if needed. Provider usage may incur charges.

The key is held in the open browser panel and sent to the app server with each request, then to the chosen provider. It is not written to local storage or a database by this app and is cleared when the panel closes. Use localhost or a trusted HTTPS deployment, and review hosting, proxy and provider logging/privacy policies before use. This starter has no user authentication or rate limiting and is not intended for public deployment without additional protections. Do not share secrets or sensitive source code in prompts. No provider key is needed for the workshop exercises.

## Sources

- [Managing Copilot context](https://docs.github.com/en/copilot/concepts/agents/copilot-cli/context-management)
- [Auto model selection](https://docs.github.com/en/copilot/concepts/auto-model-selection)
- [Repository custom instructions](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions)
- [Agent skills](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills)
- [Model Context Protocol](https://docs.github.com/en/copilot/concepts/context/mcp)
- [awesome-copilot](https://github.com/github/awesome-copilot)
- [Graphify](https://github.com/Graphify-Labs/graphify)

Community repositories are examples, not blanket recommendations. Review instructions, permissions, licensing, data handling, freshness and organizational policy before enabling tools. Graph construction and maintenance have costs; direct search may be more appropriate for these small exercises.
