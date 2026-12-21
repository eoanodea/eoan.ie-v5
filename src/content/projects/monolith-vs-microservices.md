---
title: Monolith vs microservices energy consumption
summary: We ran the same two apps as a monolith and as microservices 360 times. The microservice versions used about 5% less energy on average, and up to 9% less under heavy load.
status: peer-reviewed
date: "2025-09"
start: "2025"
end: "2025"
role: Co-author, building on my master's thesis
links:
  repo: https://github.com/eoanodea/energy-and-architectural-styles
themes: [architecture-decisions]
publications: ["10.1007/978-3-032-02138-0_17"]
keywords:
  - monolith vs microservices energy consumption
  - microservices energy efficiency
  - software architecture energy
  - sustainable software architecture
  - ECSA 2025
related:
  - project: masters-thesis
    relation: Started as
  - project: llms-architectural-refactoring
    relation: See also
  - project: energybenchms
    relation: See also
faq:
  - q: Are microservices more energy efficient than monoliths?
    a: In our experiment, microservice versions used about 5% less energy on average, and 8 to 9% less under heavy load. Under light load there was no meaningful difference. This was two Java apps in a controlled lab, so treat it as evidence, not a rule.
  - q: How was energy measured?
    a: With Powerstat on a dedicated Ubuntu server, sampling once a second, while a separate client machine generated traffic. Each test ran 30 times per version.
---

## In short

- We compared two open-source Java apps, PetClinic and TicketMonster, each built both as a monolith and as microservices.
- Under medium and heavy load, the microservice versions used less energy, up to about 9% less for the heaviest workload.
- Under light load there was no meaningful difference. Averaged over everything, microservices used about 5% less.

## The problem

When teams decide how to structure a system, they weigh speed, cost, reliability and how easy it is to change. Energy use is rarely on that list, partly because nobody knows how much the choice of structure affects it. Splitting an app into microservices adds network calls and more running parts, which sounds wasteful. It also lets each part use only what it needs, which sounds efficient. Which effect wins?

## What we did

This paper grew out of my master's thesis and used its refined measurement setup. We picked apps that exist in both forms, so that the only real difference was the architecture.

![Diagram of the experiment: an admin picks a use case, a workload generator drives a client, and the server runs either the monolith or the microservices while an energy monitor records](../../assets/projects/monolith-vs-microservices/mono-process.png)

_The experiment: traffic comes from a separate client, energy is measured only on the server._

![Diagram of the three architectures compared: a single monolith, PetClinic split into customer, vets and visits services, and TicketMonster split into orders and backend services, each with its own database](../../assets/projects/monolith-vs-microservices/mono-architectures.png)

_What was compared: one monolith shape against two microservice versions._

For each app we defined a light, medium and heavy workload, ran each one 30 times on each version, and compared the results with a statistical test. That is 360 runs in total.

## What we found

- **Heavy load:** microservices used 8.2% less energy for TicketMonster and 9.0% less for PetClinic. Both differences were statistically strong.
- **Medium load:** 6.8% and 5.7% less.
- **Light load:** no meaningful difference.
- Energy readings still varied between runs of the same test, a reminder of how noisy software energy measurement is.

## Why it matters

The way a system is split up has a measurable effect on how much energy it uses, and that effect depends on how busy the system is. For architects, energy can become one more quality to weigh when choosing a structure, instead of something only checked after the fact.

## Limits

These are two small Java apps with two or three services each, in a lab, without cloud scaling or network latency. Real systems are bigger and messier. The result says "architecture can matter for energy", not "always pick microservices".
