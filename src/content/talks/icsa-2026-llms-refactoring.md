---
title: "LLMs for Architectural Refactoring: An Exploratory Study on Monoliths to Microservices"
event: ICSA 2026
eventUrl: https://conf.researchr.org/details/icsa-2026/icsa-2026-papers/27/LLMs-for-Architectural-Refactoring-An-Exploratory-study-on-Monoliths-to-Microservice
date: 2026-06-24
city: Amsterdam
kind: conference
audience: academic
themes: [architecture-decisions]
publications: ["10.1109/icsa66085.2026.00033"]
image: ./icsa-2026-llms-refactoring-cover.jpg
imageAlt: "Slide on the modernisation problem: 60 to 80% of IT budgets go on maintaining existing systems, migrations take 18 to 36 months, and GenAI is predicted to cut modernisation costs by 70%"
slides: /slides/icsa-2026-llms-refactoring.pdf
projects: [llms-architectural-refactoring]
---

## What the talk covers

Breaking an old monolithic system into microservices is slow, expensive and depends on experts. This talk asked whether large language models can help with the hardest part: deciding where the boundaries between services should go. It presented a three-step pipeline that summarises the code, generates architecture views and proposes a split, tested with four models on four open-source systems.

## Key points

- LLM designs were structurally clean, with far fewer circular dependencies than traditional tools.
- They rarely matched the split human architects actually chose.
- Spending more tokens or using a bigger model did not improve quality. LLMs are useful design assistants, not yet automatic migration tools.
