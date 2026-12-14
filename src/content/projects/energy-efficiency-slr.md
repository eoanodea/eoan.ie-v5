---
title: What research says about energy-efficient microservices
summary: A systematic review of 40 studies. Most research treats microservice energy as something to tune at runtime, and very little looks at designing for it from the start.
status: under-review
date: "2026-04"
start: "2024-09"
end: "2026"
role: Lead author
links:
  repo: https://github.com/eoanodea/slr
themes: [measuring-energy]
publications: ["10.48550/arxiv.2608.04070"]
keywords:
  - microservices energy efficiency literature review
  - systematic literature review green software
  - energy-aware software architecture
  - measuring microservice energy
  - green microservices research
related:
  - project: phd-plan
    relation: Year one of
  - project: green-microservices-survey
    relation: Companion to
faq:
  - q: How is energy efficiency handled in microservice research?
    a: Mostly at runtime, through monitoring, scheduling and autoscaling. Very few of the 40 studies we reviewed design the architecture itself with energy in mind.
  - q: How do studies measure microservice energy?
    a: Mostly at the infrastructure level, using estimation models and coarse monitoring, rather than measuring individual services directly.
---

## In short

- We searched four major research libraries, screened thousands of papers, and ended up with 40 studies that actually address energy in microservices.
- Most of them try to save energy while the system is running, through monitoring, scheduling and scaling.
- Very few treat energy as a design decision, and measurement is usually estimated at the server level rather than per service.

## The problem

Research on energy and microservices is spread across cloud operations, infrastructure and software architecture, and these communities rarely read each other's work. Before building anything new, the first step of my PhD was to find out what is already known, where the gaps are, and how people measure energy in these systems.

## What we did

![Flow diagram of the review: searches in ACM, IEEE, Scopus and Springer, followed by metadata, title and abstract, introduction and conclusion, and full-text screening, plus forward and backward snowballing, ending at 40 included papers](../../assets/projects/energy-efficiency-slr/slr-process.png)

_How 40 studies were selected from the initial search results._

We followed a standard method for systematic reviews: search the main digital libraries, screen results in stages (using active-learning and language-model tools to help with the first passes), then follow references backwards and forwards to catch anything missed. Each included study was classified by when in a system's life it considers energy, how it measures it, and what solution it proposes.

## What we found

![Ring chart showing when studies consider energy and what techniques they use; runtime categories such as monitoring, scheduling and adaptation dominate, with design a small slice](../../assets/projects/energy-efficiency-slr/slr-stages.png)

_Where in the lifecycle studies deal with energy. Runtime dominates; design is a small slice._

- **Runtime first:** energy is mostly handled while the system runs, through monitoring, scheduling and resource management.
- **Design is missing:** few studies shape the architecture itself around energy.
- **Coarse measurement:** most studies measure at the infrastructure level and rely on estimation models.
- **Trade-offs are reactive:** balancing energy against performance is usually handled after the fact, not reasoned about up front.

## Why it matters

If energy is only handled at runtime, systems can only be tuned within the shape they were given. The biggest savings may come from earlier decisions, such as how services are split and how they communicate. This review maps where those gaps are, and it set the direction for the rest of my PhD.

## Limits

Reviews depend on search terms and the libraries searched, so relevant studies may have been missed. Classifying studies involves judgement. The paper is a preprint under review.
