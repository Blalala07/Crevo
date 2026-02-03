# Crevo – Technical & Product Specification

**Version:** 1.0

**Purpose:**
This document is the single source of truth for building **Crevo**, a creator monetization & analytics SaaS. It is designed to be handed directly to an engineering team (Antigravity) and implemented without ambiguity.

---

## 1. Product Vision

Crevo helps creators turn **content into measurable revenue**.

Core idea:

> *Track which content actually makes money, not just engagement.*

Crevo combines:

* Content creation & scheduling
* Link-based attribution
* Revenue analytics
* Lightweight AI insights

---

## 2. Core Principles

* **Risk-free platform usage** (no hard dependency on LinkedIn automation)
* **Accurate attribution without email dependency**
* **Simple monetization** (single paid plan)
* **MVP-first, scale-ready**

---

## 3. Feature Scope

### 3.1 MVP Features (Must Have)

* User authentication (Supabase Auth)
* Workspace / creator profile
* Post creation (text, carousel copy, CTA)
* Tracking link generation
* Copy & Publish flow (manual posting)
* Revenue attribution per post
* Analytics dashboard
* AI-powered post suggestions
* Subscription system (7-day trial, card required)

### 3.2 Experimental / Beta Features

* Auto-posting to LinkedIn
* Advanced AI generation modes

These features are **disabled by default** and gated behind an “Experimental Features” toggle.

---

## 4. LinkedIn Publishing Strategy (Risk-Free)

### Default Flow (MVP)

```
Create post
↓
Generate tracking link
↓
Copy content + link
↓
User manually publishes on LinkedIn
```

### Experimental Auto-Posting

* Uses browser automation
* Explicit user opt-in
* UI warning:

> “LinkedIn may restrict automated posting. Use at your own risk.”

Auto-posting is **not a core dependency**.

---

## 5. Attribution System (Critical)

### Link Format

```
https://store.com/product?crevo_post_id=UUID
```

### Tracking Logic

* Cookie + localStorage fallback
* 30-day attribution window
* Works with or without email
* **Post ID Tracking**: The `crevo_post_id` query param is the key to linking revenue back to content.

### Purchase Attribution

```sql
purchases.referrer_post_id
```

Expected attribution accuracy: **80%+**

---

## 6. Analytics Model

### Key Metrics

* Views
* Clicks
* Conversions
* Revenue
* RPM (Revenue per 1,000 views)
* Engagement rate

### Money Post Score

```text
(content_engagement * 0.4)
+ (rpm * 0.4)
+ (conversions * 0.2)
```

Dashboard labels:

* 🟢 Money Post
* 🔴 Vanity Content

---

## 7. AI Usage & Abuse Protection

### AI Positioning

UI copy:

> “Powered by open-source AI. Fair usage applies.”

### Internal Limits

```sql
daily_generations INT
daily_tokens_used INT
```

* Soft rate limits
* No visible quotas

---

## 8. Subscription & Pricing

Crevo uses a **mandatory 7-day free trial (credit card required)** followed by **two paid plans**.

### Trial Rules

* ⏱️ 7 days free trial
* 💳 Credit card required to start
* ❌ No charges during trial
* 🔁 Auto-charge after trial ends
* 📧 Reminder email on Day 6
* 🚫 One trial per user (Stripe + Supabase enforced)

---

### Plans Overview

| Feature                    | Crevo Starter ($19) | Crevo Pro ($29) |
| -------------------------- | ------------------- | --------------- |
| Free Trial                 | 7 days              | 7 days          |
| Transaction Fee            | 5%                  | 3%              |
| AI Generations             | Limited             | High limit      |
| Post Creation & Scheduling | ✅                   | ✅               |
| Carousel Copy              | ✅                   | ✅               |
| Tracking Links             | ✅                   | ✅               |
| Revenue Attribution        | Basic               | Advanced (RPM)  |
| Analytics Dashboard        | Basic               | Advanced        |
| AI Insights                | ❌                   | ✅               |
| Engagement Feeds           | ❌                   | ✅               |
| Affiliate Features         | ❌                   | ✅               |
| Priority Support           | ❌                   | ✅               |

---

### Plan Positioning

**Crevo Starter – $19/month**

* Entry plan for early-stage creators
* Full publishing + monetization
* Higher transaction fee

**Crevo Pro – $29/month**

* For serious, revenue-focused creators
* Lower transaction fee pays for itself after ~$500/month
* Unlocks growth & revenue intelligence

---

## 9. Stripe Implementation

### Mode

* Subscription with trial

### Key Webhooks

* checkout.session.completed
* invoice.payment_succeeded
* invoice.payment_failed
* customer.subscription.deleted

### Metadata

```json
{
  "user_id": "uuid",
  "plan": "pro",
  "trial": "true"
}
```

---

## 10. Database Schema (Core)

### subscriptions

```sql
create table subscriptions (
  id UUID PRIMARY KEY default uuid_generate_v4(),
  user_id UUID references auth.users not null,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  status TEXT, -- trialing | active | past_due | canceled
  plan_tier TEXT, -- 'starter' | 'pro'
  trial_ends_at TIMESTAMP with time zone,
  current_period_end TIMESTAMP with time zone,
  created_at TIMESTAMP with time zone default now()
);
```

### posts

```sql
create table posts (
  id UUID PRIMARY KEY default uuid_generate_v4(),
  user_id UUID references auth.users not null,
  content TEXT,
  platform TEXT default 'linkedin',
  status TEXT default 'draft', -- draft | published | scheduled
  scheduled_for TIMESTAMP with time zone,
  published_at TIMESTAMP with time zone,
  created_at TIMESTAMP with time zone default now()
);
```

### post_analytics

```sql
create table post_analytics (
  post_id UUID PRIMARY KEY references posts(id),
  views INT default 0,
  clicks INT default 0,
  conversions INT default 0,
  revenue NUMERIC default 0,
  -- rpm is calculated view
  last_updated_at TIMESTAMP with time zone default now()
);
```

### purchases

```sql
create table purchases (
  id UUID PRIMARY KEY default uuid_generate_v4(),
  user_id UUID references auth.users not null, -- seller
  buyer_email TEXT,
  amount NUMERIC not null,
  currency TEXT default 'usd',
  referrer_post_id UUID references posts(id), -- The Magic Link
  stripe_payment_intent_id TEXT,
  created_at TIMESTAMP with time zone default now()
);
```

---

## 11. Access Control Logic

```ts
if (subscription.status === "trialing") allowAll()
if (subscription.status === "active") allowAll()
else blockPaidFeatures()
```

### Feature Gating

**Blocked when inactive:**

* AI generation
* Scheduling
* Attribution insights
* Revenue analytics

**Starter vs Pro gating:**

* Starter: no RPM, no engagement feeds, no affiliate tools
* Pro: full feature access

Read-only dashboard remains accessible.

---

## 12. Anti-Abuse Rules

* 1 credit card = 1 trial
* Disposable email detection
* Basic fingerprinting

---

## 13. Roadmap

### Phase 1 – MVP (0–30 days)

* Auth
* Post creation
* Tracking links
* Attribution
* Subscription

### Phase 2 – Growth (30–60 days)

* AI insights
* Money Post scoring
* UX optimization

### Phase 3 – Scale (60–90 days)

* Advanced analytics
* Experiments & benchmarks
* Team / agency accounts

---

## 14. Final Notes

* LinkedIn automation is **not required** for product success
* Attribution accuracy is a **core competitive advantage**
* Simple pricing increases conversion & trust

**This document is implementation-ready.**
