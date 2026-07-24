# Software Requirements Specification (SRS)

## SwiftStock: AI-Based Predictive Inventory and Supply Chain Management System

**Version:** 2.0 (AI-Enhanced)
**Date:** July 24, 2026
**Author:** L. Nithish Kumar Goud
**Document Standard:** IEEE Std 830-1998

---

## Table of Contents

1. [Introduction](#1-introduction)
   - 1.1 [Purpose](#11-purpose)
   - 1.2 [Scope](#12-scope)
   - 1.3 [Definitions, Acronyms, and Abbreviations](#13-definitions-acronyms-and-abbreviations)
   - 1.4 [References](#14-references)
   - 1.5 [Overview](#15-overview)
2. [General Description](#2-general-description)
   - 2.1 [Product Perspective](#21-product-perspective)
   - 2.2 [Product Functions](#22-product-functions)
   - 2.3 [User Characteristics](#23-user-characteristics)
   - 2.4 [General Constraints](#24-general-constraints)
   - 2.5 [Assumptions and Dependencies](#25-assumptions-and-dependencies)
3. [Specific Requirements](#3-specific-requirements)
   - 3.1 [Functional Requirements](#31-functional-requirements)
   - 3.2 [External Interface Requirements](#32-external-interface-requirements)
   - 3.3 [Performance Requirements](#33-performance-requirements)
   - 3.4 [Design Constraints](#34-design-constraints)
   - 3.5 [Attributes / Non-Functional Requirements](#35-attributes--non-functional-requirements)
   - 3.6 [Other Requirements](#36-other-requirements)
4. [Appendices](#4-appendices)
   - A. [Server Action & API Endpoint Specifications](#appendix-a-server-action--api-endpoint-specifications)
   - B. [Database Entity Representation (Prisma Schema)](#appendix-b-database-entity-representation-prisma-schema)
   - C. [System Use Case Workflows](#appendix-c-system-use-case-workflows)
   - D. [Project Directory Structure](#appendix-d-project-directory-structure)
5. [Index](#5-index)

---

## 1. Introduction

### 1.1 Purpose

The purpose of this Software Requirements Specification (SRS) is to provide a complete, exhaustive, and precise description of the **SwiftStock** SaaS Inventory Management web application. This document serves as the absolute blueprint for the system, detailing the architectural constraints, system interfaces, environmental requirements, and the integration of **Large Language Model (LLM) artificial intelligence** for predictive logistics.

This document is optimized for consumption by AI coding agents and developers to implement the Next.js frontend, Node.js backend, Prisma database schema, and AI API integrations.

This document is intended to be read by:

- **Software Developers & AI Coding Agents:** To understand the exact frontend (Next.js 16 App Router), backend (Next.js Server Actions + API Routes), and **AI/LLM integration** implementation requirements.
- **Quality Assurance (QA) Testers:** To formulate precise test cases based on defined system behaviors and constraints, including AI-driven outputs.
- **Academic Evaluators / Faculty:** To assess the depth, architectural planning, and software engineering methodologies applied to the completed project.
- **Project Managers / Stakeholders:** To verify that the final delivered product aligns with the initial scope and business rules.

### 1.2 Scope

**SwiftStock** is a modern, dashboard-first SaaS inventory management platform **augmented by an AI-driven predictive engine**. It is designed to replace bloated spreadsheets and slow ERP systems, providing a "zero-lag" user experience for modern teams managing stock across single or multi-tenant organizational structures.

**In Scope:** The system handles secure user authentication and organization management via Clerk, multi-tenant data isolation using an Organization-scoped architecture, full product lifecycle management (CRUD), real-time stock transaction logging (Stock-In/Stock-Out), configurable low-stock alert thresholds with automated email notifications and webhook dispatch, manager-approval workflows for non-admin stock adjustments, barcode management (EAN/UPC/QR), CSV import/export for inventory and transactions, category management, a comprehensive audit trail, analytics dashboards with charting, a Freemium/PRO subscription billing system powered by Razorpay, file upload capabilities via UploadThing, and developer-facing webhook integrations. **AI Features In Scope:** LLM-powered demand forecasting analyzing historical sales data, dynamic predictive restock thresholds, automated supplier communication, and autonomous purchase order (PO) generation.

**Out of Scope:** The system does not currently handle multi-warehouse geographic location tracking, real-time WebSocket-based live collaboration, sales channel integrations (Shopify, Amazon), or direct shipping logistics APIs (e.g., FedEx/UPS).

The objective is to provide a seamless, near-zero-latency interface using Next.js 16 App Router with React Server Components that interact with a secure, scalable PostgreSQL database via Prisma ORM, persisting all data in a multi-tenant relational structure — while leveraging LLM intelligence to proactively manage supply chain decisions.

### 1.3 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|---|---|
| **API** | Application Programming Interface; a set of protocols for building software. |
| **App Router** | Next.js routing paradigm (v13+) using a file-system based router with support for React Server Components, layouts, and server actions. |
| **Audit Log** | A chronological record of system activities (CREATE, UPDATE, DELETE) linked to a user and organization for compliance and traceability. |
| **Barcode** | A machine-readable representation of data (EAN, UPC, QR) associated with a product for identification purposes. |
| **Clerk** | A third-party authentication and user management platform providing drop-in UI components, session management, organization/team support, and webhook-based event syncing. |
| **CORS** | Cross-Origin Resource Sharing; an HTTP-header based mechanism that allows a server to indicate permitted origins for resource loading. |
| **CRUD** | Create, Read, Update, Delete — the four basic operations of persistent storage. |
| **CSV** | Comma-Separated Values; a plain-text file format used for bulk data import and export. |
| **CUID** | Collision-resistant Unique Identifier; used as the default primary key format in the Prisma schema. |
| **Cursor-Based Pagination** | A pagination strategy using a unique record ID as a pointer (cursor) instead of page offsets, providing consistent results with real-time data changes. |
| **Free Tier** | The default subscription level with enforced usage limits: max 3 products, 15 daily transactions, 10 daily stock updates. |
| **HMAC** | Hash-based Message Authentication Code; used for webhook signature verification (SHA-256). |
| **Low Stock Alert** | An automated notification triggered when a product's `quantity` falls at or below its `lowStockThreshold`. |
| **Multi-Tenancy** | An architecture where a single software instance serves multiple tenants (organizations), with strict data isolation enforced server-side. |
| **Next.js** | A React framework providing server-side rendering (SSR), static site generation (SSG), React Server Components (RSC), server actions, API routes, and file-based routing. |
| **ORM** | Object-Relational Mapping; a technique for converting data between incompatible type systems. Prisma serves as the ORM in this project. |
| **PRO Tier** | The paid subscription level with unlimited products, transactions, and stock updates, plus email alert dispatching. |
| **Prisma** | A next-generation Node.js and TypeScript ORM providing type-safe database access, schema migrations, and an auto-generated query client. |
| **Rate Limiting** | A technique to control the number of requests a user can make within a given time window (100 requests per 10-second sliding window via Upstash Redis). |
| **Razorpay** | An Indian payment gateway platform used for subscription billing (PRO tier upgrades). |
| **RBAC** | Role-Based Access Control; a method of restricting system access based on user roles within an organizational context (Admin vs. Member). |
| **Resend** | A transactional email API service used to dispatch low-stock alert emails and AI-generated purchase order emails to suppliers. |
| **RSC** | React Server Component; a React component that renders exclusively on the server, reducing client-side JavaScript bundle size. |
| **SaaS** | Software as a Service; a software delivery model where applications are hosted centrally and accessed via subscription. |
| **Server Action** | A Next.js feature allowing server-side mutations to be called directly from client or server components without creating explicit API endpoints. |
| **SKU** | Stock Keeping Unit; a unique alphanumeric identifier for a product within an organization, enforced via a composite unique constraint `@@unique([organizationId, sku])`. |
| **Svix** | A webhook verification library used to validate incoming Clerk webhook payloads using HMAC signatures. |
| **TanStack Query** | (React Query) A data-fetching and server-state management library providing caching, background refetching, and optimistic updates. |
| **UploadThing** | A file upload service for Next.js providing secure, authenticated file uploads with server-side middleware validation. |
| **Upstash** | A serverless data platform providing Redis and rate limiting services, used here for API request throttling. |
| **Webhook** | A mechanism for the system to send real-time HTTP POST notifications to external URLs when specific events occur (e.g., `stock.low`). |
| **Zod** | A TypeScript-first schema declaration and validation library used for server-side input validation across all server actions. |
| **Zustand** | A small, fast, and scalable state management library for React, used to manage client-side UI state (modals, selections). |

**v2.0 AI-Enhanced Additions:**

| Term | Definition |
|---|---|
| **AI Agent** | A scheduled backend process (cron job) that queries the LLM API to analyze stock velocity and update dynamic thresholds autonomously. |
| **AI Prediction Log** | A database record capturing an AI agent's decision — the previous threshold, the new threshold, and the LLM's natural language reasoning for the change. |
| **Dynamic Threshold** | An AI-calculated integer replacing static low-stock alerts, adjusting automatically based on sales velocity. Stored as `dynamicThreshold` on the `Product` model. |
| **LLM (Large Language Model)** | External AI API (e.g., OpenAI GPT-4o, Groq Llama) used to parse transaction history, generate demand forecasts, and draft natural language purchase order emails. |
| **Purchase Order (PO)** | A procurement document (database record) requesting a specific quantity of a product from a linked supplier. Can be AI-generated (`DRAFT`) or manually created, then approved and dispatched via email. |
| **Structured Output (JSON Mode)** | A mode of LLM invocation (e.g., OpenAI `response_format: { type: "json_object" }`) that forces the model to return valid JSON, ensuring safe parsing by the backend. |
| **Supplier** | A vendor entity linked to products, containing contact information (name, email, phone) used for automated procurement communication. |

### 1.4 References

1. IEEE Std 830-1998, IEEE Recommended Practice for Software Requirements Specifications.
2. Next.js v16 Official Documentation — App Router, React Server Components, Server Actions, and Caching.
3. React v19 Official Documentation — Component lifecycle, Hooks architecture, and Strict Mode.
4. Prisma v7 Documentation — PostgreSQL ORM with type-safe client generation and migration tooling.
5. Clerk Documentation — Authentication, Organizations, Webhooks, and RBAC middleware.
6. TanStack Query v5 Documentation — Server-state management with caching and background refetching.
7. Zustand Documentation — Lightweight client-side state management for React.
8. Tailwind CSS v4 Documentation — Utility-first CSS framework.
9. Zod Documentation — TypeScript-first schema validation library.
10. Razorpay Subscription API Documentation — Payment gateway for recurring billing.
11. Resend API Documentation — Transactional email dispatch service.
12. UploadThing Documentation — Secure file upload service for Next.js.
13. Upstash Redis & Ratelimit Documentation — Serverless rate limiting infrastructure.
14. Recharts Documentation — Composable charting library for React.
15. PapaParse Documentation — CSV parsing library for browser and Node.js.
16. OpenAI API Documentation — LLM text completion, chat completions, and JSON mode responses used in demand forecasting.
17. Groq API Documentation — High-speed LLM inference API, compatible with OpenAI SDK, used as an alternative AI provider.

### 1.5 Overview

This document is divided into three primary sections. **Section 1** provides the foundational context, glossary, and document scope. **Section 2** offers a broad, high-level description of the system, identifying the environment, user profiles, and systemic constraints. **Section 3** contains the exhaustive technical breakdown of every functional and non-functional requirement required for system execution. **Appendices** at the end provide database schemas, server action/API interface mappings, use case workflows, and the project directory structure.

---

## 2. General Description

### 2.1 Product Perspective

SwiftStock is an independent, self-contained, multi-tenant SaaS web application operating on a modern **Server-First** architecture leveraging Next.js App Router's capabilities for optimal performance. Version 2.0 introduces an **AI Logic Tier** that integrates Large Language Models into the inventory management pipeline for predictive analytics and autonomous procurement.

**Presentation Tier (Client):** Developed using **React v19** within the **Next.js 16 App Router** framework. It handles the UI rendering using a hybrid approach: React Server Components (RSC) for initial data-heavy views (dashboard, inventory tables) and Client Components for interactive elements (modals, forms, state-driven UI). Client-side routing is handled natively by the App Router's file-system based routing. Global UI state (modal visibility, product selections) is managed via **Zustand**. Server-state caching and background refetching is managed via **TanStack Query v5**. Styling is achieved through **Tailwind CSS v4** utility classes with the Geist font family (Sans and Mono). Toast notifications are rendered via **react-hot-toast**.

**Logic & AI Tier (Server):** Developed using **Next.js Server Actions** and **API Routes**. Server Actions (marked with `"use server"`) handle all data mutations (stock adjustments, product CRUD, category management, webhook CRUD, approvals, supplier management, purchase order workflows) and are called directly from React components. API Routes handle external integrations: Clerk webhooks (`/api/webhook/sign-up`), Razorpay webhooks (`/api/webhook/razorpay`), subscription management (`/api/subscriptions/*`), file uploads (`/api/uploadthing`), and scheduled cron jobs (`/api/cron/*`). **AI Integration:** A dedicated cron endpoint (`/api/cron/ai-forecast`) triggers daily LLM-powered demand analysis. The AI subsystem (`src/lib/ai/`) initializes the OpenAI/Groq SDK client and contains structured prompt templates for JSON-mode forecasting. All server-side inputs are validated using **Zod** schemas. Rate limiting is enforced via **Upstash Redis** with a sliding window algorithm (100 requests per 10 seconds per user).

**Data Tier (Database):** **PostgreSQL**, a relational database, securely stores persistent data including user profiles, organization hierarchies, membership roles, product catalogs, stock transaction ledgers, inventory adjustments, audit logs, low-stock alerts, barcode records, webhook configurations, email notification records, **supplier profiles, purchase orders, and AI prediction logs**. **Prisma v7** serves as the ORM layer with the `@prisma/adapter-pg` driver adapter, providing type-safe schema definitions, migrations, and query building.

**Authentication & Identity Tier:** **Clerk** provides the complete authentication infrastructure including sign-up/sign-in flows, session management, organization creation/management, role-based access control (Admin/Member), and real-time webhook-based data synchronization to the local PostgreSQL database via Svix-verified webhooks.

**Email Service Tier:** **Resend** (transactional email API) dispatches low-stock alert emails to PRO-tier organization administrators, **AI-generated purchase order emails to suppliers**, and a daily **cron-based digest** endpoint aggregates all low-stock products per organization and sends a consolidated HTML email report.

**Payment Tier:** **Razorpay** handles subscription billing for the PRO tier upgrade. The flow involves client-side checkout initialization, server-side subscription creation, HMAC signature verification, and webhook-based subscription lifecycle management (activation, cancellation, halting).

**File Upload Tier:** **UploadThing** handles authenticated file uploads for product images and organization logos, with server-side middleware enforcing authentication and file size limits (4MB max per image).

```
┌──────────────────────────────────────────────────────────────┐
│                  PRESENTATION TIER (CLIENT)                  │
│  React 19 + Next.js 16 App Router + Tailwind CSS v4          │
│  Zustand (UI State) + TanStack Query (Server State Cache)    │
│  react-hot-toast (Notifications) + Recharts (Analytics)      │
│  Lucide React (Icons) + Geist Font (Typography)              │
└─────────────────────────┬────────────────────────────────────┘
                          │ Server Actions (Direct RPC)
                          │ API Routes (REST for Integrations)
┌─────────────────────────▼────────────────────────────────────┐
│                LOGIC & AI TIER (SERVER)                      │
│  Next.js Server Actions ("use server") — Data Mutations      │
│  Next.js API Routes — Webhooks, Subscriptions, Cron, Upload  │
│  Cron Jobs — Triggers AI Demand Forecasting                  │
│  LLM Integration — Processes history & outputs predictions   │
│  Zod (Input Validation) + Upstash Redis (Rate Limiting)      │
│  unstable_cache + revalidateTag/Path (ISR Caching)           │
└─────────────────────────┬────────────────────────────────────┘
                          │ Prisma ORM (Type-Safe Queries)
┌─────────────────────────▼────────────────────────────────────┐
│                   DATA TIER (DATABASE)                       │
│  PostgreSQL (Relational, ACID-compliant)                     │
│  Tables: User, Organization, OrganizationMember, Product,    │
│          Category, StockTransaction, InventoryAdjustment,    │
│          AuditLog, LowStockAlert, Barcode, WebhookConfig,    │
│          EmailNotification, Supplier, PurchaseOrder,         │
│          AIPredictionLog                                     │
└──────────────────────────────────────────────────────────────┘
     │              │              │              │
┌────▼─────┐  ┌────▼─────┐  ┌────▼─────┐  ┌────▼─────┐
│ AUTH     │  │ EMAIL    │  │ PAYMENT  │  │ AI TIER  │
│ Clerk    │  │ Resend   │  │ Razorpay │  │ OpenAI / │
│ (Auth +  │  │ (Alerts  │  │ (Billing │  │ Groq API │
│  Org +   │  │  + PO    │  │  + Sub   │  │ (Demand  │
│  Hooks)  │  │  Emails) │  │  Hooks)  │  │  Forecast│
└──────────┘  └──────────┘  └──────────┘  │  + PO    │
                                          │  Drafts) │
                                          └──────────┘
```

### 2.2 Product Functions

The system automates and secures the following core workflows:

1. **Identity and Access Management:** Secure user registration and login via Clerk's hosted authentication flows. Session management with automatic token handling. Organization creation for team-based multi-tenancy. Real-time synchronization of user, organization, and membership data from Clerk to the local PostgreSQL database via Svix-verified webhooks.

2. **Multi-Tenant Data Isolation:** Every data query is scoped to the authenticated user's active organization ID (derived server-side via `getAuthorizedOrgId()`). Users without an active organization operate in a "Personal Workspace" that is automatically provisioned. Client-side parameters are never trusted for tenant identification — the authorized org ID is always derived from the Clerk session server-side.

3. **Product Catalog Management:** Full CRUD operations for products within an organization. Products are organized by categories and identified by organization-scoped unique SKUs. Each product tracks name, description, SKU, quantity, cost price, selling price, low-stock threshold, and optional product image (via UploadThing).

4. **Stock Transaction Management:** Logging of all stock-in and stock-out events as immutable `StockTransaction` records. Single and bulk stock adjustments with atomic Prisma transactions preventing negative stock. Real-time quantity updates on the associated `Product` record. Automatic daily transaction count tracking for Free tier quota enforcement.

5. **Manager Approval Workflow:** When a non-admin member of a Clerk organization initiates a stock adjustment, the system creates a `PENDING` `InventoryAdjustment` record instead of directly modifying stock. Organization admins can then approve (applying the stock change and creating a transaction log) or reject the request.

6. **Low-Stock Alert System:** Configurable per-product `lowStockThreshold` (default: 10 units). When a product's quantity drops to or below this threshold during any stock adjustment, the system automatically creates a `LowStockAlert` record and an `EmailNotification` record. Active alerts are resolved when stock returns above the threshold. PRO-tier organizations receive real-time email alerts via Resend. Active webhooks are dispatched for the `stock.low` event.

7. **Daily Low-Stock Digest (Cron):** A scheduled cron endpoint (`/api/cron/digest`) queries all products below their thresholds across all organizations, groups them by organization, and dispatches a consolidated HTML email digest to organization administrators.

8. **Category Management:** CRUD operations for product categories within an organization. Deletion is guarded — categories with associated products cannot be deleted.

9. **Barcode Management:** CRUD operations for product barcodes supporting EAN, UPC, and QR types. Enforced uniqueness per product-code combination via `@@unique([productId, code])`.

10. **Audit Trail:** Every product CREATE, UPDATE, and DELETE operation is logged as an `AuditLog` entry containing the user ID, user name, action type, entity type, entity ID, and a JSON payload of changes. Audit logs are paginated, searchable, and filterable by action type and entity type.

11. **Analytics Dashboard:** Real-time dashboard widgets displaying total products, total items in stock, low-stock count, and currency. A 30-day stock movement chart (Recharts) visualizing daily stock additions vs. removals. Recent activity feed showing the latest 5 transactions.

12. **CSV Import/Export:** Bulk inventory import from CSV files with automatic category creation, SKU-based upsert logic, and Free tier quota enforcement. Transaction history import from CSV with SKU-based product matching. PDF and CSV export of inventory data and transaction logs.

13. **Subscription Billing (Freemium Model):** Two-tier subscription model: FREE (limited) and PRO (unlimited). Razorpay-powered checkout flow with server-side subscription creation, client-side payment modal, HMAC signature verification, and webhook-based lifecycle management. Daily usage counter reset via a scheduled cron job.

14. **Developer Webhook Integrations:** Organizations can register custom webhook endpoints. When specific events occur (e.g., `stock.low`), the system dispatches signed HTTP POST requests to all active webhooks with HMAC-SHA256 signatures for payload verification.

15. **Organization Profile Management:** Update organization details (address, city, contact, logo, currency). Logo upload via UploadThing. Member synchronization from Clerk to local database.

16. **AI Demand Forecasting (v2.0):** A daily cron job feeds 30-day transaction history into an LLM (OpenAI/Groq). The AI calculates a `dynamicThreshold` for items experiencing high sales velocity, replacing static low-stock thresholds with intelligent, adaptive ones. All predictions are logged with reasoning in the `AIPredictionLog` table.

17. **Autonomous Procurement (v2.0):** When stock dips below the AI's `dynamicThreshold`, the system automatically drafts a `PurchaseOrder` in the database and uses the LLM to generate a context-aware email body. The system then uses Resend to email the linked `Supplier` upon admin approval.

18. **Supplier Management (v2.0):** Full CRUD operations for supplier profiles within an organization. Each supplier has name, email, phone, and can be linked to multiple products for automated procurement workflows.

### 2.3 User Characteristics

The system implements a **Clerk-managed RBAC model** with role enforcement at the organization level. Permissions are determined by the user's Clerk organization role (`org:admin` vs. member).

**Administrator (org:admin)**
- **Characteristics:** High technical literacy. Responsible for full governance of the organization's inventory and supply chain.
- **Permissions:** Full CRUD on products. Can adjust stock directly (no approval required). Can approve or reject pending stock adjustments from members. Can create/edit/delete categories. Can manage webhooks (create, toggle, delete). Can manage barcodes. Can update organization profile. Can view audit logs. Can manage billing/subscription. Can delete products (single and bulk). Can edit product details including low-stock thresholds. **v2.0:** Can manage suppliers (CRUD). Can approve AI-generated purchase orders. Can configure AI sensitivity. Can trigger manual AI forecasts for specific products.

**Member (default)**
- **Characteristics:** General contributor. Focused on day-to-day stock operations.
- **Permissions:** Can view the dashboard, inventory, transactions, and audit logs. Can initiate stock adjustments — these are routed through the **approval workflow** (creating PENDING `InventoryAdjustment` records) rather than directly modifying stock. Cannot create/edit/delete products. Cannot manage webhooks, barcodes, or organization settings. Cannot approve/reject adjustments. **v2.0:** Can view purchase orders and supplier list (read-only). Cannot approve POs or manage suppliers.

**Personal Workspace User (no active organization)**
- **Characteristics:** Individual user operating without a team.
- **Permissions:** Full admin-equivalent access within their automatically provisioned "Personal Workspace." No approval workflow — all stock adjustments apply immediately. Subject to Free tier limits unless upgraded to PRO. **v2.0:** Full access to AI features, supplier management, and procurement within personal workspace.

**System AI (Autonomous Actor) — v2.0**
- **Characteristics:** A background, non-human actor. Operates autonomously via scheduled cron jobs without user interaction.
- **Actions:** Continuously monitors database thresholds via the `/api/cron/ai-forecast` endpoint. Queries the LLM API with 30-day transaction velocity data. Updates `Product.dynamicThreshold` values based on AI analysis. Triggers autonomous `PurchaseOrder` draft generation when thresholds are breached. Generates natural language email bodies for supplier communication. All AI actions are logged in the `AIPredictionLog` table for auditability.

### 2.4 General Constraints

- **Client-Side Limitations:** The system requires a modern web browser supporting ES2020+ JavaScript and CSS3. As a React-based SPA with server-rendered initial loads, JavaScript is required for interactive functionality.

- **Authentication Dependency:** The entire authentication layer is delegated to Clerk. If Clerk's service is unavailable, users cannot log in, register, or perform authenticated operations. All protected routes are gated by Clerk's `clerkMiddleware` at the Next.js middleware level.

- **Multi-Tenant Isolation:** All data queries are scoped server-side using the `getAuthorizedOrgId()` helper which derives the tenant ID from the authenticated Clerk session. The system never accepts `organizationId` from client-side parameters to prevent cross-tenant data access.

- **Freemium Quota Enforcement:** FREE tier organizations are constrained to: maximum **3 products**, maximum **15 transactions per day**, and maximum **10 stock updates per day**. These limits are checked via the `canPerformAction()` permission gate before every write operation. Daily counters are reset at midnight UTC via the `/api/cron/reset-usage` endpoint.

- **Database Constraints:** The system is constrained by the performance and availability of the PostgreSQL instance. Composite unique constraints (`organizationId + sku` on Product, `productId + code` on Barcode) and indexed foreign keys ensure data integrity and query performance.

- **Rate Limiting:** All mutating server actions are rate-limited to **100 requests per 10-second sliding window** per user via Upstash Redis. If the Upstash service is unreachable, the rate limiter fails open (allows the request) with a console warning.

- **File Upload Constraints:** Product images and organization logos are limited to **4MB per file** via UploadThing middleware. Only image file types are accepted.

- **AI/LLM API Dependency (v2.0):** The AI predictive engine depends on external LLM API availability (OpenAI or Groq). If the LLM API is unreachable during a cron job execution, the forecast silently fails with error logging — existing `dynamicThreshold` values are preserved unchanged. AI features are non-blocking and never prevent core inventory operations.

- **AI Structured Output Constraint (v2.0):** The LLM API must be invoked using strict JSON mode (e.g., OpenAI `response_format: { type: "json_object" }`) to ensure deterministic, safely parseable responses. Free-form text responses from the LLM are not accepted for threshold calculations.

### 2.5 Assumptions and Dependencies

**Assumptions:**

- All monetary values (costPrice, sellingPrice) are stored as `Decimal` in PostgreSQL and serialized to JavaScript `number` types before client transmission.
- The Clerk webhook signing secret is properly configured to validate all incoming webhook events.
- The PostgreSQL instance is properly provisioned with adequate storage, memory, and network connectivity.
- Vercel (or equivalent hosting) is configured with cron job support for the `/api/cron/reset-usage` (daily at midnight UTC), `/api/cron/digest`, and `/api/cron/ai-forecast` endpoints.
- Razorpay API keys and plan IDs are correctly configured for the production environment.
- **v2.0:** An OpenAI or Groq API key is provisioned and configured in the environment (`OPENAI_API_KEY` or `GROQ_API_KEY`). The LLM model selection and prompt templates are managed in `src/lib/ai/`.

**Dependencies:**

The application relies on the following third-party NPM packages:

| Package | Version | Purpose |
|---|---|---|
| `next` | `16.1.6` | Full-stack React framework (App Router, Server Actions, API Routes) |
| `react` / `react-dom` | `19.2.3` | UI component library and DOM renderer |
| `@clerk/nextjs` | `^6.38.1` | Authentication, session management, organizations, and RBAC |
| `@clerk/themes` | `^2.4.55` | Customizable Clerk UI component themes |
| `@prisma/client` / `prisma` | `^7.4.1` | Type-safe PostgreSQL ORM and migration tooling |
| `@prisma/adapter-pg` | `^7.4.1` | PostgreSQL driver adapter for Prisma |
| `pg` | `^8.18.0` | PostgreSQL client for Node.js |
| `@tanstack/react-query` | `^5.90.21` | Server-state caching, background refetch, optimistic updates |
| `@tanstack/react-query-devtools` | `^5.91.3` | Development tools for TanStack Query debugging |
| `zustand` | `^5.0.11` | Lightweight client-side UI state management |
| `tailwindcss` | `^4` | Utility-first CSS framework |
| `@tailwindcss/postcss` | `^4` | PostCSS plugin for Tailwind CSS |
| `tw-animate-css` | `^1.4.0` | Animation utilities for Tailwind CSS |
| `radix-ui` | `^1.4.3` | Unstyled, accessible UI primitive components |
| `lucide-react` | `^0.575.0` | Icon library for React |
| `recharts` | `^3.7.0` | Composable charting library for analytics dashboards |
| `react-hook-form` | `^7.71.2` | Performant form state management with validation |
| `react-hot-toast` | `^2.6.0` | Toast notification system |
| `react-intersection-observer` | `^10.0.3` | Intersection Observer API hook for infinite scroll |
| `date-fns` | `^4.1.0` | Date utility functions |
| `use-debounce` | `^10.1.0` | Debounce hook for search input optimization |
| `class-variance-authority` | `^0.7.1` | Component variant management utility |
| `clsx` | `^2.1.1` | Conditional CSS class name utility |
| `tailwind-merge` | `^3.5.0` | Intelligent Tailwind CSS class merging |
| `@upstash/ratelimit` | `^2.0.8` | Serverless rate limiting (sliding window algorithm) |
| `@upstash/redis` | `^1.36.2` | Serverless Redis client for rate limiting backend |
| `razorpay` | `^2.9.6` | Razorpay Node.js SDK for subscription billing |
| `resend` | `^6.9.2` | Transactional email API for low-stock alerts |
| `svix` | `^1.85.0` | Webhook signature verification for Clerk events |
| `uploadthing` / `@uploadthing/react` | `^7.7.4` / `^7.3.3` | Authenticated file upload service |
| `papaparse` | `^5.5.3` | CSV parsing library for bulk import |
| `jspdf` / `jspdf-autotable` | `^4.2.0` / `^5.0.7` | PDF generation for inventory/transaction exports |
| `next-themes` | `^0.4.6` | Dark/light theme provider for Next.js |
| `dotenv` | `^17.3.1` | Environment variable loading |
| `effect` | `^3.18.4` | Functional effect system for TypeScript |
| `shadcn` | `^3.8.5` | CLI tool for installing UI component primitives |
| `openai` | `^4.x` | OpenAI Node.js SDK for LLM chat completions (demand forecasting, PO email drafting) |
| `groq-sdk` | `^0.x` | Groq SDK for high-speed LLM inference (alternative AI provider) |
| `typescript` | `^5` | Static type checking for JavaScript |

The deployment environment must support environment variables (`.env`) to securely store: `DATABASE_URL`, Clerk API keys and webhook secrets, Razorpay API keys and webhook secrets, Resend API key, UploadThing secret, Upstash Redis credentials, an optional `CRON_SECRET`, and **v2.0:** `OPENAI_API_KEY` (or `GROQ_API_KEY`) for LLM-powered AI features.

---

## 3. Specific Requirements

### 3.1 Functional Requirements

This section details the exact systemic behaviors based on user inputs.

#### 3.1.1 Authentication & Identity Module

**FR-1.1: User Registration**
- **Description:** The system shall allow new users to register via Clerk's hosted sign-up page at the `/sign-up` route.
- **Processing:** Clerk handles all registration logic including email/password validation, OAuth providers, and email verification. Upon successful registration, Clerk dispatches a `user.created` webhook event. The system's `/api/webhook/sign-up` endpoint receives this event, verifies its Svix HMAC signature, and creates a corresponding `User` record in the PostgreSQL database with `id`, `email`, `name`, and `avatarUrl`.
- **Outputs:** User record created in the local database. User redirected to the dashboard.

**FR-1.2: User Login**
- **Description:** The system shall authenticate existing users via Clerk's hosted sign-in page at the `/sign-in` route.
- **Processing:** Clerk manages session tokens (stored in HttpOnly cookies). The `clerkMiddleware` in `middleware.ts` protects all `/dashboard(.*)` routes, redirecting unauthenticated users to sign-in.
- **Outputs:** Authenticated session established. Access to protected routes granted.

**FR-1.3: Protected Route Enforcement**
- **Description:** All dashboard routes (`/dashboard/**`) shall be protected by authentication middleware.
- **Processing:** The Clerk middleware uses `createRouteMatcher(["/dashboard(.*)"])` to identify protected routes and calls `auth.protect()` to enforce authentication. Unauthenticated requests are redirected to the Clerk sign-in page.
- **Outputs:** 302 redirect to sign-in for unauthenticated users. Access granted for authenticated users.

**FR-1.4: User Synchronization (Webhook-Based)**
- **Description:** The system shall maintain a local copy of Clerk user data via real-time webhooks.
- **Processing:** The `/api/webhook/sign-up` endpoint handles `user.created` events by creating a local `User` record. The `ensureUserSynced()` helper in `auth-helpers.ts` provides a fallback: if a user makes a request but their record doesn't exist locally, the system fetches their profile from the Clerk API and upserts it into PostgreSQL.
- **Outputs:** Local `User` table always synchronized with Clerk user data.

**FR-1.5: Organization Management (Webhook-Based)**
- **Description:** The system shall synchronize Clerk organization lifecycle events to the local database.
- **Processing:** The webhook endpoint handles three event types:
  - `organization.created` / `organization.updated`: Upserts the `Organization` record with `id`, `name`, and `slug`.
  - `organization.deleted`: Deletes the corresponding `Organization` record.
- **Outputs:** Local `Organization` table synchronized with Clerk organization data.

**FR-1.6: Membership Synchronization (Webhook-Based)**
- **Description:** The system shall synchronize Clerk organization membership changes.
- **Processing:** The webhook endpoint handles three membership event types:
  - `organizationMembership.created`: Upserts the `User` record (ensuring foreign key integrity) then upserts the `OrganizationMember` record with `id`, `organizationId`, `userId`, and `role`.
  - `organizationMembership.updated`: Updates the member's `role`.
  - `organizationMembership.deleted`: Deletes the membership record.
- **Outputs:** Local `OrganizationMember` table reflects Clerk's live membership state.

**FR-1.7: Authorized Organization Resolution**
- **Description:** The system shall derive the tenant context from the authenticated session, never from client parameters.
- **Processing:** The `getAuthorizedOrgId()` helper function:
  1. Extracts `userId` and `orgId` from the Clerk `auth()` call.
  2. If `orgId` exists (user is in an active organization), uses that as the tenant ID after verifying the organization exists locally (auto-syncing from Clerk if not).
  3. If `orgId` is null (personal workspace), uses `userId` as the tenant ID and auto-provisions a "Personal Workspace" `Organization` record via upsert.
- **Outputs:** A verified, server-derived `organizationId` string used to scope all subsequent database queries.

#### 3.1.2 Product Management Module

**FR-2.1: Create Product**
- **Description:** Authenticated Admins (or personal workspace owners) shall be able to create new products.
- **Auth Required:** Yes. **Allowed Roles:** Admin, Personal Workspace Owner.
- **Inputs:** `name` (string, 1–255 chars, required), `sku` (string, 1–100 chars, required, unique per organization), `categoryId` (string, required), `description` (string, max 500 chars, optional), `quantity` (integer, ≥ 0, required), `lowStockThreshold` (integer, ≥ 0, default: 10), `costPrice` (number, ≥ 0, required), `sellingPrice` (number, ≥ 0, required), `imageUrl` (valid URL, optional).
- **Processing:**
  1. Input validated via `addProductSchema` (Zod).
  2. Rate limit checked via Upstash Redis.
  3. Organization ID derived via `getAuthorizedOrgId()`.
  4. Free tier quota checked via `canPerformAction(orgId, "ADD_PRODUCT")` — rejects if ≥ 3 products exist.
  5. Product created within a Prisma `$transaction`:
     - `Product` record inserted.
     - If `initialQuantity > 0`, a `StockTransaction` (type: "IN") is logged.
     - If quantity ≤ lowStockThreshold, a `LowStockAlert` and `EmailNotification` are created.
     - An `AuditLog` entry (action: "CREATE", entityType: "PRODUCT") is recorded.
  6. Cache invalidated via `revalidateTag` and `revalidatePath`.
  7. External webhooks dispatched if low stock detected.
- **Outputs:** `{ success: true, product: {...} }` on success. `{ success: false, error: "..." }` on failure.
- **Error Cases:** SKU uniqueness violation returns "A product with this SKU already exists." Free tier limit returns quota message.

**FR-2.2: Get Dashboard Data**
- **Description:** The system shall provide aggregated dashboard metrics for the authenticated organization.
- **Auth Required:** Yes.
- **Processing:** Fetches all products for the organization, computes: total product count, total items in stock (sum of quantities), low-stock item count (where quantity ≤ lowStockThreshold), and organization currency. Results are cached via `unstable_cache` with tag-based invalidation (`inventory-{orgId}`) and a 1-hour revalidation interval.
- **Outputs:** `{ products: [...], lowStockCount: N, totalItems: N, currency: "INR" }`.

**FR-2.3: Get Inventory Products (Paginated)**
- **Description:** The system shall provide a paginated, filterable list of products for the inventory table.
- **Auth Required:** Yes.
- **Inputs:** `cursor` (optional, string), `take` (optional, integer, 1–100, default: 25), `search` (optional, string — searches name and SKU case-insensitively), `status` (optional, enum: "ALL" | "IN_STOCK" | "LOW_STOCK"), `categoryId` (optional, string).
- **Processing:** Builds a dynamic Prisma `where` clause from filters. Uses cursor-based pagination (`take + 1` strategy to determine `nextCursor`). Status filter applied in-memory post-query. Results cached via `unstable_cache` with tag-based invalidation.
- **Outputs:** `{ products: [...], nextCursor: string | undefined }`.

**FR-2.4: Update Product**
- **Description:** Admins shall be able to update product details.
- **Auth Required:** Yes. **Allowed Roles:** Admin only (within organizations).
- **Inputs:** `productId` (string, required), `name`, `sku`, `categoryId`, `description`, `costPrice`, `sellingPrice`, `lowStockThreshold`, `imageUrl` (all following `updateProductSchema`).
- **Processing:**
  1. Input validated via `updateProductSchema` (Zod) and `entityIdSchema`.
  2. Role check: non-admins in organizations are rejected.
  3. Rate limit and Free tier update quota checked.
  4. Cross-tenant check: verifies product's `organizationId` matches the active org.
  5. Within a Prisma `$transaction`: product updated, daily update count incremented, low-stock alert logic executed (create or resolve), and an `AuditLog` entry recorded.
  6. Cache invalidated. External webhook dispatched if low stock.
- **Outputs:** `{ success: true, product: {...} }` or `{ success: false, error: "..." }`.

**FR-2.5: Delete Product**
- **Description:** Admins shall be able to permanently delete a product and all associated records.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `productId` (string, required).
- **Processing:**
  1. Role check and rate limit enforced.
  2. Cross-tenant verification.
  3. Within a Prisma `$transaction`: product deleted (Prisma's `onDelete: Cascade` automatically removes related `StockTransaction`, `LowStockAlert`, `InventoryAdjustment`, and `Barcode` records), and an `AuditLog` entry (action: "DELETE") is recorded with the deleted product's name and SKU.
  4. Cache invalidated.
- **Outputs:** `{ success: true }`.

**FR-2.6: Bulk Delete Products**
- **Description:** Admins shall be able to delete multiple products simultaneously.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `productIds` (array of strings).
- **Processing:** Fetches matching products within the org, bulk deletes via `deleteMany`, logs a single `AuditLog` entry with entityId "BULK" containing the count and details of all deleted items.
- **Outputs:** `{ success: true, count: N }`.

#### 3.1.3 Stock Transaction Module

**FR-3.1: Adjust Stock (Single Product)**
- **Description:** The system shall allow stock additions and removals for individual products.
- **Auth Required:** Yes.
- **Inputs:** `productId` (string, required), `quantityChange` (positive integer, required), `type` (enum: "IN" | "OUT", required).
- **Processing:**
  1. Input validated via `adjustStockSchema` (Zod).
  2. Rate limit enforced.
  3. Cross-tenant verification.
  4. Free tier transaction quota checked via `canPerformAction(orgId, "TRANSACTION")`.
  5. **Approval Routing:** If the user is a non-admin member of a Clerk organization (`orgRole !== "org:admin"`), an `InventoryAdjustment` record with status "PENDING" is created instead of modifying stock. Returns `{ status: "PENDING", message: "..." }`.
  6. **Direct Application (Admin/Personal):** Within an atomic Prisma `$transaction`:
     - Product quantity incremented (IN) or decremented (OUT).
     - **Negative stock guard:** If `updatedProduct.quantity < 0`, the entire transaction is rolled back with an "Insufficient stock" error.
     - `StockTransaction` record created.
     - Organization's `dailyTxCount` incremented.
     - Low-stock alert logic: create `LowStockAlert` + `EmailNotification` if below threshold, or resolve existing alerts if above threshold.
  7. Cache invalidated. External webhooks and email alerts dispatched post-transaction.
- **Outputs:** Serialized updated product object, or `{ status: "PENDING", message: "..." }` for non-admin members.

**FR-3.2: Bulk Adjust Stock**
- **Description:** The system shall allow atomic stock adjustments across multiple products simultaneously.
- **Auth Required:** Yes.
- **Inputs:** `items` (array, 1–50 items, each containing: `productId`, `quantityChange`, `type`, `notes` (optional)).
- **Processing:**
  1. Validated via `bulkAdjustStockSchema` (Zod).
  2. All products verified to belong to the same organization.
  3. **Approval Routing (Non-Admin):** Individual `PENDING` adjustments created for each line item.
  4. **Direct Application (Admin/Personal):** All updates applied within a single atomic Prisma `$transaction`. Per-product negative stock guard. Per-product low-stock alert handling. `dailyTxCount` incremented by the total number of items.
- **Outputs:** `{ status: "OK", updatedCount: N }` or `{ status: "PENDING", message: "..." }`.

**FR-3.3: Get Stock Transactions (Paginated)**
- **Description:** The system shall provide a paginated, filterable transaction history.
- **Auth Required:** Yes.
- **Inputs:** `cursor` (optional), `take` (default: 20), `search` (optional, searches product name/SKU), `type` (optional, enum: "ALL" | "IN" | "OUT").
- **Processing:** Paginated query via cursor-based pagination. Includes product details (name, SKU, category) and user details (name, email). Ordered by `createdAt` descending.
- **Outputs:** `{ transactions: [...], nextCursor: string | undefined }`.

**FR-3.4: Get Recent Activity**
- **Description:** The system shall return the 5 most recent stock transactions for the dashboard activity feed.
- **Auth Required:** Yes.
- **Processing:** Fetches latest 5 `StockTransaction` records scoped to the organization.
- **Outputs:** Array of transaction objects with populated product and user data.

#### 3.1.4 Approval Workflow Module

**FR-4.1: Get Pending Adjustments**
- **Description:** The system shall list all pending inventory adjustment requests for the organization.
- **Auth Required:** Yes.
- **Processing:** Queries `InventoryAdjustment` where `status = "PENDING"` and product belongs to the authenticated org. Includes product details (name, SKU, quantity) and requester details (name, email). Ordered by `createdAt` descending.
- **Outputs:** Array of pending adjustment objects.

**FR-4.2: Approve Adjustment**
- **Description:** Admins shall be able to approve pending stock adjustment requests, applying the stock change.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `adjustmentId` (string, required).
- **Processing:**
  1. Cross-tenant verification.
  2. Within a Prisma `$transaction`:
     - Adjustment status updated to "APPROVED" with `approvedById` and `approvedAt`.
     - Product quantity incremented by `quantityChange` (positive for IN, negative for OUT).
     - `StockTransaction` logged (attributed to the original requester, with "Approved By Admin" note).
     - Low-stock alert logic executed.
  3. External webhook dispatched if low stock.
  4. Cache and approvals page invalidated.
- **Outputs:** `{ success: true }`.

**FR-4.3: Reject Adjustment**
- **Description:** Admins shall be able to reject pending stock adjustment requests.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `adjustmentId` (string, required).
- **Processing:** Cross-tenant verification. Updates adjustment status to "REJECTED" with `approvedById` and `approvedAt`. No stock change occurs.
- **Outputs:** `{ success: true }`.

#### 3.1.5 Category Management Module

**FR-5.1: Get Categories**
- **Description:** The system shall list all categories for the authenticated organization.
- **Auth Required:** Yes.
- **Processing:** Fetches categories scoped to the org, including product count per category. Results cached via `unstable_cache` with tag-based invalidation (`categories-{orgId}`).
- **Outputs:** Array of category objects with `_count: { products: N }`.

**FR-5.2: Create Category**
- **Description:** Authenticated users shall be able to create new product categories.
- **Auth Required:** Yes.
- **Inputs:** `name` (string, 1–100 chars, required), `description` (string, max 500 chars, optional).
- **Processing:** Validated via `createCategorySchema` (Zod). Category created scoped to the authenticated org. Cache invalidated.
- **Outputs:** Created category object.

**FR-5.3: Update Category**
- **Description:** Authenticated users shall be able to update category details.
- **Auth Required:** Yes.
- **Inputs:** `id` (string, required), `name`, `description`.
- **Processing:** Validated via `updateCategorySchema`. Cache invalidated.
- **Outputs:** Updated category object.

**FR-5.4: Delete Category**
- **Description:** Authenticated users shall be able to delete a category, provided it has no associated products.
- **Auth Required:** Yes.
- **Inputs:** `id` (string, required).
- **Processing:** Checks product count for the category. If `count > 0`, throws error: "Cannot delete category because it contains N products." Otherwise, deletes the category. Cache invalidated.
- **Outputs:** `{ success: true }`.
- **Error Cases:** 400 if category has associated products.

#### 3.1.6 Barcode Management Module

**FR-6.1: Get Barcodes**
- **Description:** The system shall list all barcodes for a specific product.
- **Auth Required:** Yes.
- **Inputs:** `productId` (string, required).
- **Processing:** Cross-tenant verification (product must belong to user's org). Fetches barcodes ordered by `createdAt` descending.
- **Outputs:** Array of barcode objects.

**FR-6.2: Add Barcode**
- **Description:** Admins shall be able to add a barcode to a product.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `productId` (string), `code` (string), `type` (string: "EAN" | "UPC" | "QR").
- **Processing:** Cross-tenant verification. Creates barcode with `isPrimary: false`. Prisma's `@@unique([productId, code])` constraint prevents duplicates.
- **Outputs:** `{ success: true, barcode: {...} }` or `{ success: false, error: "This barcode already exists..." }`.

**FR-6.3: Delete Barcode**
- **Description:** Admins shall be able to delete a barcode.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `id` (string, required).
- **Processing:** Cross-tenant verification (barcode's parent product must belong to user's org). Deletes the barcode.
- **Outputs:** `{ success: true }`.

#### 3.1.7 Audit Log Module

**FR-7.1: Get Audit Logs (Paginated)**
- **Description:** The system shall provide a paginated, filterable audit trail.
- **Auth Required:** Yes.
- **Inputs:** `cursor` (optional), `take` (default: 25), `search` (optional, searches userName and entityId), `action` (optional, enum: "ALL" | "CREATE" | "UPDATE" | "DELETE"), `entityType` (optional, enum: "ALL" | "PRODUCT").
- **Processing:** Builds a dynamic `where` clause from filters. Cursor-based pagination with `take + 1` strategy. Includes user email. Ordered by `createdAt` descending.
- **Outputs:** `{ auditLogs: [...], nextCursor: string | undefined }`.

#### 3.1.8 Webhook Integration Module

**FR-8.1: Get Webhooks**
- **Description:** Admins shall be able to view all registered webhook configurations.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Processing:** Scoped to the authenticated org. Ordered by `createdAt` descending.
- **Outputs:** Array of webhook configuration objects.

**FR-8.2: Create Webhook**
- **Description:** Admins shall be able to register new webhook endpoints.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `url` (string, valid HTTP/HTTPS URL, required), `secret` (string, max 255 chars, optional).
- **Processing:** Validated via `createWebhookSchema` (Zod). URL protocol validated. Created with default event `["stock.low"]` and `isActive: true`.
- **Outputs:** `{ success: true, webhook: {...} }`.

**FR-8.3: Toggle Webhook**
- **Description:** Admins shall be able to enable/disable a webhook.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `id` (string), `isActive` (boolean).
- **Processing:** Validated via `toggleWebhookSchema`. Updates the `isActive` field scoped to the org.
- **Outputs:** `{ success: true }`.

**FR-8.4: Delete Webhook**
- **Description:** Admins shall be able to permanently delete a webhook configuration.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `id` (string).
- **Processing:** Deletes the webhook scoped to the org.
- **Outputs:** `{ success: true }`.

**FR-8.5: Webhook Dispatch**
- **Description:** The system shall dispatch HTTP POST requests to active webhooks when trigger events occur.
- **Processing:** When a `stock.low` event is detected, the `dispatchWebhooks()` function:
  1. Fetches all active webhooks for the organization.
  2. Filters webhooks whose `events` array includes `"*"` or the specific event name.
  3. Constructs a JSON payload with event type, product details, and timestamp.
  4. If the webhook has a `secret`, computes an HMAC-SHA256 signature and attaches it as the `x-swiftstock-signature` header.
  5. Dispatches a fire-and-forget `fetch()` POST request.
- **Outputs:** HTTP POST requests sent to registered webhook URLs.

#### 3.1.9 Subscription & Billing Module

**FR-9.1: Create Subscription**
- **Description:** The system shall initiate a Razorpay subscription for the PRO tier upgrade.
- **Endpoint:** `POST /api/subscriptions/create`
- **Auth Required:** Yes.
- **Processing:** Verifies the org is not already PRO. Creates a Razorpay subscription with a 12-month recurring plan. Passes `orgId` in the subscription `notes` for webhook mapping. Returns the `subscriptionId` and Razorpay `key` for client-side checkout initialization.
- **Outputs:** `{ subscriptionId: "...", key: "..." }`.

**FR-9.2: Verify Subscription Payment**
- **Description:** The system shall verify Razorpay payment signatures after checkout completion.
- **Endpoint:** `POST /api/subscriptions/verify`
- **Auth Required:** Yes.
- **Inputs:** `razorpay_payment_id`, `razorpay_subscription_id`, `razorpay_signature`.
- **Processing:** Computes expected HMAC-SHA256 signature: `payment_id|subscription_id` signed with `RAZORPAY_KEY_SECRET`. Compares with provided signature. If valid, upgrades the org to PRO tier (`subscriptionTier: "PRO"`, `isSubscribed: true`, stores `razorpaySubId`).
- **Outputs:** `{ success: true, tier: "PRO" }`.
- **Error Cases:** Signature mismatch returns "Invalid payment signature. Possible fraud attempt."

**FR-9.3: Cancel Subscription**
- **Description:** Admins shall be able to cancel their PRO subscription.
- **Endpoint:** `POST /api/subscriptions/cancel`
- **Auth Required:** Yes.
- **Inputs:** `cancelAtCycleEnd` (optional boolean, default: false).
- **Processing:** Cancels the Razorpay subscription (immediately or at cycle end). Downgrades the org to FREE tier in the database. Clears `razorpaySubId`.
- **Outputs:** `{ success: true, message: "..." }`.

**FR-9.4: Razorpay Webhook Handler**
- **Description:** The system shall handle Razorpay subscription lifecycle events via webhooks.
- **Endpoint:** `POST /api/webhook/razorpay`
- **Processing:**
  - Verifies the HMAC-SHA256 signature using `RAZORPAY_WEBHOOK_SECRET`.
  - `subscription.authenticated` / `subscription.activated`: Upgrades the org to PRO (using `orgId` from subscription notes).
  - `subscription.cancelled` / `subscription.halted`: Downgrades the org to FREE (matched via `razorpaySubId`).
- **Outputs:** `{ status: "ok" }`.

#### 3.1.10 CSV Import/Export Module

**FR-10.1: Import Inventory CSV**
- **Description:** The system shall bulk-import products from a CSV file.
- **Auth Required:** Yes.
- **Inputs:** `csvText` (string, raw CSV content).
- **Expected CSV Headers:** `Product Name`, `SKU`, `Quantity`, `Low Stock Threshold`, `Cost Price`, `Selling Price`, `Category` (optional).
- **Processing:**
  1. Parsed via PapaParse with header mode.
  2. Rows iterated — invalid rows (no SKU or name) and "TOTALS" rows are skipped.
  3. Category handling: matches existing categories case-insensitively or creates new ones. Defaults to "Uncategorized" if empty.
  4. For new products: Free tier `ADD_PRODUCT` quota checked.
  5. Products upserted by organization-scoped SKU (`organizationId_sku` composite key).
- **Outputs:** `{ success: true, count: N }` or `{ success: false, error: "..." }`.

**FR-10.2: Import Transactions CSV**
- **Description:** The system shall import historical transaction records from CSV.
- **Auth Required:** Yes.
- **Inputs:** `csvText` (string).
- **Expected CSV Headers:** `SKU`, `Action` ("Stock Added" / "Stock Removed"), `Quantity Change`, `Notes` (optional).
- **Processing:** Matches transactions to existing products by SKU. Creates `StockTransaction` records. Does not modify live product quantities (records are historical only).
- **Outputs:** `{ success: true, count: N }`.

#### 3.1.11 Cron Job Module

**FR-11.1: Reset Daily Usage Counters**
- **Description:** The system shall reset FREE tier daily usage counters at midnight UTC.
- **Endpoint:** `GET /api/cron/reset-usage`
- **Schedule:** Daily at `0 0 * * *` (midnight UTC) via Vercel Cron.
- **Processing:** Updates all `Organization` records: sets `dailyTxCount = 0`, `dailyUpdateCount = 0`, and `lastResetDate` to current timestamp.
- **Outputs:** `{ success: true, message: "Reset usage for N organizations." }`.

**FR-11.2: Daily Low-Stock Digest Email**
- **Description:** The system shall send a daily consolidated email digest of all low-stock products.
- **Endpoint:** `GET /api/cron/digest`
- **Schedule:** Configurable via Vercel Cron (recommended: daily).
- **Processing:**
  1. Authenticates via `CRON_SECRET` bearer token.
  2. Executes a raw SQL query: `SELECT * FROM Product WHERE quantity < lowStockThreshold`.
  3. Groups results by `organizationId`.
  4. For each organization, generates an HTML email table listing product names, SKUs, current quantities, and thresholds.
  5. Dispatches via Resend (if API key configured) or logs mock dispatch.
- **Outputs:** `{ success: true, notifiedOrgs: N }`.

#### 3.1.12 Analytics Module

**FR-12.1: Get Analytics Data**
- **Description:** The system shall provide 30-day stock movement data for the analytics chart.
- **Auth Required:** Yes.
- **Processing:** Queries `StockTransaction` records from the last 30 days scoped to the org. Groups by date (YYYY-MM-DD), summing `added` (IN) and `removed` (OUT) quantities per day. Formats dates as "Month Day" (e.g., "Mar 15").
- **Outputs:** Array of `{ date: "Mar 15", added: N, removed: N }` objects for Recharts rendering.

#### 3.1.13 Organization Settings Module

**FR-13.1: Update Organization Profile**
- **Description:** The system shall allow updating organization business details.
- **Auth Required:** Yes.
- **Inputs:** `address` (optional), `city` (optional), `contact` (optional), `logoUrl` (optional, valid URL), `currency` (optional, exactly 3 characters).
- **Processing:** Validated via `updateOrgProfileSchema` (Zod). Updates the `Organization` record. Invalidates dashboard and settings caches.
- **Outputs:** Updated organization object.

**FR-13.2: Sync Organization Members**
- **Description:** The system shall synchronize membership data from Clerk to the local database.
- **Auth Required:** Yes.
- **Processing:** Fetches the membership list from Clerk's API. Upserts all `User` and `OrganizationMember` records within a single Prisma batch transaction.
- **Outputs:** `{ success: true, count: N }`.

**FR-13.3: Get Organization Members**
- **Description:** The system shall list all members of the authenticated organization.
- **Auth Required:** Yes.
- **Processing:** Fetches `OrganizationMember` records with populated user data (name, email, avatar).
- **Outputs:** Array of member objects.

**FR-13.4: Get Organization Details**
- **Description:** The system shall return the authenticated organization's profile with product count.
- **Auth Required:** Yes.
- **Processing:** Fetches the `Organization` record including `_count: { products: true }`.
- **Outputs:** Organization object with product count.

#### 3.1.14 File Upload Module

**FR-14.1: Upload Product Image**
- **Description:** The system shall allow authenticated users to upload product images.
- **Endpoint:** `POST /api/uploadthing` (route: `productImage`)
- **Constraints:** Image file type only. Maximum 4MB. Single file per upload.
- **Processing:** UploadThing middleware verifies Clerk authentication (`userId` must exist). File is uploaded to UploadThing's CDN. Returns the uploaded file's URL.
- **Outputs:** `{ uploadedBy: "userId", url: "https://..." }`.

**FR-14.2: Upload Organization Logo**
- **Description:** The system shall allow authenticated users to upload organization logos.
- **Endpoint:** `POST /api/uploadthing` (route: `organizationLogo`)
- **Constraints:** Same as FR-14.1.
- **Outputs:** `{ uploadedBy: "userId", url: "https://..." }`.

#### 3.1.15 AI Predictive Engine Module (v2.0)

**FR-15.1: Generate Demand Forecast**
- **Description:** The system shall analyze historical transaction data to predict future demand and dynamically adjust product restock thresholds.
- **Auth Required:** Bearer Token (CRON_SECRET) for automated execution. Clerk Auth for manual trigger.
- **Processing:** A daily cron job (`GET /api/cron/ai-forecast`) executes the following pipeline for each organization:
  1. Queries `StockTransaction` records for the past 30 days, grouped by product.
  2. Calculates sales velocity metrics: total units sold, average daily consumption, peak consumption days, and trend direction (accelerating/decelerating/stable).
  3. Formats this data into a structured JSON payload.
  4. Sends the payload to the LLM API (OpenAI GPT-4o or Groq Llama) via the `src/lib/ai/llm-client.ts` SDK client with a system prompt from `src/lib/ai/prompts.ts`.
  5. The LLM is invoked in **strict JSON mode** (`response_format: { type: "json_object" }`) and returns a JSON object containing: `suggestedThreshold` (integer), `reasoning` (string, natural language explanation), and `confidence` (string: "HIGH" / "MEDIUM" / "LOW").
  6. The response is validated (threshold must be a positive integer).
  7. The `Product.dynamicThreshold` field is updated with the new value via Prisma.
  8. An `AIPredictionLog` record is created capturing: `productId`, `previousLimit`, `newLimit`, and `reasoning`.
  9. Cache invalidated via `revalidateTag("inventory-{orgId}")`.
- **Outputs:** Updated `dynamicThreshold` on the Product table and a new `AIPredictionLog` entry per product analyzed.
- **Error Handling:** If the LLM API is unreachable or returns malformed JSON, the existing `dynamicThreshold` is preserved unchanged. The error is logged, and processing continues to the next product.

**FR-15.2: Trigger Manual Forecast**
- **Description:** Admins shall be able to force an immediate LLM evaluation for a specific product on demand.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `productId` (string, required).
- **Processing:** Executes the same pipeline as FR-15.1 but for a single product only. Cross-tenant verification enforced. Returns the AI's reasoning and new threshold directly to the UI.
- **Outputs:** `{ success: true, previousThreshold: N, newThreshold: N, reasoning: "..." }` or `{ success: false, error: "..." }`.

#### 3.1.16 Autonomous Procurement Module (v2.0)

**FR-16.1: Autonomous Purchase Order Draft**
- **Description:** When stock falls below the AI's `dynamicThreshold`, the system shall autonomously draft a Purchase Order.
- **Auth Required:** System-initiated (within `adjustStock` transaction) or Admin-initiated.
- **Processing:** Within the `adjustStock` server action transaction, after stock quantity is updated:
  1. If `updatedProduct.quantity <= updatedProduct.dynamicThreshold` **and** the product has a linked `supplierId`:
     a. The system calculates a suggested order quantity: `dynamicThreshold * 2 - currentQuantity` (ensuring sufficient buffer).
     b. The LLM API is called asynchronously (fire-and-forget, non-blocking) to generate a polite, context-aware email body requesting the specific quantity from the supplier. The prompt includes product name, SKU, current stock, order quantity, and supplier name.
     c. A `PurchaseOrder` record is created with: `status: "DRAFT"`, `generatedBy: "AI"`, `emailBodyDraft` containing the LLM-generated email text, linked to the product, supplier, and organization.
  2. Admin is notified via the dashboard procurement panel that a new draft PO awaits approval.
- **Outputs:** `PurchaseOrder` record created with status `DRAFT`. Dashboard notification for admin.

**FR-16.2: Manual Purchase Order Creation**
- **Description:** Admins shall be able to manually create purchase orders for any product with a linked supplier.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `productId` (string, required), `supplierId` (string, required), `quantity` (positive integer, required), `emailBody` (string, optional — if omitted, LLM generates a draft).
- **Processing:** Creates a `PurchaseOrder` with `generatedBy: "MANUAL"` and `status: "DRAFT"`. If no `emailBody` provided, the LLM drafts one asynchronously.
- **Outputs:** `{ success: true, purchaseOrder: {...} }`.

**FR-16.3: Approve and Dispatch Purchase Order**
- **Description:** Admins shall be able to approve an AI-drafted or manual PO, triggering email dispatch to the supplier.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `purchaseOrderId` (string, required).
- **Processing:**
  1. Cross-tenant verification.
  2. Validates PO status is `DRAFT`.
  3. Updates status from `DRAFT` to `SENT`.
  4. Dispatches the `emailBodyDraft` content via the **Resend API** to the supplier's email address.
  5. An `AuditLog` entry is recorded (action: "CREATE", entityType: "PURCHASE_ORDER").
- **Outputs:** `{ success: true, message: "Purchase order sent to supplier." }`.

**FR-16.4: Update Purchase Order Status**
- **Description:** Admins shall be able to update a PO's status through its lifecycle.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `purchaseOrderId` (string), `status` (enum: "FULFILLED" | "CANCELLED").
- **Processing:** Validates transition is legal (SENT → FULFILLED, DRAFT/SENT → CANCELLED). Updates record.
- **Outputs:** `{ success: true }`.

**FR-16.5: Get Purchase Orders (Paginated)**
- **Description:** The system shall provide a paginated, filterable list of purchase orders.
- **Auth Required:** Yes.
- **Inputs:** `cursor` (optional), `take` (default: 20), `status` (optional filter), `generatedBy` (optional: "AI" | "MANUAL").
- **Processing:** Cursor-based pagination. Includes product details, supplier details. Ordered by `createdAt` descending.
- **Outputs:** `{ purchaseOrders: [...], nextCursor: string | undefined }`.

#### 3.1.17 Supplier Management Module (v2.0)

**FR-17.1: Create Supplier**
- **Description:** Admins shall be able to create supplier profiles for automated procurement.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `name` (string, required), `email` (string, valid email, required), `phone` (string, optional).
- **Processing:** Validated via Zod schema. Created scoped to the authenticated organization. Cache invalidated.
- **Outputs:** `{ success: true, supplier: {...} }`.

**FR-17.2: Get Suppliers**
- **Description:** The system shall list all suppliers for the authenticated organization.
- **Auth Required:** Yes.
- **Processing:** Fetches suppliers scoped to the org, including product count per supplier. Ordered by name.
- **Outputs:** Array of supplier objects with `_count: { products: N }`.

**FR-17.3: Update Supplier**
- **Description:** Admins shall be able to update supplier contact details.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `id` (string, required), `name`, `email`, `phone`.
- **Processing:** Cross-tenant verification. Updates the supplier record. Cache invalidated.
- **Outputs:** Updated supplier object.

**FR-17.4: Delete Supplier**
- **Description:** Admins shall be able to delete a supplier profile.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `id` (string, required).
- **Processing:** Cross-tenant verification. Products linked to this supplier have their `supplierId` set to `null` (via `onDelete: SetNull`). Deletes the supplier. Cache invalidated.
- **Outputs:** `{ success: true }`.

**FR-17.5: Link Supplier to Product**
- **Description:** Admins shall be able to associate a supplier with a product for automated procurement.
- **Auth Required:** Yes. **Allowed Roles:** Admin only.
- **Inputs:** `productId` (string, required), `supplierId` (string or null, required).
- **Processing:** Updates the `Product.supplierId` field. Setting to `null` unlinks the supplier.
- **Outputs:** Updated product object.

### 3.2 External Interface Requirements

#### 3.2.1 User Interfaces (UI)

The user interface is constructed as a **hybrid Server/Client rendered** application using React v19 within the Next.js 16 App Router, with Tailwind CSS v4 for styling.

**Landing Page (`/`):** Marketing page with hero section, feature cards (Dashboard-First, Automated Alerts, Multi-Tenant RBAC), benefits section (Zero-Lag Architecture, Type-Safe Reliability, Optimistic Updates, Seamless Imports), and footer. Dynamically shows "Return to Dashboard" for authenticated users and "Start Managing for Free" for visitors. Includes an onboarding tutorial component for unauthenticated visitors.

**Sign In (`/sign-in`) / Sign Up (`/sign-up`):** Clerk-hosted authentication components rendered within the application's layout, inheriting the application's theme.

**Dashboard (`/dashboard`):** Server Component rendering real-time KPI widgets (total products, total items, low-stock alerts, currency), a 30-day analytics chart (Recharts), recent activity feed (latest 5 transactions), system status panel (database health, active webhooks count), and quick-link cards for integrations and team management.

**Inventory (`/dashboard/inventory`):** Client Component featuring a data-dense table with:
- Search bar with debounced filtering (name/SKU).
- Status filter (All / In Stock / Low Stock).
- Category filter dropdown.
- Cursor-based infinite scroll pagination.
- Per-row actions: Stock In, Stock Out, Edit, Manage Barcodes, Delete.
- Bulk selection with bulk delete and bulk transaction actions.
- "Add Product" button triggering a modal form.
- CSV import and PDF/CSV export buttons.

**Transaction History (`/dashboard/transactions`):** Paginated table of all stock transactions with:
- Search bar (product name/SKU).
- Type filter (All / Stock In / Stock Out).
- Infinite scroll pagination.
- Each row displays: date/time, product name, SKU, category, type badge, quantity change, notes, and user who performed the action.
- CSV export and import buttons.

**Approval Queue (`/dashboard/approvals`):** List of pending inventory adjustment requests showing requester details, product, requested quantity change, reason, and Approve/Reject action buttons (visible only to admins).

**Audit Trail (`/dashboard/audit`):** Paginated table of all audit log entries with:
- Search bar (user name / entity ID).
- Action type filter (All / CREATE / UPDATE / DELETE).
- Entity type filter (All / PRODUCT).
- Expandable row showing the JSON `changes` payload.

**Settings (`/dashboard/settings/`):** Multi-page settings section with sidebar navigation:
- **Categories (`/settings/categories`):** CRUD interface for product categories.
- **Organization (`/settings/organization`):** Organization profile form (address, city, contact, logo upload, currency), member list with Clerk sync button.
- **Webhooks (`/settings/webhooks`):** Webhook CRUD with URL, secret, active toggle, and delete.
- **Billing (`/settings/billing`):** Current plan display, PRO upgrade button (triggers Razorpay checkout), cancel subscription.

**Supplier Management (`/dashboard/suppliers`) — v2.0:** Admin-only CRUD interface for supplier profiles. Table listing all suppliers with name, email, phone, and linked product count. Add/Edit/Delete actions. Search and filter capabilities.

**Procurement (`/dashboard/procurement`) — v2.0:** Dashboard for AI-generated and manual purchase orders. Table showing: PO ID, product name, supplier name, quantity, status badge (DRAFT/SENT/FULFILLED/CANCELLED), generated-by indicator (AI/MANUAL), and created date. Admin actions: "Approve & Send" (for DRAFT POs), "Mark Fulfilled", "Cancel". Expandable row showing the LLM-generated email draft preview. Filter by status and generated-by type.

**AI Insights Panel (Dashboard Widget) — v2.0:** Dashboard widget displaying recent AI prediction activity — products with recently updated dynamic thresholds, the AI's reasoning, and a "Trigger Manual Forecast" button for on-demand analysis.

**Modal Overlays:** All product CRUD operations (Add, Edit, Delete), stock adjustments (single, bulk), and barcode management occur within modal pop-ups over the current view to prevent navigation.

**Theme Toggle:** Dark/light/system theme switcher accessible from the header, powered by `next-themes`.

**Toast Notification System:** Non-blocking, auto-dismissing toast notifications (top-right position) for success/error feedback on all operations. Managed via `react-hot-toast`.

**Notification Bell:** Header component showing unresolved low-stock alert count with a dropdown listing affected products.

**Loading States:** Full-page loading spinner for dashboard. Skeleton loading states via Next.js `loading.tsx` convention.

#### 3.2.2 Software Interfaces (Server Actions & API Routes)

The backend logic is split between **Server Actions** (for client-invoked mutations) and **API Routes** (for external integrations).

**Server Actions** (invoked via `"use server"` directive):
- Inventory: `getDashboardData`, `getInventoryProducts`, `adjustStock`, `bulkAdjustStock`, `addProductAction`, `updateProductAction`, `deleteProductAction`, `bulkDeleteProductsAction`, `getStockTransactions`, `getRecentActivity`, `lowStockProducts`, `getLowStockAlerts`, `getAnalyticsData`, `getActiveWebhooksCount`.
- Approvals: `getPendingAdjustments`, `approveAdjustment`, `rejectAdjustment`.
- Settings: `getCategories`, `createCategory`, `updateCategory`, `deleteCategory`, `syncOrganizationMembers`, `getOrganizationMembers`, `updateOrganizationProfile`, `getOrganization`.
- Webhooks: `getWebhooks`, `createWebhook`, `toggleWebhook`, `deleteWebhook`.
- Barcodes: `getBarcodes`, `addBarcode`, `deleteBarcode`.
- Import: `importInventoryCSV`, `importTransactionsCSV`.

**API Routes** (REST endpoints):
- `POST /api/webhook/sign-up` — Clerk webhook receiver.
- `POST /api/webhook/razorpay` — Razorpay payment webhook receiver.
- `POST /api/subscriptions/create` — Initiate Razorpay subscription.
- `POST /api/subscriptions/verify` — Verify Razorpay payment signature.
- `POST /api/subscriptions/cancel` — Cancel active subscription.
- `GET /api/cron/reset-usage` — Daily usage counter reset.
- `GET /api/cron/digest` — Daily low-stock email digest.
- `GET /api/cron/ai-forecast` — Daily AI demand forecasting cron (v2.0).
- `POST /api/uploadthing` — UploadThing file upload handler.

#### 3.2.3 Hardware Interfaces

No specialized hardware is required. The system shall operate on standard cloud platforms (Vercel for the Next.js application, Neon/Supabase/RDS for PostgreSQL) or local development machines. The application utilizes standard network interface controllers (NICs) via TCP/IP protocols. The Next.js development server defaults to port `3000`.

#### 3.2.4 Communication Interfaces

- **HTTP/HTTPS:** All client-server communication uses HTTPS with JSON payloads (Server Actions use Next.js's internal RPC protocol; API Routes use standard REST).
- **Webhook HTTP (Outbound):** Server-to-external-endpoint communication for developer-registered webhooks via HTTP POST with JSON payloads and HMAC-SHA256 signatures.
- **Webhook HTTP (Inbound):** Clerk → application webhook events verified via Svix. Razorpay → application webhook events verified via HMAC-SHA256.
- **PostgreSQL Wire Protocol:** Application-to-database communication via the PostgreSQL connection string over default port `5432` (or as specified in `DATABASE_URL`).
- **Resend API (HTTPS):** Server-to-Resend communication for transactional email dispatch.
- **Upstash Redis (HTTPS):** Server-to-Upstash communication for rate limiting operations.
- **UploadThing API (HTTPS):** Client/server-to-UploadThing communication for file uploads.
- **Razorpay API (HTTPS):** Server-to-Razorpay communication for subscription management.
- **OpenAI / Groq API (HTTPS) — v2.0:** Server-to-LLM communication for demand forecasting chat completions and purchase order email body generation. Uses JSON mode for structured outputs.

### 3.3 Performance Requirements

- **UI Rendering (RSC):** Initial page loads using React Server Components must deliver fully rendered HTML within **200ms** server-side processing time (excluding network latency), leveraging Next.js streaming.

- **Server Action Latency:** 95% of read operations (cached queries via `unstable_cache`) must return in under **100ms**. Uncached read operations must complete in under **300ms**.

- **Write Operations:** Database mutations (Server Actions with `$transaction`) must complete in under **500ms**, including all validation, rate limit checks, permission gates, transaction logic, and cache invalidation.

- **Pagination:** All list views use cursor-based pagination (default page sizes: 20–25 items) to prevent unbounded query result sizes. Total count queries are avoided in favor of the `take + 1` strategy for determining `hasNextPage`.

- **Cache Strategy:** Dashboard and inventory data are cached via `unstable_cache` with:
  - Tag-based invalidation (`inventory-{orgId}`, `categories-{orgId}`) for immediate consistency after mutations.
  - 1-hour `revalidate` interval as a fallback safety net.

- **Rate Limiting:** Upstash Redis-backed sliding window: **100 requests per 10 seconds per user**. Latency for rate limit checks should be under **10ms** (Upstash global edge).

- **Concurrent Users:** The serverless architecture (Vercel) must handle elastic scaling with no degradation. Individual PostgreSQL connection pooling (via `@prisma/adapter-pg`) must support concurrent server action invocations without connection exhaustion.

- **AI API Latency (v2.0):** LLM API calls (OpenAI/Groq) must be executed **asynchronously (non-blocking)** during user operations or relegated to background cron jobs. AI calls must **never** block the critical path of server actions to maintain the < 500ms response time guarantee. Typical LLM response times of 1–5 seconds are acceptable within cron job contexts.

### 3.4 Design Constraints

- **Frontend Framework:** Must be **Next.js v16** with the **App Router** paradigm. Pages must use Server Components by default, with Client Components explicitly marked via `"use client"`.

- **Backend Architecture:** Must use **Next.js Server Actions** (marked `"use server"`) for all data mutations and **API Routes** for external integrations (webhooks, subscriptions, cron, uploads).

- **Database:** Must be **PostgreSQL** with **Prisma v7** as the ORM layer using the `@prisma/adapter-pg` driver adapter.

- **Authentication:** Must use **Clerk** (`@clerk/nextjs`) for all authentication, session management, and organization/RBAC features. No custom auth implementation.

- **State Management:** Client-side UI state must be managed via **Zustand** (`useInventoryStore`). Server-state caching must use **TanStack Query** (`QueryProvider` wrapping the app).

- **Input Validation:** All server-side inputs must be validated via **Zod** schemas defined in `validations.ts`. No raw user input should reach database queries.

- **Styling:** Must use **Tailwind CSS v4** utility classes. Component variants managed via `class-variance-authority` (CVA). Class merging via `tailwind-merge` + `clsx` (combined in the `cn()` utility).

- **Language Standards:** All code must use **TypeScript** with strict type checking. ES Module syntax (`import`/`export`) enforced via `"type": "module"` in `package.json`.

- **Primary Key Strategy:** All database entities must use **CUID** as the default primary key format (`@id @default(cuid())`).

- **Font:** Must use the **Geist** font family (Sans and Mono variants) loaded via `next/font/google`.

- **AI Structured Outputs (v2.0):** The LLM API must be invoked using strict JSON mode (e.g., OpenAI `response_format: { type: "json_object" }`) to ensure safe parsing by the backend. Free-form text responses are not accepted for threshold calculations or structured data extraction.

- **AI Module Architecture (v2.0):** All AI/LLM logic must be isolated in `src/lib/ai/` with a dedicated SDK client (`llm-client.ts`) and prompt templates (`prompts.ts`). AI cron endpoints must follow the same `CRON_SECRET` bearer token authentication pattern as existing cron routes.

### 3.5 Attributes / Non-Functional Requirements

#### 3.5.1 Security Attributes

- **Authentication Delegation:** All authentication is delegated to Clerk, a battle-tested auth platform. No passwords are stored in the application database. Session tokens are managed via Clerk's HttpOnly secure cookies.

- **Webhook Signature Verification:**
  - Clerk webhooks: Verified using **Svix** HMAC signatures with `WEBHOOK_SIGNUP_SECRET`.
  - Razorpay webhooks: Verified using **HMAC-SHA256** with `RAZORPAY_WEBHOOK_SECRET`.
  - Outbound developer webhooks: Signed using **HMAC-SHA256** with the per-webhook `secret`, attached as the `x-swiftstock-signature` header.

- **Multi-Tenant Data Isolation:** The `getAuthorizedOrgId()` function derives the tenant ID exclusively from the server-side Clerk session, never from client parameters. Every database query includes an `organizationId` filter. Cross-tenant product/adjustment operations are explicitly checked and rejected with "Unauthorized: Product does not belong to your organization."

- **Rate Limiting:** Upstash Redis-backed sliding window rate limiting (100 req/10s) prevents abuse and DoS attacks. Rate limiter fails open (allows requests) if Upstash is unreachable, preventing service disruption.

- **Input Validation:** Zod schemas enforce strict type, format, and length constraints on all inputs. `entityIdSchema` validates that IDs are non-empty strings. Numeric inputs are validated for integer type and minimum values.

- **SQL Injection Protection:** Prisma ORM parameterizes all queries by default. Raw SQL (used in the digest cron) uses Prisma's tagged template literals which automatically escape parameters.

- **Negative Stock Prevention:** Atomic Prisma `$transaction` blocks check `updatedProduct.quantity < 0` after applying adjustments and roll back the entire transaction if violated.

- **Environment Variable Security:** All secrets (database URL, Clerk keys, Razorpay keys, webhook secrets, Resend API key, Upstash credentials, **AI API keys**) are stored in `.env` files, never committed to version control.

- **Razorpay Payment Verification:** Payment signatures are verified server-side using HMAC-SHA256: `HMAC(payment_id|subscription_id, RAZORPAY_KEY_SECRET)` before any tier upgrade.

- **AI Output Validation (v2.0):** All LLM responses are parsed using strict JSON mode and validated before applying to the database. The `dynamicThreshold` output is validated as a positive integer before updating the Product record. Malformed AI responses are logged and discarded without modifying existing thresholds.

#### 3.5.2 Maintainability Attributes

- **Modular Architecture:** The codebase follows a clear separation of concerns:
  - `src/app/` — Routes (pages and API routes) following Next.js App Router conventions.
  - `src/app/lib/actions/` — Server Actions organized by domain (inventory, settings, audit, webhooks, barcodes, import, **suppliers, procurement**).
  - `src/app/lib/store/` — Zustand state stores.
  - `src/app/lib/permissions.ts` — Free tier permission gate logic.
  - `src/components/` — Reusable UI components organized by feature area (dashboard, settings, landing, UI primitives, **procurement, suppliers**).
  - `src/lib/` — Shared utilities (Prisma client, auth helpers, rate limiter, validations, UploadThing).
  - `src/lib/ai/` — **v2.0:** Isolated AI module containing LLM client initialization (`llm-client.ts`) and prompt templates (`prompts.ts`).
  - `src/types/` — TypeScript type definitions.
  - `prisma/schema.prisma` — Database schema as single source of truth.

- **Type Safety:** End-to-end type safety enforced by TypeScript, Prisma's auto-generated client types, and Zod validation schemas.

- **Error Handling:** Server actions use try/catch blocks returning `{ success: false, error: "..." }` objects for graceful client-side error display. Prisma error codes (e.g., `P2002` for unique constraint violations) are caught and translated to user-friendly messages. Rate limit failures throw explicit `Error("Too many requests...")` messages.

- **Caching Strategy:** `unstable_cache` with tag-based invalidation provides a declarative caching layer. `revalidateTag` and `revalidatePath` are called after every mutation to ensure cache consistency.

#### 3.5.3 Reliability and Availability

- The system shall target **99.5% uptime** in a production deployment on Vercel's serverless infrastructure.

- **Database Connection Resilience:** The `@prisma/adapter-pg` driver adapter provides connection pooling. The Prisma client is cached globally in development (`globalForPrisma`) to prevent connection exhaustion during hot module replacement.

- **Rate Limiter Resilience:** If Upstash Redis is unreachable, the rate limiter **fails open** (allows the request through) with a console warning, preventing the rate limiting infrastructure from becoming a single point of failure.

- **Webhook Resilience:** Outbound webhook dispatches use fire-and-forget `fetch()` with `.catch()` error logging, ensuring webhook failures do not block or crash the main application flow.

- **Transactional Integrity:** All multi-step mutations use Prisma's `$transaction` to ensure atomicity. If any step fails (e.g., negative stock check), the entire transaction is rolled back.

- **AI Resilience (v2.0):** If the LLM API (OpenAI/Groq) is unreachable or returns an error during the AI forecast cron job, the system logs the failure and preserves existing `dynamicThreshold` values unchanged. AI failures are never propagated to end-user facing operations. The AI cron job processes each product independently, so a failure on one product does not prevent forecasting for others.

#### 3.5.4 Scalability Attributes

- **Serverless Deployment:** The Next.js App Router architecture is optimized for serverless deployment on Vercel, providing automatic horizontal scaling based on traffic.

- **Cursor-Based Pagination:** All list endpoints use cursor-based pagination instead of offset-based, ensuring consistent performance regardless of dataset size.

- **Cached Reads:** Read-heavy operations (dashboard data, inventory lists, categories) are cached via `unstable_cache` with tag-based invalidation, reducing database load.

- **Multi-Tenant Architecture:** The organizational data isolation pattern supports an unlimited number of tenants without schema changes.

### 3.6 Other Requirements

- **Localization / Timezones:** All dates are stored as UTC timestamps in PostgreSQL. The React client is responsible for converting UTC to the user's local timezone for display using `date-fns`.

- **Currency:** Organization currency is configurable (default: "INR", 3-character ISO 4217 code). Monetary values (cost price, selling price) are stored as `Decimal` in PostgreSQL for precision.

- **Environment Configuration:** All environment-specific settings are externalized to `.env` files: `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `WEBHOOK_SIGNUP_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_PLAN_ID`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `UPLOADTHING_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CRON_SECRET`, **v2.0:** `OPENAI_API_KEY` (or `GROQ_API_KEY`).

- **Module System:** Both frontend and backend use ES Modules (`"type": "module"` in package.json) with `import`/`export` syntax throughout.

- **Development Tooling:**
  - `next dev` with Fast Refresh for instant UI updates during development.
  - `prisma generate` runs automatically via `postinstall` script.
  - TanStack Query DevTools available in development for query state inspection.

---

## 4. Appendices

### Appendix A: Server Action & API Endpoint Specifications

#### Server Actions (invoked directly from components)

| Module | Function Name | Auth? | Role Restriction | Description |
|---|---|---|---|---|
| Inventory | `getDashboardData` | Yes | Any | Aggregated KPI metrics for the dashboard |
| Inventory | `getInventoryProducts` | Yes | Any | Paginated, filterable product list |
| Inventory | `adjustStock` | Yes | Admin=Direct, Member=Approval | Single product stock adjustment |
| Inventory | `bulkAdjustStock` | Yes | Admin=Direct, Member=Approval | Multi-product atomic stock adjustment |
| Inventory | `addProductAction` | Yes | Admin only (in orgs) | Create a new product with initial stock |
| Inventory | `updateProductAction` | Yes | Admin only | Update product details |
| Inventory | `deleteProductAction` | Yes | Admin only | Delete a product with cascading cleanup |
| Inventory | `bulkDeleteProductsAction` | Yes | Admin only | Bulk delete multiple products |
| Inventory | `getStockTransactions` | Yes | Any | Paginated transaction history |
| Inventory | `getRecentActivity` | Yes | Any | Latest 5 transactions for dashboard feed |
| Inventory | `lowStockProducts` | Yes | Any | Products at or below low-stock threshold |
| Inventory | `getLowStockAlerts` | Yes | Any | Unresolved low-stock alerts |
| Inventory | `getAnalyticsData` | Yes | Any | 30-day stock movement chart data |
| Inventory | `getActiveWebhooksCount` | Yes | Any | Count of active webhooks |
| Approvals | `getPendingAdjustments` | Yes | Any | List pending stock adjustment requests |
| Approvals | `approveAdjustment` | Yes | Admin only | Approve and apply a pending adjustment |
| Approvals | `rejectAdjustment` | Yes | Admin only | Reject a pending adjustment |
| Settings | `getCategories` | Yes | Any | List organization categories |
| Settings | `createCategory` | Yes | Any | Create a new category |
| Settings | `updateCategory` | Yes | Any | Update category name/description |
| Settings | `deleteCategory` | Yes | Any | Delete empty category |
| Settings | `syncOrganizationMembers` | Yes | Any | Sync members from Clerk API |
| Settings | `getOrganizationMembers` | Yes | Any | List organization members |
| Settings | `updateOrganizationProfile` | Yes | Any | Update org address/city/contact/logo/currency |
| Settings | `getOrganization` | Yes | Any | Get organization details with product count |
| Webhooks | `getWebhooks` | Yes | Admin only | List webhook configurations |
| Webhooks | `createWebhook` | Yes | Admin only | Register a new webhook endpoint |
| Webhooks | `toggleWebhook` | Yes | Admin only | Enable/disable a webhook |
| Webhooks | `deleteWebhook` | Yes | Admin only | Delete a webhook |
| Barcodes | `getBarcodes` | Yes | Any | List barcodes for a product |
| Barcodes | `addBarcode` | Yes | Admin only | Add a barcode to a product |
| Barcodes | `deleteBarcode` | Yes | Admin only | Delete a barcode |
| Import | `importInventoryCSV` | Yes | Any | Bulk import products from CSV |
| Import | `importTransactionsCSV` | Yes | Any | Import transaction history from CSV |
| **Suppliers (v2.0)** | `getSuppliers` | Yes | Any | List organization suppliers |
| **Suppliers (v2.0)** | `addSupplier` | Yes | Admin only | Create a new supplier profile |
| **Suppliers (v2.0)** | `updateSupplier` | Yes | Admin only | Update supplier contact details |
| **Suppliers (v2.0)** | `deleteSupplier` | Yes | Admin only | Delete a supplier profile |
| **Suppliers (v2.0)** | `linkSupplierToProduct` | Yes | Admin only | Associate a supplier with a product |
| **Procurement (v2.0)** | `getPurchaseOrders` | Yes | Any | Paginated, filterable PO list |
| **Procurement (v2.0)** | `createPurchaseOrder` | Yes | Admin only | Manually create a purchase order |
| **Procurement (v2.0)** | `approvePurchaseOrder` | Yes | Admin only | Approve & dispatch PO email via Resend |
| **Procurement (v2.0)** | `updatePurchaseOrderStatus` | Yes | Admin only | Mark PO as FULFILLED or CANCELLED |
| **AI Engine (v2.0)** | `triggerManualForecast` | Yes | Admin only | Force immediate LLM evaluation for a specific product |

#### API Routes (REST endpoints)

| HTTP Method | Endpoint Path | Auth? | Description |
|---|---|---|---|
| POST | `/api/webhook/sign-up` | Svix HMAC | Clerk user/org/membership webhook receiver |
| POST | `/api/webhook/razorpay` | HMAC-SHA256 | Razorpay subscription lifecycle webhook |
| POST | `/api/subscriptions/create` | Yes (Clerk) | Create Razorpay subscription for PRO upgrade |
| POST | `/api/subscriptions/verify` | Yes (Clerk) | Verify Razorpay payment signature |
| POST | `/api/subscriptions/cancel` | Yes (Clerk) | Cancel active PRO subscription |
| GET | `/api/cron/reset-usage` | Bearer Token | Reset daily FREE tier usage counters |
| GET | `/api/cron/digest` | Bearer Token | Send daily low-stock email digest |
| **GET** | **`/api/cron/ai-forecast`** | **Bearer Token** | **Daily AI demand forecasting cron (v2.0)** |
| POST | `/api/uploadthing` | Yes (Clerk) | UploadThing file upload handler |

---

### Appendix B: Database Entity Representation (Prisma Schema)

#### Entity Relationship Summary

```mermaid
erDiagram
    User ||--o{ OrganizationMember : "has memberships"
    User ||--o{ StockTransaction : "performs"
    User ||--o{ AuditLog : "creates"
    User ||--o{ InventoryAdjustment : "requests"
    User ||--o{ InventoryAdjustment : "approves"
    User ||--o{ EmailNotification : "receives"

    Organization ||--o{ OrganizationMember : "has members"
    Organization ||--o{ Category : "has categories"
    Organization ||--o{ Product : "has products"
    Organization ||--o{ AuditLog : "has logs"
    Organization ||--o{ WebhookConfig : "has webhooks"
    Organization ||--o{ EmailNotification : "generates"

    Category ||--o{ Product : "contains"

    Product ||--o{ StockTransaction : "tracks"
    Product ||--o{ LowStockAlert : "triggers"
    Product ||--o{ InventoryAdjustment : "has adjustments"
    Product ||--o{ Barcode : "has barcodes"
    Product ||--o{ PurchaseOrder : "has POs"
    Product ||--o{ AIPredictionLog : "has predictions"
    Product }o--o| Supplier : "supplied by"

    Supplier ||--o{ PurchaseOrder : "fulfills"
    Organization ||--o{ Supplier : "has suppliers"
    Organization ||--o{ PurchaseOrder : "has POs"
```

#### Entity Definitions

| Entity | Primary Key | Key Fields | Relations |
|---|---|---|---|
| **User** | `id` (CUID, from Clerk) | `email` (unique), `name`, `avatarUrl` | → OrganizationMember, StockTransaction, AuditLog, InventoryAdjustment (2x), EmailNotification |
| **Organization** | `id` (CUID, from Clerk or userId) | `name`, `slug` (unique), `currency`, `subscriptionTier` (FREE/PRO), `dailyTxCount`, `dailyUpdateCount`, `razorpaySubId` (unique) | → OrganizationMember, Category, Product, AuditLog, WebhookConfig, EmailNotification |
| **OrganizationMember** | `id` (CUID, from Clerk) | `userId`, `organizationId`, `role` | → User, Organization |
| **Category** | `id` (CUID) | `organizationId`, `name`, `description` | → Organization, Product[] |
| **Product** | `id` (CUID) | `organizationId`, `categoryId`, `name`, `sku` (unique per org), `quantity`, `costPrice` (Decimal), `sellingPrice` (Decimal), `lowStockThreshold`, `imageUrl`, **v2.0:** `supplierId` (optional FK), `dynamicThreshold` (default: 10) | → Organization, Category, StockTransaction[], LowStockAlert[], InventoryAdjustment[], Barcode[], **Supplier? (SetNull), PurchaseOrder[], AIPredictionLog[]** |
| **StockTransaction** | `id` (CUID) | `productId`, `userId`, `type` ("IN"/"OUT"), `quantity`, `notes` | → Product (onDelete: Cascade), User |
| **InventoryAdjustment** | `id` (CUID) | `productId`, `requestedById`, `approvedById`, `quantityChange`, `reason`, `status` ("PENDING"/"APPROVED"/"REJECTED"), `approvedAt` | → Product (Cascade), User (2x) |
| **AuditLog** | `id` (CUID) | `organizationId`, `userId`, `userName`, `action`, `entityType`, `entityId`, `changes` (JSON) | → Organization, User |
| **LowStockAlert** | `id` (CUID) | `productId`, `triggeredAt`, `resolvedAt`, `notified` | → Product (Cascade) |
| **Barcode** | `id` (CUID) | `productId`, `type` ("EAN"/"UPC"/"QR"), `code` (unique per product), `isPrimary` | → Product (Cascade) |
| **WebhookConfig** | `id` (CUID) | `organizationId`, `url`, `secret`, `events` (string[]), `isActive` | → Organization (Cascade) |
| **EmailNotification** | `id` (CUID) | `userId`, `organizationId`, `eventType`, `subject`, `body`, `status` | → User, Organization |
| **Supplier (v2.0)** | `id` (CUID) | `organizationId`, `name`, `email`, `phone` (optional) | → Organization (Cascade), Product[], PurchaseOrder[] |
| **PurchaseOrder (v2.0)** | `id` (CUID) | `organizationId`, `supplierId`, `productId`, `quantity`, `status` ("DRAFT"/"SENT"/"FULFILLED"/"CANCELLED"), `generatedBy` ("AI"/"MANUAL"), `emailBodyDraft` (Text) | → Organization (Cascade), Supplier (Cascade), Product (Cascade) |
| **AIPredictionLog (v2.0)** | `id` (CUID) | `productId`, `previousLimit`, `newLimit`, `reasoning` (Text) | → Product (Cascade) |

#### Key Indexes & Constraints

| Table | Index / Constraint | Type |
|---|---|---|
| Product | `@@unique([organizationId, sku])` | Composite Unique |
| Product | `@@index([organizationId])` | Foreign Key Index |
| Product | `@@index([categoryId])` | Foreign Key Index |
| Barcode | `@@unique([productId, code])` | Composite Unique |
| Barcode | `@@index([productId])` | Foreign Key Index |
| OrganizationMember | `@@index([userId])` | Foreign Key Index |
| OrganizationMember | `@@index([organizationId])` | Foreign Key Index |
| Category | `@@index([organizationId])` | Foreign Key Index |
| StockTransaction | `@@index([productId])` | Foreign Key Index |
| StockTransaction | `@@index([userId])` | Foreign Key Index |
| InventoryAdjustment | `@@index([productId])` | Foreign Key Index |
| AuditLog | `@@index([organizationId])` | Foreign Key Index |
| LowStockAlert | `@@index([productId])` | Foreign Key Index |
| Organization | `slug` | Unique |
| Organization | `razorpaySubId` | Unique |
| User | `email` | Unique |
| **Supplier (v2.0)** | `@@index([organizationId])` | Foreign Key Index |
| **PurchaseOrder (v2.0)** | `@@index([organizationId])` | Foreign Key Index |
| **PurchaseOrder (v2.0)** | `@@index([supplierId])` | Foreign Key Index |
| **PurchaseOrder (v2.0)** | `@@index([productId])` | Foreign Key Index |
| **AIPredictionLog (v2.0)** | `@@index([productId])` | Foreign Key Index |

#### v2.0 Prisma Schema Additions

The following models shall be appended to the existing `prisma/schema.prisma`:

```prisma
model Supplier {
  id             String          @id @default(cuid())
  organizationId String
  name           String
  email          String
  phone          String?
  products       Product[]
  PurchaseOrders PurchaseOrder[]
  organization   Organization    @relation(fields: [organizationId], references: [id], onDelete: Cascade)

  @@index([organizationId])
}

model PurchaseOrder {
  id             String   @id @default(cuid())
  organizationId String
  supplierId     String
  productId      String
  quantity       Int
  status         String   // "DRAFT", "SENT", "FULFILLED", "CANCELLED"
  generatedBy    String   // "AI", "MANUAL"
  emailBodyDraft String?  @db.Text
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  organization   Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  supplier       Supplier     @relation(fields: [supplierId], references: [id], onDelete: Cascade)
  product        Product      @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([organizationId])
  @@index([supplierId])
  @@index([productId])
}

model AIPredictionLog {
  id             String   @id @default(cuid())
  productId      String
  previousLimit  Int
  newLimit       Int
  reasoning      String   @db.Text
  createdAt      DateTime @default(now())

  product        Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  @@index([productId])
}
```

The existing **Product** model shall be updated with the following new fields:

```prisma
// Add to existing Product model:
supplierId         String?
dynamicThreshold   Int       @default(10)
supplier           Supplier? @relation(fields: [supplierId], references: [id], onDelete: SetNull)
PurchaseOrders     PurchaseOrder[]
AIPredictionLogs   AIPredictionLog[]
```

The existing **Organization** model shall add the following relations:

```prisma
// Add to existing Organization model:
suppliers      Supplier[]
PurchaseOrders PurchaseOrder[]
```

---

### Appendix C: System Use Case Workflows

#### UC-1: Admin Adds a Product and Adjusts Stock

```mermaid
sequenceDiagram
    participant Admin as Admin User
    participant UI as React Client
    participant SA as Server Action
    participant DB as PostgreSQL
    participant Ext as External Services

    Admin->>UI: Opens "Add Product" Modal
    Admin->>UI: Fills form (name, SKU, category, qty, prices)
    UI->>SA: addProductAction(data)
    SA->>SA: Zod validate (addProductSchema)
    SA->>SA: Rate limit check (Upstash)
    SA->>SA: getAuthorizedOrgId()
    SA->>SA: canPerformAction("ADD_PRODUCT")
    SA->>DB: $transaction: Create Product + StockTx + AuditLog
    alt qty <= threshold
        SA->>DB: Create LowStockAlert + EmailNotification
    end
    SA->>SA: revalidateTag("inventory-{orgId}")
    SA-->>UI: { success: true, product: {...} }
    UI-->>Admin: Toast: "Product created!"

    Admin->>UI: Clicks "Stock Out" on product row
    UI->>SA: adjustStock(productId, qty, "OUT")
    SA->>DB: $transaction: Update qty, Create StockTx
    alt qty < 0
        SA-->>UI: Error: "Insufficient stock"
    end
    SA-->>UI: Updated product
```

#### UC-2: Member Requests Stock Adjustment (Approval Flow)

```mermaid
sequenceDiagram
    participant Member as Member User
    participant UI as React Client
    participant SA as Server Action
    participant DB as PostgreSQL
    participant Admin as Admin User

    Member->>UI: Clicks "Stock Out" on product
    UI->>SA: adjustStock(productId, qty, "OUT")
    SA->>SA: Check orgRole !== "org:admin"
    SA->>DB: Create InventoryAdjustment (status: PENDING)
    SA-->>UI: { status: "PENDING", message: "Submitted for approval" }
    UI-->>Member: Toast: "Awaiting admin approval"

    Admin->>UI: Views /dashboard/approvals
    UI->>SA: getPendingAdjustments()
    SA-->>UI: List of pending adjustments

    Admin->>UI: Clicks "Approve"
    UI->>SA: approveAdjustment(adjustmentId)
    SA->>DB: $transaction: Update status, Adjust qty, Log StockTx
    SA-->>UI: { success: true }
    UI-->>Admin: Toast: "Adjustment approved"
```

#### UC-3: PRO Subscription Upgrade Flow

```mermaid
sequenceDiagram
    participant User as Admin User
    participant UI as React Client
    participant API as API Routes
    participant RP as Razorpay
    participant DB as PostgreSQL

    User->>UI: Clicks "Upgrade to PRO"
    UI->>API: POST /api/subscriptions/create
    API->>RP: Create Subscription (plan_id, notes: {orgId})
    RP-->>API: { subscriptionId, ... }
    API-->>UI: { subscriptionId, key }
    UI->>RP: Open Razorpay Checkout Modal
    User->>RP: Completes payment
    RP-->>UI: { payment_id, subscription_id, signature }
    UI->>API: POST /api/subscriptions/verify
    API->>API: HMAC verify signature
    API->>DB: Update org: tier=PRO, isSubscribed=true
    API-->>UI: { success: true, tier: "PRO" }
    UI-->>User: Toast: "Welcome to PRO!"

    Note over RP,API: Asynchronous webhook backup
    RP->>API: POST /api/webhook/razorpay (subscription.activated)
    API->>API: HMAC verify webhook signature
    API->>DB: Confirm org PRO status
```

#### UC-4: Low-Stock Alert and Webhook Dispatch

```mermaid
sequenceDiagram
    participant User as User
    participant SA as Server Action
    participant DB as PostgreSQL
    participant Email as Resend API
    participant WH as External Webhooks

    User->>SA: adjustStock(productId, qty, "OUT")
    SA->>DB: $transaction: Decrement product qty
    alt qty <= lowStockThreshold
        SA->>DB: Create LowStockAlert (notified: true)
        SA->>DB: Create EmailNotification (PENDING_DELIVERY)
    end
    SA->>SA: dispatchAlertsIfLowStock()
    alt PRO tier + active alerts
        SA->>Email: Send low-stock alert email
    end
    SA->>SA: dispatchWebhooks(orgId, "stock.low")
    loop Each active webhook
        SA->>SA: HMAC sign payload (if secret exists)
        SA->>WH: POST {event, product, timestamp}
    end
```

---

### Appendix D: Project Directory Structure

```
swiftstock/
├── .env                          # Environment variables (secrets, DB URL, API keys)
├── .gitignore                    # Git ignore rules
├── package.json                  # Dependencies & scripts
├── next.config.ts                # Next.js configuration
├── tsconfig.json                 # TypeScript configuration
├── postcss.config.mjs            # PostCSS configuration (Tailwind CSS)
├── components.json               # shadcn/ui component configuration
├── eslint.config.mjs             # ESLint configuration
├── prisma.config.ts              # Prisma configuration (dotenv loading)
│
├── prisma/
│   └── schema.prisma             # Database schema (15 models incl. Supplier, PurchaseOrder, AIPredictionLog)
│
├── public/
│   └── favicon.ico               # Application favicon
│
└── src/
    ├── middleware.ts              # Clerk auth middleware (protects /dashboard/*)
    │
    ├── types/
    │   └── inventory.ts           # Product TypeScript interface
    │
    ├── lib/
    │   ├── prisma.ts              # Prisma client singleton (PrismaPg adapter)
    │   ├── auth-helpers.ts        # getAuthorizedOrgId(), getAuthorizedAuth()
    │   ├── ratelimit.ts           # Upstash rate limiter (100 req/10s sliding window)
    │   ├── uploadthing.ts         # UploadButton & UploadDropzone components
    │   ├── validations.ts         # Zod schemas (15+ validation schemas)
    │   ├── utils.ts               # cn() utility (clsx + tailwind-merge)
    │   ├── utils/                 # Additional utility modules
    │   │
    │   └── ai/                    # ★ v2.0: AI/LLM Module
    │       ├── llm-client.ts      # Initialization of OpenAI/Groq SDK client
    │       └── prompts.ts         # System instructions & prompt templates for JSON generation
    │
    ├── components/
    │   ├── header-auth.tsx        # Global auth header (Clerk UserButton + nav)
    │   ├── side-menu.tsx          # Dashboard sidebar navigation
    │   ├── theme-provider.tsx     # next-themes ThemeProvider wrapper
    │   ├── theme-toggle.tsx       # Dark/light/system theme switcher
    │   │
    │   ├── ui/                    # shadcn/ui primitive components
    │   │   ├── button.tsx
    │   │   ├── card.tsx
    │   │   ├── input.tsx
    │   │   └── ExportPdfButton.tsx
    │   │
    │   ├── landing/               # Landing page components
    │   │   └── OnboardingTutorial.tsx
    │   │
    │   ├── providers/
    │   │   └── QueryProvider.tsx   # TanStack Query provider
    │   │
    │   └── dashboard/             # Dashboard feature components
    │       ├── AddProductButton.tsx
    │       ├── AddProductModal.tsx
    │       ├── AdjustStockModal.tsx
    │       ├── AnalyticsChart.tsx
    │       ├── BulkTransactionModal.tsx
    │       ├── DashboardWidgets.tsx
    │       ├── DeleteProductModal.tsx
    │       ├── EditProductModal.tsx
    │       ├── InventoryTable.tsx
    │       ├── ManageBarcodesModal.tsx
    │       ├── NotificationBell.tsx
    │       ├── RecentActivityFeed.tsx
    │       ├── TransactionsClient.tsx
    │       │
    │       ├── approvals/
    │       │   └── ApprovalsClient.tsx
    │       │
    │       ├── audit/              # Audit log components
    │       │
    │       └── settings/
    │           ├── CategoriesClient.tsx
    │           ├── OrganizationDetailsForm.tsx
    │           ├── SettingsSidebar.tsx
    │           ├── billing/        # Subscription billing components
    │           └── webhooks/       # Webhook management components
    │
    └── app/
        ├── layout.tsx             # Root layout (Clerk, Theme, Query, Toaster)
        ├── page.tsx               # Landing page (marketing / hero)
        ├── globals.css            # Global styles (Tailwind CSS v4)
        ├── favicon.ico
        │
        ├── lib/
        │   ├── resend.ts          # Resend email client instance
        │   ├── permissions.ts     # canPerformAction() — FREE tier quota gates
        │   │
        │   ├── actions/           # Server Actions ("use server")
        │   │   ├── inventory.ts   # 20+ inventory server actions (1288 lines)
        │   │   ├── settings.ts    # Category, org profile, member management
        │   │   ├── audit.ts       # Audit log queries
        │   │   ├── webhooks.ts    # Webhook CRUD
        │   │   ├── barcodes.ts    # Barcode CRUD
        │   │   └── import.ts      # CSV import (inventory + transactions)
        │   │
        │   └── store/
        │       └── useInventoryStore.ts  # Zustand UI state (modals, selections)
        │
        ├── (auth)/                # Auth route group
        │   ├── sign-in/           # Clerk sign-in page
        │   └── sign-up/           # Clerk sign-up page
        │
        ├── api/                   # API Routes
        │   ├── webhook/
        │   │   ├── sign-up/route.ts      # Clerk webhook (user/org/membership sync)
        │   │   └── razorpay/route.ts     # Razorpay payment webhook
        │   │
        │   ├── subscriptions/
        │   │   ├── create/route.ts       # Create Razorpay subscription
        │   │   ├── verify/route.ts       # Verify payment signature
        │   │   └── cancel/route.ts       # Cancel subscription
        │   │
        │   ├── cron/
        │   │   ├── reset-usage/route.ts  # Daily FREE tier usage reset
        │   │   └── digest/route.ts       # Daily low-stock email digest
        │   │
        │   └── uploadthing/
        │       ├── core.ts               # UploadThing file router (product/logo)
        │       └── route.ts              # UploadThing route handler
        │
        └── dashboard/            # Protected dashboard routes
            ├── page.tsx           # Dashboard overview (Server Component)
            ├── loading.tsx        # Dashboard loading state
            ├── error.tsx          # Dashboard error boundary
            │
            ├── inventory/         # Inventory management page
            ├── transactions/      # Transaction history page
            ├── approvals/         # Approval queue page
            ├── audit/             # Audit trail page
            ├── suppliers/         # ★ v2.0: Supplier CRUD page
            ├── procurement/       # ★ v2.0: Purchase Orders page (AI drafts + manual)
            │
            └── settings/
                ├── layout.tsx     # Settings layout (with sidebar)
                ├── categories/    # Category management page
                ├── organization/  # Org profile & members page
                ├── webhooks/      # Webhook management page
                └── billing/       # Subscription billing page
```

---

## 5. Index

| Term | Section(s) |
|---|---|
| Adjustment (Inventory) | 3.1.3, 3.1.4, Appendix A, B |
| **AI Agent (v2.0)** | **1.3, 2.3, 3.1.15** |
| **AI Prediction Log (v2.0)** | **1.3, 3.1.15, Appendix B** |
| Analytics | 3.1.12, 3.2.1 |
| Approval Workflow | 2.2, 3.1.3, 3.1.4, Appendix C (UC-2) |
| Audit Log | 2.2, 3.1.7, Appendix A, B |
| Authentication (Clerk) | 2.1, 3.1.1, 3.4, 3.5.1 |
| **Autonomous Procurement (v2.0)** | **2.2, 3.1.16, Appendix A, C (UC-5)** |
| Barcode | 2.2, 3.1.6, Appendix A, B |
| Bulk Operations | 3.1.2 (FR-2.6), 3.1.3 (FR-3.2) |
| Cache Strategy | 3.3, 3.5.2 |
| Category | 3.1.5, Appendix A, B |
| Clerk | 1.3, 2.1, 3.1.1, 3.4 |
| CRON Jobs | 3.1.11, 3.1.15 (AI Forecast), Appendix A |
| CSV Import/Export | 2.2, 3.1.10, Appendix A |
| Cursor-Based Pagination | 1.3, 3.1.2, 3.1.3, 3.3 |
| Dashboard | 2.2, 3.1.2, 3.2.1 |
| **Demand Forecasting (v2.0)** | **2.2, 3.1.15, Appendix C (UC-5)** |
| **Dynamic Threshold (v2.0)** | **1.3, 3.1.15, 3.1.16, Appendix B** |
| Email Notifications | 2.1, 2.2, 3.1.11, Appendix C (UC-4) |
| Free Tier Limits | 2.4, 3.1.9, Appendix B |
| **LLM (v2.0)** | **1.3, 2.1, 3.1.15, 3.1.16, 3.3, 3.4, 3.5.1** |
| Low-Stock Alerts | 2.2, 3.1.3, 3.1.11, Appendix C (UC-4) |
| Multi-Tenancy | 2.1, 2.3, 2.4, 3.5.1 |
| Negative Stock Guard | 3.1.3, 3.5.1 |
| Organization | 2.1, 3.1.1, 3.1.13, Appendix B |
| Prisma | 1.3, 2.1, 3.4, Appendix B |
| Product | 2.2, 3.1.2, Appendix A, B |
| **Purchase Order (v2.0)** | **1.3, 2.2, 3.1.16, Appendix A, B, C (UC-5)** |
| Rate Limiting | 1.3, 2.4, 3.3, 3.5.1, 3.5.3 |
| Razorpay | 2.1, 3.1.9, Appendix A, C (UC-3) |
| RBAC | 2.3, 3.1.1 (FR-1.7) |
| Resend | 2.1, 3.1.11, 3.1.16 (PO Email), Appendix C (UC-4, UC-5) |
| Server Actions | 2.1, 3.2.2, 3.4, Appendix A |
| Stock Transaction | 2.2, 3.1.3, Appendix A, B |
| Subscription Billing | 2.2, 3.1.9, Appendix A, C (UC-3) |
| **Supplier (v2.0)** | **1.3, 2.2, 3.1.17, Appendix A, B, C (UC-5)** |
| TanStack Query | 1.3, 2.1, 3.4 |
| UploadThing | 2.1, 3.1.14, Appendix A |
| Webhook (Developer) | 2.2, 3.1.8, Appendix A, C (UC-4) |
| Webhook (Inbound - Clerk) | 3.1.1, Appendix A |
| Webhook (Inbound - Razorpay) | 3.1.9, Appendix A |
| Zod Validation | 1.3, 3.4, 3.5.1 |
| Zustand | 1.3, 2.1, 3.4 |

---

*End of Document — Version 2.0 (AI-Enhanced)*
