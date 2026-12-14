---
title: "Energy Consumption of Monolith vs. Microservices"
event: ECSA 2025
eventUrl: https://conf.researchr.org/details/ecsa-2025/ecsa-2025-call-for-research-papers/16/A-Comparative-Analysis-of-Monolith-vs-Microservices-Energy-Consumption
date: 2025-09-17
city: Limassol
kind: conference
audience: academic
themes: [architecture-decisions]
publications: ["10.1007/978-3-032-02138-0_17"]
image: ./ecsa-2025-monolith-vs-microservices-cover.jpg
imageAlt: "Motivation slide: a light bulb showing ICT greenhouse gas emissions, the microservices market and EU sustainability reporting rules"
slides: /slides/ecsa-2025-monolith-vs-microservices.pdf
projects: [monolith-vs-microservices, masters-thesis]
---

## What the talk covers

Does splitting an application into microservices change how much energy it uses? This talk presented a controlled experiment that answers that for two real Java apps, each built both as a single monolith and as a set of microservices. It covered why the question matters now (ICT's carbon footprint, EU reporting rules, and how common microservices have become), how the experiment kept everything except the architecture the same, and what 360 measured runs showed.

## Key points

- Under medium and heavy load, the microservice versions used 6 to 9% less energy than their monolith twins.
- Under light load there was no meaningful difference.
- Energy readings vary a lot between runs, so careful setup and many repetitions matter as much as the result.
