---
title: Can AI split a monolith into microservices?
summary: We asked four large language models to break four real monolithic apps into microservices. Their designs were technically clean but rarely matched what human architects actually built.
status: peer-reviewed
date: "2026-06"
start: "2025"
end: "2026"
role: Co-author
links:
  site: https://llms4micro.vercel.app/
  dataset: https://zenodo.org/records/18622108
themes: [architecture-decisions]
publications: ["10.1109/icsa66085.2026.00033"]
keywords:
  - LLMs for software architecture
  - monolith to microservices migration
  - AI microservice decomposition
  - architectural refactoring
  - ICSA 2026
related:
  - project: monolith-vs-microservices
    relation: See also
faq:
  - q: Can ChatGPT or other LLMs design a microservice architecture?
    a: They can propose a reasonable split with few circular dependencies. In our study they did not reproduce the service boundaries human architects chose, and specialised tools were better at that. They work best as a second opinion, not a replacement.
  - q: Which models were tested?
    a: GPT-5, Gemini 2.5 Pro, DeepSeek 3.2 Terminus and GLM-4.6, each with seven ways of summarising the code before asking for a design.
---

## In short

- Splitting a monolith into microservices is hard, and getting the boundaries wrong is expensive.
- We tested four LLMs, each fed the code in seven different ways, on four open-source apps that already have a human-made microservice version to compare against.
- LLM designs had far fewer circular dependencies than traditional tools, but traditional tools were better at matching the real-world split.

## The problem

When a single large application becomes hard to change, teams often break it into smaller services. Deciding where to draw the lines between services takes deep knowledge of the code and the business, and existing automated tools still need a lot of expert tuning. LLMs can read code quickly, so the question is whether they can help with this design work.

## What we did

![Pipeline diagram with three phases: summarise the code, generate architectural views, then propose a decomposition and compare it with tools and the reference architecture](../../assets/projects/llms-architectural-refactoring/llm-pipeline.png)

_The three-step pipeline: summarise the code, generate architecture views, propose and evaluate a split._

Large codebases do not fit into a single prompt, so the code is first summarised (seven strategies, from simple chunking to layered summaries). The models then produce architectural views of the system, and finally propose a set of services. We scored every result with six established metrics against the real microservice versions of the apps and against four existing decomposition tools.

## What we found

![Radar chart comparing the average LLM result, the ground truth and four traditional tools across five quality metrics](../../assets/projects/llms-architectural-refactoring/llm-radar.png)

_LLMs (red) against the human-made reference (grey) and traditional tools (dashed)._

- **Cleaner structure:** LLM designs scored 22.7 points higher on avoiding circular dependencies between services.
- **Further from reality:** traditional tools were 24.1 points closer to the actual human-designed split, and better on team alignment and domain boundaries.
- **Model choice mattered little:** the four models behaved very similarly. Cost was driven mostly by how the code was summarised, not which model was used.

## Why it matters

LLMs are already being used for architecture work. This gives architects a realistic picture: they can offer a technically sound alternative quickly, but they do not understand the business reasons behind a real system's boundaries. A human still needs to make the call.

## Limits

Each configuration ran once, on four Java systems, with fixed prompts and no back-and-forth with a human. No architects reviewed the designs, and "different from the reference" is not the same as "wrong".
