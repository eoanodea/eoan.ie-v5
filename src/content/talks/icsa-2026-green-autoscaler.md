---
title: "Green Autoscaler for Performance Aware Microservices: A Machine Learning Approach"
event: ICSA 2026
eventUrl: https://conf.researchr.org/details/icsa-2026/icsa-2026-papers/26/Green-Autoscaler-for-Performance-Aware-Microservices-a-Machine-Learning-Approach
date: 2026-06-25
city: Amsterdam
kind: conference
audience: academic
themes: [green-operations]
publications: ["10.1109/icsa66085.2026.00032"]
image: ./icsa-2026-green-autoscaler-cover.jpg
imageAlt: "Slide showing the architecture of the spatio-temporal graph model that drives the carbon-aware autoscaler"
slides: /slides/icsa-2026-green-autoscaler.pdf
projects: [green-autoscaler]
---

## What the talk covers

Cloud apps add and remove servers automatically as traffic changes, but the standard tools only look at performance. This talk presented an autoscaler that also checks how carbon-intensive the local electricity is, and scales more cautiously when power is dirty. It walked through the machine learning model behind it, how the carbon threshold works as a dial between speed and emissions, and the results on three benchmark apps.

## Key points

- About 24% lower carbon emissions on carbon-heavy grids and 17% on cleaner ones, compared with Kubernetes' default autoscaler.
- On cleaner grids, response times stayed comparable.
- The energy cost of running the model is small and shrinks relative to the savings as apps grow.
