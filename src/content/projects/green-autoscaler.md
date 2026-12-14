---
title: A carbon-aware autoscaler for microservices
summary: An autoscaler that checks how clean the local electricity is before adding servers. It cut carbon emissions by about 24% on dirty grids and 17% on clean ones, compared with Kubernetes' default.
status: peer-reviewed
date: "2026-06"
start: "2025"
end: "2026"
role: Co-author
links:
  dataset: https://doi.org/10.5281/zenodo.18636745
themes: [green-operations]
publications: ["10.1109/icsa66085.2026.00032"]
keywords:
  - carbon-aware autoscaling
  - green Kubernetes autoscaler
  - microservices carbon emissions
  - machine learning autoscaling
  - ICSA 2026
related:
  - project: energy-efficiency-slr
    relation: See also
faq:
  - q: What is carbon-aware autoscaling?
    a: Normal autoscaling adds or removes copies of a service based on load alone. Carbon-aware autoscaling also looks at how much CO2 the local electricity grid emits right now, and scales more conservatively when power is dirty.
  - q: Does it slow the application down?
    a: It is a trade-off you can tune. On clean grids performance stayed comparable to the standard Kubernetes autoscaler. On dirty grids it saves more carbon by accepting some extra response time.
---

## In short

- Cloud systems add and remove servers automatically as traffic changes. Standard tools only look at performance.
- This autoscaler also looks at how much carbon the local electricity grid is emitting, and uses machine learning to predict load across connected services.
- Compared with Kubernetes' standard autoscaler, it cut emissions by about 24% where electricity is carbon-heavy and 17% where it is cleaner.

## The problem

Most cloud apps scale with a simple rule: if CPU goes above a threshold, add another copy of the service. That rule reacts late, tends to over-provision, and is slow to scale back down. It also ignores the fact that the same server can produce very different emissions depending on where and when it runs, because the electricity grid's mix of coal, gas, wind and solar changes through the day.

## What we did

![Pipeline diagram: Locust generates load, the application runs on Kubernetes, metrics including WattTime carbon data are collected, and machine learning models make pod scaling decisions](../../assets/projects/green-autoscaler/ga-pipeline.png)

_The setup: generated load, live metrics including grid carbon intensity, and ML models deciding how many copies to run._

The team built an autoscaler using a type of machine learning model (a spatio-temporal graph network) that learns both how load changes over time and how services depend on each other. It then reads the current carbon intensity of the grid and uses an adjustable threshold to decide how aggressively to scale. We tested it on three standard microservice benchmark apps of different sizes, measuring performance, energy and carbon together.

## What we found

![Bar charts comparing application energy use for the standard autoscaler and four model variants across three benchmark apps and several threshold settings](../../assets/projects/green-autoscaler/ga-energy.png)

_Energy use per app for the standard Kubernetes autoscaler (HPA) and the model variants._

- About 24% lower carbon emissions in high-carbon regions and 17% in low-carbon regions, compared with the standard Kubernetes autoscaler.
- On cleaner grids, response times stayed comparable.
- The threshold works like a dial between performance and emissions, so teams can choose their own balance.
- Running the ML model costs some energy, but that cost was small and outweighed by the savings.

## Why it matters

Scaling is something every cloud team already runs. Making it aware of the grid is a change to existing operations, not a rewrite of the software, which makes it one of the more practical ways to reduce emissions from systems already in production.

## Limits

Energy and carbon were estimated with monitoring tools and grid data services, not measured with physical meters. The tests used three benchmark apps on controlled infrastructure, and results depend on how the threshold is set.
