---
title: A plan for greener microservices (PhD research plan)
summary: The plan behind my PhD, presented at the ICSA 2025 doctoral symposium. Measure how much energy a microservice system uses, find what wastes it, and fix it without hurting the rest of the software.
status: done
date: "2025-04"
start: "2024-09"
role: Sole author. Joint PhD at the University of L'Aquila and the University of Groningen.
themes: [measuring-energy, energy-smells]
publications: ["10.1109/icsa-c65153.2025.00031"]
keywords:
  - green microservices
  - microservices energy efficiency framework
  - green refactoring
  - energy anti-patterns
  - PhD software sustainability
related:
  - project: masters-thesis
    relation: Built on
  - project: energy-efficiency-slr
    relation: First step
  - project: green-microservices-survey
    relation: Also from the PhD
  - project: energybenchms
    relation: Also from the PhD
faq:
  - q: What is a green anti-pattern?
    a: A recurring design or coding habit that wastes energy, for example services that talk to each other far more than they need to. The idea is to catalogue them so they can be spotted and fixed like any other code smell.
  - q: Is this still the plan?
    a: It was the starting roadmap, written at the beginning of the PhD. The literature review planned for year one is done, and later projects have refined the direction as results came in.
---

## In short

- This is the starting plan for my PhD, written before most of the work was done.
- It has four steps: pick real systems, score their energy use, find the parts that waste energy, then fix them and measure again.
- The aim is tools and guidance that developers can actually use, without trading away speed or maintainability.

## The problem

Microservice systems are everywhere, and they are made of many small services talking over a network. That flexibility has a cost that is hard to see: energy spent on communication, duplicated work and idle resources. There are tools that measure energy for a whole machine, but no agreed way to score a microservice system, find what is wasteful in it, or know whether a fix helped.

## The plan

![Diagram of the four-phase framework: repository mining, system scoring, problems detection and greening, looping back to scoring after a refactoring](../../assets/projects/phd-plan/ds-framework.png)

_The proposed framework. After each fix, the system goes back to be scored again._

1. **Find real systems.** Pick open-source microservice projects that are active and varied, and read their history for known inefficiencies.
2. **Score them.** Measure CPU, memory, network, disk and energy under realistic workloads, and turn that into a comparable score.
3. **Find the problems.** Map how services depend on and talk to each other, and look for energy anti-patterns and technical debt.
4. **Fix and re-measure.** Apply targeted changes, then measure again to see whether energy use dropped and whether anything else got worse.

The roadmap runs over four years: a literature review and first tools in year one, a working energy analyser and anti-pattern catalogue in year two, automated detection and pilot fixes in year three, and larger evaluations in year four.

## Why it matters

Organisations are being asked to report the environmental impact of what they run, and software is part of that. Developers need ways to see where energy goes and what to change, in the same way they already have tools for performance and code quality.

## Where it stands

The year-one literature review is published as a preprint. The other projects on this site show how parts of the plan are developing.
