---
title: How practitioners approach green microservices
summary: We surveyed 62 people who build microservice systems about sustainability. What holds it back is mostly management priority, not missing tools.
status: under-review
date: "2026-08"
start: "2025"
end: "2026"
role: Lead author
links:
  dataset: https://doi.org/10.5281/zenodo.22200810
publications: ["10.2139/ssrn.7661833"]
featured: true
keywords:
  - green microservices survey
  - sustainable software in industry
  - software sustainability adoption
  - barriers to green software
  - practitioner survey
related:
  - project: phd-plan
    relation: Part of
  - project: energy-efficiency-slr
    relation: Companion to
faq:
  - q: What stops companies from making their software more sustainable?
    a: In our survey, low priority from management was the main barrier for organisations that had adopted sustainability practices and for those that hadn't. Teams that had started also pointed to lack of time and resources.
  - q: Why do teams adopt sustainable software practices?
    a: Most people define sustainability in environmental terms, but the main reasons teams actually act on it are technical, such as better maintainability and less technical debt.
---

## In short

- We interviewed seven practitioners, then surveyed 62 people working on microservice systems: 36 whose organisations already work on sustainability and 26 whose organisations don't.
- People think of sustainability as an environmental issue, but the reasons they act on it are mostly technical.
- Whether a team does anything depends far more on leadership than on tooling.

## The problem

Research on green software tends to focus on techniques and measurements. Much less is known about what actually happens inside companies: who works on sustainability, why, with which tools, and what gets in the way. Without that, research risks building tools for a problem that isn't the real bottleneck.

## What we did

We started with seven exploratory interviews with practitioners to learn what questions to ask. Those shaped a questionnaire, which 62 practitioners answered. The survey split respondents into two groups, those whose organisations have adopted sustainability practices and those that haven't, and asked about motivation, practices, tools, metrics, enablers and barriers.

## What we found

![Two bar charts. Left: factors that supported adoption, led by leadership support at 72% and team awareness at 69%. Right: factors that hindered it, led by time and resource constraints at 69% and sustainability being a low priority at 58%](../../assets/projects/green-microservices-survey/survey-enablers-barriers.png)

_What helped and what hindered teams that have adopted sustainability practices (36 respondents)._

- **Why:** most people define sustainability environmentally, but cite maintainability and reduced technical debt as their main motivation.
- **Who and when:** practices are carried out mostly by technical roles, during design and development.
- **Tools:** teams mostly reuse general monitoring and operations tools rather than dedicated sustainability tools.
- **What decides it:** leadership support (72%) and team awareness (69%) are the main enablers. Low priority from management is the main barrier for adopters and non-adopters alike.

## Why it matters

If the main obstacle is organisational, better tools alone won't move things. Making the business case, framing sustainability alongside quality and cost, and getting leadership on board matter at least as much. For researchers, it points to work that fits into tools teams already use.

## Limits

62 respondents is a useful snapshot, not a representative sample of the industry. People who answer a sustainability survey are likely more interested in the topic than average. The paper is a preprint and has not yet been peer reviewed.
