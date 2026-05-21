/**
 * generate-readme.js
 * Generates a comprehensive README.md from screenshots and project structure.
 *
 * Usage: node generate-readme.js
 */

require('dotenv').config();
const fs   = require('fs');
const path = require('path');

const OUT_DIR     = path.join(__dirname, 'screenshots');
const SWAGGER_DIR = path.join(OUT_DIR, 'swagger');
const README_PATH = path.join(__dirname, 'README.md');

// ── Page metadata — matches capture.js routes ──────────────────────────────

const PAGES = [
  { file: '01-login.png',          route: '/login',                  title: 'Login',                  desc: 'User authentication — sign in with email and password to receive JWT tokens.' },
  { file: '02-register.png',       route: '/register',               title: 'Register',               desc: 'Create a new account with a choice of role (Author or Employee).' },
  { file: '03-dashboard.png',      route: '/',                       title: 'Overview Dashboard',     desc: 'System-wide stats (admin view) with top articles by views and recent activity.' },
  { file: '04-articles.png',       route: '/articles',               title: 'Articles',               desc: 'Paginated article list with filters for status, category, and sort order.' },
  { file: '05-article-detail.png', route: '/articles/:id',           title: 'Article Detail',         desc: 'Full article view with inline ratings, comments, and bookmark/archive actions.' },
  { file: '06-article-new.png',    route: '/articles/new',           title: 'New Article',            desc: 'Rich form for creating articles as drafts — with category, tags, and content.' },
  { file: '07-article-edit.png',   route: '/articles/:id/edit',      title: 'Edit Article',           desc: 'Edit an existing draft article before submitting for review.' },
  { file: '08-search.png',         route: '/search',                 title: 'Search',                 desc: 'Full-text search across all articles with category and relevance filters.' },
  { file: '09-search-results.png', route: '/search?q=guide',         title: 'Search Results',         desc: 'Filtered search results with highlighted category badges and view counts.' },
  { file: '10-bookmarks.png',      route: '/bookmarks',              title: 'Bookmarks',              desc: 'Saved articles for the current user — with one-click bookmark removal.' },
  { file: '11-review-queue.png',   route: '/approvals',              title: 'Review Queue',           desc: 'Pending articles awaiting approval — reviewers can approve or reject with comments.' },
  { file: '12-categories.png',     route: '/categories',             title: 'Categories',             desc: 'Hierarchical category management — create, edit, delete, and nest categories.' },
  { file: '13-tags.png',           route: '/tags',                   title: 'Tags',                   desc: 'Tag management — create and delete tags used to classify articles.' },
  { file: '14-users.png',          route: '/users',                  title: 'User Management',        desc: 'Admin view of all users — toggle active status and reset passwords.' },
  { file: '15-analytics.png',      route: '/analytics',              title: 'Analytics',              desc: 'Top articles by views with bar charts, category distribution, and top contributors.' },
];

// ── API endpoint documentation ─────────────────────────────────────────────

const API_GROUPS = [
  {
    tag:   'auth',
    title: 'Authentication',
    desc:  'Register, login, refresh tokens, and retrieve the current user profile.',
    file:  'swagger-02-authentication.png',
    endpoints: [
      { method: 'POST', path: '/api/v1/auth/register',  desc: 'Register a new user account',                          auth: 'No'  },
      { method: 'POST', path: '/api/v1/auth/login',     desc: 'Obtain access and refresh JWT tokens',                 auth: 'No'  },
      { method: 'POST', path: '/api/v1/auth/refresh',   desc: 'Exchange a refresh token for new token pair',          auth: 'No'  },
      { method: 'GET',  path: '/api/v1/auth/me',        desc: 'Return the currently authenticated user',              auth: 'Yes' },
    ],
  },
  {
    tag:   'users',
    title: 'Users',
    desc:  'User profile management, password operations, and admin user control.',
    file:  'swagger-03-users.png',
    endpoints: [
      { method: 'GET',   path: '/api/v1/users/',                         desc: 'Admin: list all users with pagination',            auth: 'Admin'    },
      { method: 'GET',   path: '/api/v1/users/{user_id}',                desc: 'Get user profile (own or admin)',                  auth: 'Yes'      },
      { method: 'PUT',   path: '/api/v1/users/{user_id}',                desc: 'Update profile (own or admin)',                    auth: 'Yes'      },
      { method: 'POST',  path: '/api/v1/users/me/change-password',       desc: 'Change your own password',                        auth: 'Yes'      },
      { method: 'POST',  path: '/api/v1/users/reset-password',           desc: 'Admin: reset any user\'s password',               auth: 'Admin'    },
      { method: 'PATCH', path: '/api/v1/users/{user_id}/toggle-active',  desc: 'Admin: enable or disable a user account',         auth: 'Admin'    },
    ],
  },
  {
    tag:   'articles',
    title: 'Articles',
    desc:  'Full article lifecycle — create, read, update, delete, submit for review, archive, and version history.',
    file:  'swagger-04-articles.png',
    endpoints: [
      { method: 'GET',    path: '/api/v1/articles/',                        desc: 'List articles with filters and pagination',   auth: 'Optional' },
      { method: 'POST',   path: '/api/v1/articles/',                        desc: 'Create a new article (saved as draft)',       auth: 'Author+'  },
      { method: 'GET',    path: '/api/v1/articles/{article_id}',            desc: 'Get full article detail',                     auth: 'Optional' },
      { method: 'PUT',    path: '/api/v1/articles/{article_id}',            desc: 'Update an article (snapshots version)',       auth: 'Author+'  },
      { method: 'DELETE', path: '/api/v1/articles/{article_id}',            desc: 'Permanently delete an article',               auth: 'Author+'  },
      { method: 'POST',   path: '/api/v1/articles/{article_id}/submit',     desc: 'Submit draft for reviewer approval',          auth: 'Author+'  },
      { method: 'POST',   path: '/api/v1/articles/{article_id}/archive',    desc: 'Archive a published article',                 auth: 'Author+'  },
      { method: 'GET',    path: '/api/v1/articles/{article_id}/versions',   desc: 'List all saved version snapshots',            auth: 'Yes'      },
    ],
  },
  {
    tag:   'categories',
    title: 'Categories',
    desc:  'Hierarchical category management with parent–child nesting support.',
    file:  'swagger-05-categories.png',
    endpoints: [
      { method: 'GET',    path: '/api/v1/categories/',                desc: 'List all categories (flat)',            auth: 'No'    },
      { method: 'POST',   path: '/api/v1/categories/',                desc: 'Create a new category',                auth: 'Admin' },
      { method: 'GET',    path: '/api/v1/categories/tree',            desc: 'Get categories as nested tree',         auth: 'No'    },
      { method: 'GET',    path: '/api/v1/categories/{category_id}',   desc: 'Get a specific category',              auth: 'No'    },
      { method: 'PUT',    path: '/api/v1/categories/{category_id}',   desc: 'Update a category',                    auth: 'Admin' },
      { method: 'DELETE', path: '/api/v1/categories/{category_id}',   desc: 'Delete a category',                    auth: 'Admin' },
    ],
  },
  {
    tag:   'tags',
    title: 'Tags',
    desc:  'Tag creation and deletion for classifying articles.',
    file:  'swagger-06-tags.png',
    endpoints: [
      { method: 'GET',    path: '/api/v1/tags/',          desc: 'List all tags',          auth: 'No'       },
      { method: 'POST',   path: '/api/v1/tags/',          desc: 'Create a new tag',       auth: 'Author+'  },
      { method: 'GET',    path: '/api/v1/tags/{tag_id}',  desc: 'Get a specific tag',     auth: 'No'       },
      { method: 'DELETE', path: '/api/v1/tags/{tag_id}',  desc: 'Delete a tag',           auth: 'Admin'    },
    ],
  },
  {
    tag:   'comments',
    title: 'Comments',
    desc:  'Threaded commenting on articles — supports nested replies.',
    file:  'swagger-07-comments.png',
    endpoints: [
      { method: 'GET',    path: '/api/v1/comments/articles/{article_id}',  desc: 'List top-level comments with nested replies',  auth: 'Yes' },
      { method: 'POST',   path: '/api/v1/comments/articles/{article_id}',  desc: 'Post a comment or reply',                     auth: 'Yes' },
      { method: 'PUT',    path: '/api/v1/comments/{comment_id}',           desc: 'Edit your own comment',                       auth: 'Yes' },
      { method: 'DELETE', path: '/api/v1/comments/{comment_id}',           desc: 'Delete comment (own or admin)',               auth: 'Yes' },
    ],
  },
  {
    tag:   'ratings',
    title: 'Ratings',
    desc:  '1–5 star article ratings per user — with aggregate average score.',
    file:  'swagger-08-ratings.png',
    endpoints: [
      { method: 'GET',    path: '/api/v1/ratings/articles/{article_id}',  desc: 'Get average rating and count',         auth: 'No'  },
      { method: 'POST',   path: '/api/v1/ratings/articles/{article_id}',  desc: 'Rate article 1–5 (upsert per user)',   auth: 'Yes' },
      { method: 'DELETE', path: '/api/v1/ratings/articles/{article_id}',  desc: 'Remove your rating',                   auth: 'Yes' },
    ],
  },
  {
    tag:   'bookmarks',
    title: 'Bookmarks',
    desc:  'Per-user article bookmarking for quick access to saved content.',
    file:  'swagger-09-bookmarks.png',
    endpoints: [
      { method: 'GET',    path: '/api/v1/bookmarks/',               desc: 'List current user\'s bookmarked articles',  auth: 'Yes' },
      { method: 'POST',   path: '/api/v1/bookmarks/{article_id}',   desc: 'Bookmark an article',                       auth: 'Yes' },
      { method: 'DELETE', path: '/api/v1/bookmarks/{article_id}',   desc: 'Remove a bookmark',                         auth: 'Yes' },
    ],
  },
  {
    tag:   'attachments',
    title: 'Attachments',
    desc:  'File upload, listing, download, and deletion for article attachments.',
    file:  'swagger-10-attachments.png',
    endpoints: [
      { method: 'POST',   path: '/api/v1/attachments/articles/{article_id}',        desc: 'Upload file to article',                auth: 'Yes' },
      { method: 'GET',    path: '/api/v1/attachments/articles/{article_id}',        desc: 'List attachments for article',          auth: 'Yes' },
      { method: 'GET',    path: '/api/v1/attachments/{attachment_id}/download',     desc: 'Download an attachment',                auth: 'Yes' },
      { method: 'DELETE', path: '/api/v1/attachments/{attachment_id}',              desc: 'Delete an attachment',                  auth: 'Yes' },
    ],
  },
  {
    tag:   'approvals',
    title: 'Approvals',
    desc:  'Article review workflow — queue of pending articles for reviewer approval or rejection.',
    file:  'swagger-11-approval-workflow.png',
    endpoints: [
      { method: 'GET',  path: '/api/v1/approvals/queue',                         desc: 'List articles pending review',                      auth: 'Reviewer+' },
      { method: 'POST', path: '/api/v1/approvals/{article_id}/review',           desc: 'Approve or reject an article with optional comments', auth: 'Reviewer+' },
      { method: 'GET',  path: '/api/v1/approvals/article/{article_id}',          desc: 'Get approval history for an article',               auth: 'Yes'       },
    ],
  },
  {
    tag:   'search',
    title: 'Search',
    desc:  'Full-text article search with filters and title autocomplete suggestions.',
    file:  'swagger-12-search.png',
    endpoints: [
      { method: 'GET', path: '/api/v1/search/',             desc: 'Full-text search across articles',                auth: 'Optional' },
      { method: 'GET', path: '/api/v1/search/suggestions',  desc: 'Title autocomplete suggestions',                  auth: 'Optional' },
    ],
  },
  {
    tag:   'analytics',
    title: 'Analytics',
    desc:  'Reporting and statistics — dashboard metrics, top articles, category distribution, user activity.',
    file:  'swagger-13-analytics.png',
    endpoints: [
      { method: 'GET', path: '/api/v1/analytics/dashboard',      desc: 'System-wide stats (article counts, user counts)',  auth: 'Admin' },
      { method: 'GET', path: '/api/v1/analytics/top-articles',   desc: 'Top N articles by view count with ratings',        auth: 'Yes'   },
      { method: 'GET', path: '/api/v1/analytics/categories',     desc: 'Article count per category',                       auth: 'Yes'   },
      { method: 'GET', path: '/api/v1/analytics/user-activity',  desc: 'Most active users by articles and comments',       auth: 'Admin' },
    ],
  },
];

// ── Method badge ───────────────────────────────────────────────────────────

function methodBadge(method) {
  return `\`${method}\``;
}

// ── Build README ───────────────────────────────────────────────────────────

function build() {
  const lines = [];
  const backendUrl   = process.env.BACKEND_URL  || 'http://localhost:8080';
  const frontendPort = process.env.VITE_PORT    || '5173';

  // ── 4.1 Project Overview ──────────────────────────────────────────────
  lines.push(`# Enterprise Knowledge Base Management System`);
  lines.push('');
  lines.push('> **Codex** — A production-grade, dark-themed knowledge base platform for enterprise teams.');
  lines.push('> Create, review, search, and manage articles with role-based access control, approval workflows, and full analytics.');
  lines.push('');
  lines.push('## Tech Stack');
  lines.push('');
  lines.push('| Layer     | Technology |');
  lines.push('|-----------|------------|');
  lines.push('| Frontend  | React 18 + Vite, Tailwind CSS v3, React Router v6 |');
  lines.push('| Backend   | FastAPI (Python 3.11), SQLAlchemy 2.0, Pydantic v2 |');
  lines.push('| Database  | MySQL 8.0 |');
  lines.push('| Auth      | JWT (access + refresh tokens), bcrypt password hashing |');
  lines.push('| API Docs  | Swagger UI (`/docs`), ReDoc (`/redoc`) |');
  lines.push('');
  lines.push('## Key Features');
  lines.push('');
  lines.push('- **Role-based access control** — admin, author, reviewer, employee');
  lines.push('- **Article lifecycle** — draft → pending review → approved/rejected → archived');
  lines.push('- **Version history** — immutable snapshots saved before every edit');
  lines.push('- **Full-text search** with category and relevance filters');
  lines.push('- **Approval workflow** — reviewer queue with approve/reject and feedback comments');
  lines.push('- **Ratings & comments** — threaded comments, 1–5 star ratings');
  lines.push('- **Bookmarks** — per-user saved articles');
  lines.push('- **File attachments** — upload and download files on articles');
  lines.push('- **Analytics dashboard** — top articles, category stats, contributor leaderboard');
  lines.push('- **Obsidian Codex design** — warm dark theme with amber accents, Playfair Display typography');
  lines.push('');

  // ── 4.2 Prerequisites & Setup ─────────────────────────────────────────
  lines.push('## Prerequisites & Setup');
  lines.push('');
  lines.push('### Requirements');
  lines.push('');
  lines.push('- Python 3.11+ with `pip`');
  lines.push('- Node.js 18+ with `npm`');
  lines.push('- MySQL 8.0 (local via MySQL Workbench, or Docker)');
  lines.push('');
  lines.push('### 1. Database');
  lines.push('');
  lines.push('Create the database in MySQL Workbench (or CLI):');
  lines.push('```sql');
  lines.push('CREATE DATABASE ekbms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;');
  lines.push('```');
  lines.push('');
  lines.push('### 2. Backend');
  lines.push('');
  lines.push('```bash');
  lines.push('cd backend');
  lines.push('python -m venv venv');
  lines.push('venv\\Scripts\\activate    # Windows');
  lines.push('# source venv/bin/activate  # macOS/Linux');
  lines.push('pip install -r requirements.txt');
  lines.push('```');
  lines.push('');
  lines.push('Copy `.env.example` → `.env` and update `DB_PASSWORD` if needed:');
  lines.push('```env');
  lines.push('DATABASE_URL=mysql+pymysql://root:root@localhost:3306/ekbms');
  lines.push('SECRET_KEY=dev-secret-key-change-before-production');
  lines.push('```');
  lines.push('');
  lines.push('Start the backend:');
  lines.push('```bash');
  lines.push('venv\\Scripts\\uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload');
  lines.push('```');
  lines.push('');
  lines.push('### 3. Frontend');
  lines.push('');
  lines.push('```bash');
  lines.push('cd frontend');
  lines.push('npm install');
  lines.push('npm run dev');
  lines.push('```');
  lines.push('');
  lines.push(`Frontend runs at: **http://localhost:${frontendPort}**`);
  lines.push(`API runs at: **${backendUrl}**`);
  lines.push(`Swagger UI: **${backendUrl}/docs**`);
  lines.push('');
  lines.push('### 4. Seed Demo Data');
  lines.push('');
  lines.push('From the project root:');
  lines.push('```bash');
  lines.push('npm install   # installs puppeteer, mysql2, bcryptjs, dotenv');
  lines.push('npm run seed  # creates demo users + sample articles/categories/tags');
  lines.push('```');
  lines.push('');

  // ── 4.3 Demo Credentials ──────────────────────────────────────────────
  lines.push('## Demo Credentials');
  lines.push('');
  lines.push('| Role     | Email                        | Password         |');
  lines.push('|----------|------------------------------|------------------|');
  lines.push('| Admin    | demo_admin@example.com     | DemoAdmin@123    |');
  lines.push('| Author   | demo_author@example.com    | DemoAuthor@123   |');
  lines.push('| Reviewer | demo_reviewer@example.com  | DemoReviewer@123 |');
  lines.push('| Employee | demo_user@example.com      | DemoUser@123     |');
  lines.push('');

  // ── 4.4 Frontend Pages ────────────────────────────────────────────────
  lines.push('## Frontend Pages');
  lines.push('');

  for (const p of PAGES) {
    const imgPath = `./screenshots/${p.file}`;
    const exists  = fs.existsSync(path.join(OUT_DIR, p.file));
    lines.push(`### ${p.title} — \`${p.route}\``);
    lines.push('');
    lines.push(p.desc);
    lines.push('');
    if (exists) {
      lines.push(`![${p.title}](${imgPath})`);
    } else {
      lines.push(`> _Screenshot not yet captured: \`${p.file}\`_`);
    }
    lines.push('');
  }

  // ── 4.5 API Documentation ─────────────────────────────────────────────
  lines.push('## API Documentation');
  lines.push('');
  lines.push(`**Base URL:** \`${backendUrl}/api/v1\``);
  lines.push('');
  lines.push('**Authentication:** Bearer token in the `Authorization` header.');
  lines.push('Obtain a token via `POST /api/v1/auth/login`. Access tokens expire in 30 minutes; refresh tokens in 7 days.');
  lines.push('');
  lines.push(`**Swagger UI:** ${backendUrl}/docs`);
  lines.push('');

  const swaggerOverview = path.join(SWAGGER_DIR, 'swagger-01-overview.png');
  if (fs.existsSync(swaggerOverview)) {
    lines.push('![Swagger UI Overview](./screenshots/swagger/swagger-01-overview.png)');
    lines.push('');
  }

  let totalEndpoints = 0;

  for (const group of API_GROUPS) {
    lines.push(`### ${group.title}`);
    lines.push('');
    lines.push(group.desc);
    lines.push('');
    const swaggerImg = path.join(SWAGGER_DIR, group.file);
    if (fs.existsSync(swaggerImg)) {
      lines.push(`![${group.title} API](./screenshots/swagger/${group.file})`);
      lines.push('');
    }
    lines.push('| Method | Endpoint | Description | Auth |');
    lines.push('|--------|----------|-------------|------|');
    for (const ep of group.endpoints) {
      lines.push(`| ${methodBadge(ep.method)} | \`${ep.path}\` | ${ep.desc} | ${ep.auth} |`);
      totalEndpoints++;
    }
    lines.push('');
  }

  // ── 4.6 Authorization screenshots ─────────────────────────────────────
  lines.push('## How to Authenticate in Swagger');
  lines.push('');
  lines.push('1. Copy your access token from a successful `POST /api/v1/auth/login` response.');
  lines.push('2. Click the **Authorize** button in Swagger UI.');
  lines.push('3. Enter `<your_access_token>` in the Bearer value field.');
  lines.push('4. Click **Authorize** → **Close**.');
  lines.push('');

  const auth3 = path.join(SWAGGER_DIR, 'swagger-auth-dialog.png');
  const auth4 = path.join(SWAGGER_DIR, 'swagger-authorized.png');
  if (fs.existsSync(auth3)) {
    lines.push('![Swagger Auth Dialog](./screenshots/swagger/swagger-auth-dialog.png)');
    lines.push('');
  }
  if (fs.existsSync(auth4)) {
    lines.push('![Swagger Authorized](./screenshots/swagger/swagger-authorized.png)');
    lines.push('');
  }

  // ── 4.7 Scripts Reference ─────────────────────────────────────────────
  lines.push('## Scripts Reference');
  lines.push('');
  lines.push('Run these from the project root after `npm install`:');
  lines.push('');
  lines.push('| Command | Description |');
  lines.push('|---------|-------------|');
  lines.push('| `npm run seed` | Seed demo users and sample content into the database |');
  lines.push('| `npm run capture` | Take screenshots of all frontend pages and Swagger UI |');
  lines.push('| `npm run generate-readme` | Generate this README from screenshots and project structure |');
  lines.push('| `npm run setup` | Run seed + capture + generate-readme in sequence |');
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('_This README was generated automatically by `generate-readme.js`. Do not edit manually — run `npm run generate-readme` to regenerate._');

  const content = lines.join('\n');
  fs.writeFileSync(README_PATH, content, 'utf8');

  // ── Summary ────────────────────────────────────────────────────────────
  const screenshotCount = PAGES.filter(p => fs.existsSync(path.join(OUT_DIR, p.file))).length;
  const swaggerCount    = fs.existsSync(SWAGGER_DIR) ? fs.readdirSync(SWAGGER_DIR).filter(f => f.endsWith('.png')).length : 0;

  console.log('📄 EKBMS — README Generator');
  console.log('─'.repeat(50));
  console.log(`  Frontend pages documented : ${PAGES.length}`);
  console.log(`  Frontend screenshots found: ${screenshotCount}`);
  console.log(`  API endpoints documented  : ${totalEndpoints} across ${API_GROUPS.length} groups`);
  console.log(`  Swagger screenshots found : ${swaggerCount}`);
  console.log(`  README written to         : ${README_PATH}`);
  console.log('');
  console.log(`✅ Done!`);
}

build();
