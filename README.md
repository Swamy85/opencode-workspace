# OpenCode Workspace

A collection of independent web, AI, prompt-engineering, and presentation projects. Each project keeps its own source tree and dependencies; there is no shared application or root-level build.

## Projects

| Folder | Description | Start here |
| --- | --- | --- |
| [`ai-workspace/`](ai-workspace/ai-workspace/) | Full-stack AI chat workspace with a Next.js client and Express API. | [Project guide](ai-workspace/ai-workspace/README.md) |
| [`mern-advanced-workspace/`](mern-advanced-workspace/) | MERN project dashboard with live collaboration, analytics, and Socket.IO. | [Project guide](mern-advanced-workspace/README.md) |
| [`mern-auth-system/`](mern-auth-system/) | MERN authentication application with separate backend and frontend. | [Backend](mern-auth-system/backend/) · [Frontend](mern-auth-system/frontend/) |
| [`open-ai-integration-demo/`](open-ai-integration-demo/) | Small API integration and learning projects for OpenAI and Anthropic. | [LLM API learning](open-ai-integration-demo/llm-api-learning/) · [OpenAI integration](open-ai-integration-demo/openai-integration/) |
| [`Prompt Engineering/`](Prompt%20Engineering/mern-zero-shot-demo/) | Zero-shot prompting demo using the Google GenAI SDK. | [Demo project](Prompt%20Engineering/mern-zero-shot-demo/) |
| [`PPT/`](PPT/) | Python scripts, assets, and exported slides about mobile phone prices. | [PDF](PPT/Mobile_Phone_High_Prices_Colorful.pdf) · [PowerPoint](PPT/Mobile_Phone_High_Prices_Colorful.pptx) |

## Getting started

Projects have separate dependencies and configuration. Open the relevant folder and follow its README or `package.json` scripts; do not install dependencies from the workspace root.

For example, to run the AI workspace from PowerShell:

```powershell
Set-Location .\ai-workspace\ai-workspace
npm run install:all
npm run dev
```

The AI workspace and advanced MERN project have detailed guides linked above. Other projects may require their own API credentials, database, or runtime setup. Use each project's example environment file when available, and provide your own local values.

## Repository hygiene

Local environment files, dependencies, caches, logs, build outputs, and generated presentation previews are excluded from version control. The final presentation files and source assets are kept in `PPT/`. Never commit API keys, passwords, or other credentials.
