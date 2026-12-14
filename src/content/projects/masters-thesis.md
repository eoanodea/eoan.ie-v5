---
title: Do microservices use less energy than a monolith? (master's thesis)
summary: My master's thesis compared the energy use of the same apps built as a monolith and as microservices, and found the hard part was measuring energy reliably in the first place.
status: done
date: "2024-04"
start: "2023-01"
end: "2024-04"
role: Author. Supervised by Prof. Henry Muccini, Prof. Ivano Malavolta and Dr. Roberta Capuano.
links:
  repo: https://github.com/eoanodea/univaq-masters-thesis
themes: [measuring-energy, architecture-decisions]
keywords:
  - monolith vs microservices energy consumption
  - measuring software energy consumption
  - green software engineering
  - software architecture sustainability
  - master's thesis
related:
  - project: monolith-vs-microservices
    relation: Grew into
  - project: phd-plan
    relation: Led to
faq:
  - q: Do microservices use less energy than a monolith?
    a: In this thesis, the microservice versions of two Java apps used about 4.7% less energy than their monolith versions under the test conditions. The difference showed up at medium and heavy load, not light load.
  - q: Why is measuring software energy so hard?
    a: Background processes, hardware that changes its own behaviour, the power supply and the measuring tool itself all add noise. The first experiment here varied by over 900 joules between runs of the same test, mostly for those reasons.
---

## In short

- I built the same two apps as a monolith and as microservices and measured how much energy each used under light, medium and heavy load.
- The first attempt gave results too noisy to trust. Talking to seven researchers who measure energy for a living showed why, and how to fix it.
- With a cleaner setup, run-to-run variation dropped by over 90%, and the microservice versions used about 4.7% less energy.

## The problem

Software runs on hardware that uses electricity, and the way a system is structured (its architecture) shapes how much work that hardware does. Many teams split a single application, a "monolith", into many small independent services, "microservices". People argue about whether that is good or bad for energy use, but there was very little measured evidence either way.

## What I did

I took TicketMonster, an open-source ticket-selling app that exists as both a monolith and microservices, and ran three realistic workloads 30 times on each version while recording energy use.

![Line chart of energy per test run for the monolith and microservice versions, with large spikes and no clear pattern](../../assets/projects/masters-thesis/thesis-initial-noise.png)

_The first experiment: energy per run jumped around so much that no conclusion was safe._

The numbers were all over the place. A single test could use 585 joules one run and 1,516 the next. Looking for the cause, I found a few: the laptop was both sending the traffic and running the app, it adjusted its own CPU cores on the fly, and its old charger was delivering power unevenly.

So I interviewed seven researchers from universities and research institutes in Italy, the Netherlands, India, Canada and Germany about how they measure energy, what goes wrong, and what they do about it. From that I wrote a list of best practices and rebuilt the experiment around it: a separate client and server, a clean Linux server install, automation, and rest periods between runs.

![Diagram of the refined setup: a client machine runs browser and API tests over a local network against a separate server that hosts the app and the energy monitor](../../assets/projects/masters-thesis/thesis-refined-setup.png)

_The refined setup: the machine being measured does nothing except run the app._

I then ran the refined experiment on TicketMonster and on a second app, PetClinic.

## What I found

![Chart comparing the initial and refined experiments; the refined lines are almost flat](../../assets/projects/masters-thesis/thesis-initial-vs-refined.png)

_Same test, before and after: the refined method is far more stable._

- The refined method cut the spread between runs of the same test by between 79% and 97%.
- Under these lab conditions, the microservice versions used about 4.7% less energy than the monoliths, with the gap appearing at medium and heavy load.
- The bigger lesson: without a standard way to measure, two studies of the same question can disagree simply because of how they measured.

## Why it matters

Architecture choices are made early and are expensive to undo. If structure affects energy use, teams should be able to weigh it alongside speed, cost and maintainability. That only works if the measurements are trustworthy, which is why the measurement method ended up as important as the result.

## Limits

Two small Java apps on one lab setup is not a production cloud system. The result shows a direction worth testing further, not a rule. The follow-up paper tightened the analysis and statistics.
