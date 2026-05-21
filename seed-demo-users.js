/**
 * seed-demo-users.js
 * Seeds demo users (admin, author, reviewer, employee) plus realistic
 * sample content (categories, tags, articles, comments, ratings) so
 * every frontend page renders with data — not empty states.
 *
 * Idempotent: safe to run multiple times.
 */

require('dotenv').config();
const mysql  = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const DB = {
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '3306'),
  database: process.env.DB_NAME     || 'ekbms',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
};

const DEMO_USERS = [
  { name: process.env.DEMO_ADMIN_NAME    || 'Demo Admin',    email: process.env.DEMO_ADMIN_EMAIL    || 'demo_admin@example.com',    password: process.env.DEMO_ADMIN_PASSWORD    || 'DemoAdmin@123',    role: 'admin'    },
  { name: process.env.DEMO_AUTHOR_NAME   || 'Demo Author',   email: process.env.DEMO_AUTHOR_EMAIL   || 'demo_author@example.com',   password: process.env.DEMO_AUTHOR_PASSWORD   || 'DemoAuthor@123',   role: 'author'   },
  { name: process.env.DEMO_REVIEWER_NAME || 'Demo Reviewer', email: process.env.DEMO_REVIEWER_EMAIL || 'demo_reviewer@example.com', password: process.env.DEMO_REVIEWER_PASSWORD || 'DemoReviewer@123', role: 'reviewer' },
  { name: process.env.DEMO_USER_NAME     || 'Demo User',     email: process.env.DEMO_USER_EMAIL     || 'demo_user@example.com',     password: process.env.DEMO_USER_PASSWORD     || 'DemoUser@123',     role: 'employee' },
];

// ── Sample content ──────────────────────────────────────────────────────────

const CATEGORIES = [
  { name: 'Engineering',   description: 'Technical guides, architecture, and development standards', parent: null },
  { name: 'Product',       description: 'Product roadmaps, feature specs, and release notes',        parent: null },
  { name: 'Operations',    description: 'Infrastructure, DevOps, and platform documentation',        parent: null },
  { name: 'HR & Policy',   description: 'Company policies, onboarding guides, and HR resources',    parent: null },
  { name: 'Security',      description: 'Security policies, incident response, and best practices', parent: null },
  { name: 'Backend',       description: 'Server-side APIs, databases, and microservices',           parent: 'Engineering' },
  { name: 'Frontend',      description: 'UI components, design system, and browser performance',    parent: 'Engineering' },
];

const TAGS = [
  'tutorial', 'guide', 'api', 'best-practices', 'security',
  'onboarding', 'architecture', 'devops', 'policy', 'performance',
];

const ARTICLES = [
  {
    title: 'Getting Started with Our REST API',
    description: 'A comprehensive guide to authenticating and making your first API requests.',
    content: `# Getting Started with Our REST API

Welcome to the Enterprise Knowledge Base API. This guide will walk you through authentication, making your first requests, and understanding our response formats.

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

\`\`\`
Authorization: Bearer <your_access_token>
\`\`\`

### Obtaining a Token

POST to \`/api/v1/auth/login\` with your credentials:

\`\`\`json
{
  "email": "user@company.com",
  "password": "your_password"
}
\`\`\`

The response includes both an \`access_token\` (short-lived, 30 min) and a \`refresh_token\` (7 days).

## Making Your First Request

Once authenticated, try fetching the article list:

\`\`\`bash
curl -H "Authorization: Bearer $TOKEN" https://api.example.com/api/v1/articles/
\`\`\`

## Response Format

All list endpoints return paginated responses:

\`\`\`json
{
  "data": [...],
  "meta": {
    "page": 1,
    "per_page": 15,
    "total": 100,
    "total_pages": 7
  }
}
\`\`\`

## Rate Limiting

The API is rate-limited to 1000 requests per hour per authenticated user. Monitor the \`X-RateLimit-Remaining\` header in responses.

## Error Handling

HTTP status codes follow REST conventions:
- 200 OK — Success
- 201 Created — Resource created
- 400 Bad Request — Invalid input
- 401 Unauthorized — Missing or invalid token
- 403 Forbidden — Insufficient permissions
- 404 Not Found — Resource does not exist
- 409 Conflict — Duplicate resource
- 422 Unprocessable Entity — Validation error
- 500 Internal Server Error — Server-side error

Always check the \`detail\` field in error responses for a human-readable message.`,
    category: 'Backend',
    tags: ['api', 'guide', 'tutorial'],
    status: 'approved',
  },
  {
    title: 'Frontend Component Architecture Guidelines',
    description: 'Standards for building reusable, accessible React components in our design system.',
    content: `# Frontend Component Architecture Guidelines

This document establishes the standards and conventions for building React components in our codebase.

## Component Types

### Page Components
Located in \`src/pages/\`. These are route-level components that own data fetching and compose smaller components. They should:
- Use React hooks for state and side effects
- Call API functions imported from \`src/api/\`
- Render loading/error/empty states

### UI Components
Located in \`src/components/\`. Reusable, stateless presentational components. They should:
- Accept props for all customisation
- Never fetch data directly
- Be exported from an index file

## Naming Conventions

- Components: \`PascalCase\` (e.g. \`ArticleCard\`, \`UserAvatar\`)
- Files: match component name (e.g. \`ArticleCard.jsx\`)
- Hooks: \`useCamelCase\` (e.g. \`useArticleFilters\`)

## Styling

We use Tailwind CSS utility classes combined with CSS variables defined in \`index.css\`. For component-level overrides, use inline \`style\` props with CSS variables for theme consistency:

\`\`\`jsx
<div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}>
\`\`\`

## State Management

- Local UI state: \`useState\`
- Shared auth state: \`AuthContext\`
- Server state: direct API calls inside \`useEffect\` with loading flags

## Performance

- Wrap expensive child renders in \`React.memo\`
- Use \`useCallback\` for event handlers passed to lists
- Lazy-load page components via \`React.lazy\` + \`Suspense\``,
    category: 'Frontend',
    tags: ['guide', 'best-practices', 'architecture'],
    status: 'approved',
  },
  {
    title: 'Security Incident Response Playbook',
    description: 'Step-by-step procedures for detecting, containing, and recovering from security incidents.',
    content: `# Security Incident Response Playbook

This playbook defines the procedures for responding to security incidents at all severity levels.

## Severity Classification

| Level | Description | Response Time |
|-------|-------------|---------------|
| P0 — Critical | Active breach, data exfiltration | Immediate |
| P1 — High | Suspected compromise, unusual access | < 1 hour |
| P2 — Medium | Policy violation, vulnerability discovered | < 4 hours |
| P3 — Low | Security advisory, minor misconfiguration | < 48 hours |

## Initial Response Steps

1. **Detect** — Identify the incident via alerts, user reports, or automated detection
2. **Triage** — Assess severity and scope using the table above
3. **Notify** — Page the on-call security engineer immediately for P0/P1
4. **Contain** — Isolate affected systems; revoke compromised credentials
5. **Investigate** — Collect logs, identify root cause, determine blast radius
6. **Remediate** — Patch vulnerability, restore clean state from backups
7. **Document** — Write incident report within 24 hours of resolution
8. **Review** — Post-mortem within 5 business days for P0/P1

## Communication Protocol

For P0/P1 incidents:
- Notify VP Engineering within 15 minutes
- Notify Legal/Compliance if customer data is at risk
- Send internal status updates every 30 minutes
- Prepare customer communication within 4 hours if breach is confirmed

## Do NOT

- Attempt to "clean up" logs or evidence before investigation
- Communicate breach details publicly without Legal approval
- Discuss incident details on Slack — use the secure incident channel`,
    category: 'Security',
    tags: ['security', 'policy', 'best-practices'],
    status: 'approved',
  },
  {
    title: 'Employee Onboarding Guide',
    description: 'Everything a new team member needs to get up and running in their first week.',
    content: `# Employee Onboarding Guide

Welcome to the team! This guide will help you get set up and productive in your first week.

## Day 1 Checklist

- [ ] Complete HR paperwork and benefits enrollment
- [ ] Set up your laptop using the IT setup guide (see IT & Tools section)
- [ ] Get access to Slack, Jira, GitHub, and the knowledge base
- [ ] Meet your manager and team for an intro call
- [ ] Review the company handbook

## Accessing Systems

### VPN
You must be on VPN to access internal tools. Download the VPN client from the IT portal. Use your SSO credentials to authenticate.

### Development Environment
1. Clone the main repository: \`git clone git@github.com:org/platform.git\`
2. Follow the README for local setup
3. Request staging environment access from your manager

### Knowledge Base
You're already here! Bookmark this and check it regularly for updated guides and policies.

## Communication Norms

- **Slack** — Day-to-day communication, quick questions
- **Email** — Formal external communication, HR matters
- **Jira** — Task tracking and project updates
- **Meetings** — Always send an agenda; default to async first

## Your First Week Goals

1. Shadow at least 2 different team members
2. Make your first pull request (even if tiny)
3. Attend the weekly all-hands
4. Complete security and compliance training

Questions? Reach out to your manager or post in #help-new-joiners on Slack.`,
    category: 'HR & Policy',
    tags: ['onboarding', 'guide', 'policy'],
    status: 'approved',
  },
  {
    title: 'Database Performance Tuning Guide',
    description: 'Techniques for optimising slow queries, indexing strategies, and connection pooling.',
    content: `# Database Performance Tuning Guide

This guide covers practical techniques for identifying and resolving database performance bottlenecks.

## Identifying Slow Queries

Enable the MySQL slow query log:

\`\`\`sql
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 1;  -- log queries > 1 second
SET GLOBAL slow_query_log_file = '/var/log/mysql/slow.log';
\`\`\`

Use \`EXPLAIN ANALYZE\` to understand query execution plans:

\`\`\`sql
EXPLAIN ANALYZE SELECT * FROM articles WHERE status = 'approved' ORDER BY view_count DESC LIMIT 10;
\`\`\`

## Indexing Strategy

### When to Add an Index
- Columns used in WHERE, JOIN ON, or ORDER BY clauses
- Foreign key columns (always index these)
- High-cardinality columns queried frequently

### When NOT to Add an Index
- Columns with low cardinality (e.g. boolean flags)
- Tables with very frequent writes (indexes slow down INSERT/UPDATE)
- Columns rarely used in queries

## Connection Pooling

Use SQLAlchemy's built-in pool with these recommended settings for production:

\`\`\`python
engine = create_engine(
    DATABASE_URL,
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,
    pool_recycle=3600,
)
\`\`\`

## Query Optimisation Patterns

1. **Select only what you need** — avoid \`SELECT *\`
2. **Use pagination** — never load unbounded result sets
3. **Batch inserts** — use \`executemany\` not one-by-one inserts
4. **Avoid N+1 queries** — use \`joinedload\` or \`selectinload\` in SQLAlchemy`,
    category: 'Backend',
    tags: ['performance', 'architecture', 'best-practices'],
    status: 'approved',
  },
  {
    title: 'Kubernetes Deployment Runbook',
    description: 'How to deploy, scale, and roll back services in our Kubernetes cluster.',
    content: `# Kubernetes Deployment Runbook

Standard operating procedures for managing deployments in the production Kubernetes cluster.

## Prerequisites

- \`kubectl\` configured with cluster credentials
- Access to the container registry
- Membership in the \`platform-engineers\` group

## Standard Deployment

\`\`\`bash
# Build and push image
docker build -t registry.company.com/api:v1.2.3 .
docker push registry.company.com/api:v1.2.3

# Update deployment
kubectl set image deployment/api api=registry.company.com/api:v1.2.3 -n production

# Monitor rollout
kubectl rollout status deployment/api -n production
\`\`\`

## Rolling Back

\`\`\`bash
# Roll back to previous version
kubectl rollout undo deployment/api -n production

# Roll back to specific revision
kubectl rollout undo deployment/api --to-revision=3 -n production
\`\`\`

## Scaling

\`\`\`bash
# Scale manually
kubectl scale deployment/api --replicas=5 -n production

# Check HPA status
kubectl get hpa -n production
\`\`\`

## Health Checks

All services must expose \`/health\` returning \`{"status": "ok"}\`. The liveness probe checks this every 10 seconds. If 3 consecutive checks fail, the pod is restarted.`,
    category: 'Operations',
    tags: ['devops', 'guide', 'architecture'],
    status: 'approved',
  },
  {
    title: 'Q3 Product Roadmap Overview',
    description: 'Key initiatives, priorities, and delivery milestones for Q3.',
    content: `# Q3 Product Roadmap Overview

## Theme: Reliability & Discoverability

This quarter we are focused on two core themes: improving system reliability to meet our 99.9% uptime SLA, and making content more discoverable through enhanced search and recommendation features.

## Key Initiatives

### 1. Full-Text Search Upgrade (P0)
Migrate from LIKE-based search to Elasticsearch for sub-100ms search across 100k+ articles.
- Owner: Platform Team
- Target: Week 6
- Success metric: p95 search latency < 100ms

### 2. AI-Powered Article Suggestions (P1)
Surface related articles based on content embeddings using an LLM embedding model.
- Owner: ML Team
- Target: Week 10
- Success metric: 15% increase in article views per session

### 3. Uptime & Observability (P0)
Deploy distributed tracing (Jaeger) and SLO dashboards (Grafana).
- Owner: SRE Team
- Target: Week 4
- Success metric: Mean time to detect (MTTD) < 5 minutes

## Milestones

| Week | Milestone |
|------|-----------|
| 2 | Search infrastructure provisioned |
| 4 | Observability stack live |
| 6 | Full-text search GA |
| 8 | Embedding pipeline in staging |
| 10 | AI suggestions beta |
| 12 | Q3 retrospective |`,
    category: 'Product',
    tags: ['guide', 'architecture'],
    status: 'approved',
  },
  {
    title: 'Code Review Standards',
    description: 'What reviewers check for and how to give constructive feedback.',
    content: `# Code Review Standards

Effective code reviews improve code quality, share knowledge, and build team culture. This guide defines expectations for both authors and reviewers.

## For Authors

Before requesting review:
- Run tests and linting locally
- Write a clear PR description explaining the "why", not just the "what"
- Keep PRs focused — under 400 lines of meaningful changes when possible
- Add comments on non-obvious code decisions in the PR diff

## For Reviewers

Aim to complete reviews within one business day. Look for:

### Correctness
- Does the code do what the PR description says?
- Are edge cases handled?
- Are there off-by-one errors or null-pointer risks?

### Security
- No hardcoded secrets or credentials
- Input is validated at system boundaries
- No new SQL injection, XSS, or CSRF vectors

### Performance
- No unnecessary N+1 database queries
- Pagination on list endpoints
- No blocking calls in async contexts

### Readability
- Names are clear and intentional
- Functions do one thing
- No dead code

## Feedback Tone

Always critique the code, never the person. Use "this function" not "you wrote". For subjective preferences, use "nit:" prefix. For blockers, use "blocker:" and explain the specific risk.`,
    category: 'Engineering',
    tags: ['best-practices', 'guide'],
    status: 'approved',
  },
  {
    title: 'API Versioning Strategy — RFC',
    description: 'Proposal for handling breaking changes in our public API over time.',
    content: `# API Versioning Strategy — RFC

## Problem Statement

As our API evolves, we need a strategy for introducing breaking changes without disrupting existing integrations. This RFC proposes URL-path versioning as our approach.

## Proposed Approach: URL Path Versioning

All API endpoints are prefixed with the version: \`/api/v1/\`, \`/api/v2/\`, etc.

### Advantages
- Explicit and visible in logs, bookmarks, and documentation
- Easy to route at the load balancer level
- Simple to test different versions side-by-side

### Tradeoffs
- URLs are not "pure" REST
- Clients must update base URLs when upgrading

## Deprecation Policy

1. New version released with migration guide
2. Old version maintained for minimum 12 months
3. Deprecation notices added to response headers after announcement
4. Old version sunset with 3 months final notice

## Version Lifecycle

\`\`\`
v1 (current) — Stable, fully supported
v2 (planned) — In design phase
\`\`\`

## Migration Guide Template

Each new major version will ship with:
- Changelog of breaking changes
- Before/after code examples
- Migration scripts where applicable`,
    category: 'Backend',
    tags: ['api', 'architecture'],
    status: 'pending_approval',
  },
  {
    title: 'Remote Work Policy 2024',
    description: 'Updated remote work guidelines covering home office setup, core hours, and travel.',
    content: `# Remote Work Policy 2024

This document outlines the company's updated remote work policy effective January 1, 2024.

## Eligibility

All full-time employees are eligible for remote work after completing 90 days of employment and with manager approval.

## Core Hours

To facilitate collaboration across time zones, all employees are expected to be available during core hours: **10:00 AM – 3:00 PM in their team's primary time zone**.

## Home Office Requirements

Employees working remotely must maintain:
- Reliable internet connection (minimum 50 Mbps download)
- A dedicated workspace free from interruptions during meetings
- Company-approved security software installed and updated

## Equipment

The company provides:
- Laptop (Mac or PC based on role)
- External monitor (one per employee, one-time)
- Ergonomic keyboard and mouse (budget: $150)

Employees are responsible for their own desk, chair, and internet costs. A monthly $50 stipend is available for internet costs.

## In-Office Expectations

Remote employees are expected to attend in-office on:
- Quarterly all-hands (travel reimbursed)
- Team onsite weeks (travel reimbursed)
- Mandatory training events`,
    category: 'HR & Policy',
    tags: ['policy'],
    status: 'draft',
  },
];

const COMMENTS = [
  { articleIndex: 0, content: 'This is exactly what I needed to get started. The rate limiting section saved me a lot of debugging time!' },
  { articleIndex: 0, content: 'The error handling table is super useful. Bookmarked this.' },
  { articleIndex: 1, content: 'Love the naming conventions section. Consistent with what the senior devs have been telling us verbally for months — great to have it written down.' },
  { articleIndex: 1, content: 'Should we add a section on testing conventions for components?' },
  { articleIndex: 2, content: 'The severity classification table is excellent. We used this during the last incident and it really helped the on-call team triage quickly.' },
  { articleIndex: 3, content: 'Great guide! One note: the VPN client download link in the IT portal seems to be updated — might be worth verifying.' },
  { articleIndex: 4, content: 'The EXPLAIN ANALYZE tip is gold. Found a missing index on the articles table using this exact approach.' },
  { articleIndex: 5, content: 'What is the process for requesting cluster access? Is there a Jira template for it?' },
  { articleIndex: 6, content: 'Really helpful overview. Will the AI suggestions timeline shift given the infrastructure work in the first half?' },
  { articleIndex: 7, content: 'The "nit:" prefix convention is new to me but makes a lot of sense. Adopting immediately.' },
];

// ── Main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🌱 EKBMS — Demo Data Seeder');
  console.log('─'.repeat(50));

  const db = await mysql.createConnection({
    host:     DB.host,
    port:     DB.port,
    database: DB.database,
    user:     DB.user,
    password: DB.password,
  });

  console.log(`✅ Connected to MySQL: ${DB.host}:${DB.port}/${DB.database}\n`);

  try {
    // ── 1. Roles ──────────────────────────────────────────────────────────
    console.log('── Roles ─────────────────────────────────────────');
    const roleMap = {};
    const [roles] = await db.query('SELECT id, name FROM roles');
    if (roles.length === 0) {
      console.log('  ⚠  No roles found — backend may not have seeded them yet.');
      console.log('     Start the FastAPI backend first, then re-run this script.');
      process.exit(1);
    }
    roles.forEach(r => { roleMap[r.name] = r.id; });
    console.log(`  ✓  Found roles: ${Object.keys(roleMap).join(', ')}`);

    // ── 2. Users ──────────────────────────────────────────────────────────
    console.log('\n── Demo Users ────────────────────────────────────');
    const userMap = {};
    for (const u of DEMO_USERS) {
      const [[existing]] = await db.query('SELECT id FROM users WHERE email = ?', [u.email]);
      if (existing) {
        console.log(`  ↩  ${u.email} — already exists (id=${existing.id})`);
        userMap[u.role] = existing.id;
      } else {
        const hash = await bcrypt.hash(u.password, 12);
        const roleId = roleMap[u.role];
        if (!roleId) { console.log(`  ✗  Role "${u.role}" not found — skipping ${u.email}`); continue; }
        const [res] = await db.query(
          'INSERT INTO users (name, email, hashed_password, role_id, is_active) VALUES (?, ?, ?, ?, 1)',
          [u.name, u.email, hash, roleId]
        );
        userMap[u.role] = res.insertId;
        console.log(`  ✓  Created ${u.role}: ${u.email} (id=${res.insertId})`);
      }
    }

    // ── 3. Categories ─────────────────────────────────────────────────────
    console.log('\n── Categories ────────────────────────────────────');
    const catMap = {};
    for (const cat of CATEGORIES) {
      const [[existing]] = await db.query('SELECT id FROM categories WHERE name = ?', [cat.name]);
      if (existing) {
        catMap[cat.name] = existing.id;
        console.log(`  ↩  "${cat.name}" — already exists`);
      } else {
        const parentId = cat.parent ? catMap[cat.parent] || null : null;
        const [res] = await db.query(
          'INSERT INTO categories (name, description, parent_id) VALUES (?, ?, ?)',
          [cat.name, cat.description, parentId]
        );
        catMap[cat.name] = res.insertId;
        console.log(`  ✓  Created category: "${cat.name}"`);
      }
    }

    // ── 4. Tags ───────────────────────────────────────────────────────────
    console.log('\n── Tags ──────────────────────────────────────────');
    const tagMap = {};
    for (const tagName of TAGS) {
      const [[existing]] = await db.query('SELECT id FROM tags WHERE name = ?', [tagName]);
      if (existing) {
        tagMap[tagName] = existing.id;
        console.log(`  ↩  "${tagName}" — already exists`);
      } else {
        const [res] = await db.query('INSERT INTO tags (name) VALUES (?)', [tagName]);
        tagMap[tagName] = res.insertId;
        console.log(`  ✓  Created tag: "${tagName}"`);
      }
    }

    // ── 5. Articles ───────────────────────────────────────────────────────
    console.log('\n── Articles ──────────────────────────────────────');
    const articleIds = [];
    const authorId = userMap['author'] || userMap['admin'];
    const adminId  = userMap['admin'];

    for (const art of ARTICLES) {
      const [[existing]] = await db.query('SELECT id FROM articles WHERE title = ?', [art.title]);
      if (existing) {
        articleIds.push(existing.id);
        console.log(`  ↩  "${art.title}" — already exists (id=${existing.id})`);
        continue;
      }

      const catId = art.category ? catMap[art.category] || null : null;
      const publishedAt = art.status === 'approved' ? new Date() : null;
      const viewCount = art.status === 'approved' ? Math.floor(Math.random() * 400) + 50 : 0;

      const [res] = await db.query(
        `INSERT INTO articles (title, description, content, category_id, author_id, status, view_count, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [art.title, art.description, art.content, catId, authorId, art.status, viewCount, publishedAt]
      );
      const articleId = res.insertId;
      articleIds.push(articleId);
      console.log(`  ✓  Created "${art.title}" (id=${articleId}, status=${art.status})`);

      // Assign tags
      for (const tagName of (art.tags || [])) {
        const tagId = tagMap[tagName];
        if (tagId) {
          await db.query(
            'INSERT IGNORE INTO article_tags (article_id, tag_id) VALUES (?, ?)',
            [articleId, tagId]
          );
        }
      }

      // Approval workflow records
      if (art.status === 'approved') {
        await db.query(
          `INSERT INTO approval_workflows (article_id, reviewer_id, status, comments, reviewed_at)
           VALUES (?, ?, 'approved', 'Looks good, approved for publication.', NOW())`,
          [articleId, adminId]
        );
      } else if (art.status === 'pending_approval') {
        await db.query(
          `INSERT INTO approval_workflows (article_id, reviewer_id, status)
           VALUES (?, NULL, 'pending')`,
          [articleId]
        );
      }
    }

    // ── 6. Comments ───────────────────────────────────────────────────────
    console.log('\n── Comments ──────────────────────────────────────');
    const commenterIds = Object.values(userMap);
    for (const c of COMMENTS) {
      const articleId = articleIds[c.articleIndex];
      if (!articleId) continue;
      const [[existing]] = await db.query(
        'SELECT id FROM comments WHERE article_id = ? AND content = ?',
        [articleId, c.content]
      );
      if (existing) {
        console.log(`  ↩  Comment on article ${articleId} — already exists`);
        continue;
      }
      const userId = commenterIds[Math.floor(Math.random() * commenterIds.length)];
      await db.query(
        'INSERT INTO comments (article_id, user_id, content) VALUES (?, ?, ?)',
        [articleId, userId, c.content]
      );
      console.log(`  ✓  Comment added to article id=${articleId}`);
    }

    // ── 7. Ratings ────────────────────────────────────────────────────────
    console.log('\n── Ratings ───────────────────────────────────────');
    const approvedArticleIds = articleIds.slice(0, 8); // first 8 are approved
    for (const articleId of approvedArticleIds) {
      for (const [role, userId] of Object.entries(userMap)) {
        const [[existing]] = await db.query(
          'SELECT id FROM ratings WHERE article_id = ? AND user_id = ?',
          [articleId, userId]
        );
        if (existing) continue;
        const score = Math.floor(Math.random() * 2) + 4; // 4 or 5 stars
        await db.query(
          'INSERT INTO ratings (article_id, user_id, score) VALUES (?, ?, ?)',
          [articleId, userId, score]
        );
      }
      console.log(`  ✓  Ratings added for article id=${articleId}`);
    }

    // ── 8. Bookmarks ──────────────────────────────────────────────────────
    console.log('\n── Bookmarks ─────────────────────────────────────');
    const bookmarkUserId = userMap['employee'] || userMap['admin'];
    for (const articleId of approvedArticleIds.slice(0, 4)) {
      const [[existing]] = await db.query(
        'SELECT id FROM bookmarks WHERE article_id = ? AND user_id = ?',
        [articleId, bookmarkUserId]
      );
      if (existing) { console.log(`  ↩  Bookmark for article ${articleId} — already exists`); continue; }
      await db.query(
        'INSERT INTO bookmarks (article_id, user_id) VALUES (?, ?)',
        [articleId, bookmarkUserId]
      );
      console.log(`  ✓  Bookmarked article id=${articleId}`);
    }

    console.log('\n' + '─'.repeat(50));
    console.log('✅ Seeding complete!\n');
    console.log('Demo credentials:');
    DEMO_USERS.forEach(u => console.log(`  ${u.role.padEnd(10)} ${u.email} / ${u.password}`));

  } finally {
    await db.end();
  }
}

main().catch(err => {
  console.error('✗ Seed failed:', err.message);
  process.exit(1);
});
