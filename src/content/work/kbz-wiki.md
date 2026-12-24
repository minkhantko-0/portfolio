---
order: 1
title: KBZ Wiki
summary: An AI agent that answers questions about KBZ Bank, from policies and announcements to loan changes.
description: Case study of KBZ Wiki, KBZ Bank’s first AI product. Back-end architecture on AWS Bedrock, Lambda, S3, and EventBridge, led by Min Khant Ko.
role: Supervising Full-Stack Developer
client: KBZ Bank, Myanmar
period: Oct 2024 – Mar 2026 (time at the bank)
fact: The bank’s first AI product
link:
  href: https://kbzwiki.kbzbank.com/
  label: Open KBZ Wiki (staff login)
drawing:
  app: kbz
  caption: A drawing with an example conversation. The real screens sit behind the bank’s staff login.
layers:
  - name: Front-end
    icon: screen
    parts: [React]
  - name: Back-end
    icon: server
    parts: [Nest.js, REST APIs]
  - name: AWS
    icon: cloud
    parts: [Bedrock, Lambda, EventBridge, S3]
  - name: Database
    icon: data
    parts: [PostgreSQL]
tech: [AWS Bedrock, Lambda, EventBridge, S3, Nest.js, React, PostgreSQL]
---

## What it is

KBZ Bank is Myanmar’s largest private bank. KBZ Wiki is its AI agent: ask it about the bank and it answers from current policies, announcements, loan changes, and new releases. It was the bank’s first AI product.

## What I did

- Architected the platform on AWS, with Bedrock, Lambda, S3, and EventBridge.
- Led the back-end development, from API design to provisioning the infrastructure.
- Built the RESTful APIs and the business logic behind the agent.
- Supervised the front-end team that shipped it.
