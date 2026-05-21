# Enterprise Knowledge Base Management System

> **Codex** — A production-grade, dark-themed knowledge base platform for enterprise teams.
> Create, review, search, and manage articles with role-based access control, approval workflows, and full analytics.

## Tech Stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 18 + Vite, Tailwind CSS v3, React Router v6 |
| Backend   | FastAPI (Python 3.11), SQLAlchemy 2.0, Pydantic v2 |
| Database  | MySQL 8.0 |
| Auth      | JWT (access + refresh tokens), bcrypt password hashing |
| API Docs  | Swagger UI (`/docs`), ReDoc (`/redoc`) |

## Key Features

- **Role-based access control** — admin, author, reviewer, employee
- **Article lifecycle** — draft → pending review → approved/rejected → archived
- **Version history** — immutable snapshots saved before every edit
- **Full-text search** with category and relevance filters
- **Approval workflow** — reviewer queue with approve/reject and feedback comments
- **Ratings & comments** — threaded comments, 1–5 star ratings
- **Bookmarks** — per-user saved articles
- **File attachments** — upload and download files on articles
- **Analytics dashboard** — top articles, category stats, contributor leaderboard
- **Obsidian Codex design** — warm dark theme with amber accents, Playfair Display typography

## Prerequisites & Setup

### Requirements

- Python 3.11+ with `pip`
- Node.js 18+ with `npm`
- MySQL 8.0 (local via MySQL Workbench, or Docker)

### 1. Database

Create the database in MySQL Workbench (or CLI):
```sql
CREATE DATABASE ekbms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate    # Windows
# source venv/bin/activate  # macOS/Linux
pip install -r requirements.txt
```

Copy `.env.example` → `.env` and update `DB_PASSWORD` if needed:
```env
DATABASE_URL=mysql+pymysql://root:root@localhost:3306/ekbms
SECRET_KEY=dev-secret-key-change-before-production
```

Start the backend:
```bash
venv\Scripts\uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**
API runs at: **http://localhost:8080**
Swagger UI: **http://localhost:8080/docs**

### 4. Seed Demo Data

From the project root:
```bash
npm install   # installs puppeteer, mysql2, bcryptjs, dotenv
npm run seed  # creates demo users + sample articles/categories/tags
```

## Demo Credentials

| Role     | Email                        | Password         |
|----------|------------------------------|------------------|
| Admin    | demo_admin@example.com     | DemoAdmin@123    |
| Author   | demo_author@example.com    | DemoAuthor@123   |
| Reviewer | demo_reviewer@example.com  | DemoReviewer@123 |
| Employee | demo_user@example.com      | DemoUser@123     |

## Frontend Pages

### Login — `/login`

User authentication — sign in with email and password to receive JWT tokens.

![Login](./screenshots/01-login.png)

### Register — `/register`

Create a new account with a choice of role (Author or Employee).

![Register](./screenshots/02-register.png)

### Overview Dashboard — `/`

System-wide stats (admin view) with top articles by views and recent activity.

![Overview Dashboard](./screenshots/03-dashboard.png)

### Articles — `/articles`

Paginated article list with filters for status, category, and sort order.

![Articles](./screenshots/04-articles.png)

### Article Detail — `/articles/:id`

Full article view with inline ratings, comments, and bookmark/archive actions.

![Article Detail](./screenshots/05-article-detail.png)

### New Article — `/articles/new`

Rich form for creating articles as drafts — with category, tags, and content.

![New Article](./screenshots/06-article-new.png)

### Edit Article — `/articles/:id/edit`

Edit an existing draft article before submitting for review.

![Edit Article](./screenshots/07-article-edit.png)

### Search — `/search`

Full-text search across all articles with category and relevance filters.

![Search](./screenshots/08-search.png)

### Search Results — `/search?q=guide`

Filtered search results with highlighted category badges and view counts.

![Search Results](./screenshots/09-search-results.png)

### Bookmarks — `/bookmarks`

Saved articles for the current user — with one-click bookmark removal.

![Bookmarks](./screenshots/10-bookmarks.png)

### Review Queue — `/approvals`

Pending articles awaiting approval — reviewers can approve or reject with comments.

![Review Queue](./screenshots/11-review-queue.png)

### Categories — `/categories`

Hierarchical category management — create, edit, delete, and nest categories.

![Categories](./screenshots/12-categories.png)

### Tags — `/tags`

Tag management — create and delete tags used to classify articles.

![Tags](./screenshots/13-tags.png)

### User Management — `/users`

Admin view of all users — toggle active status and reset passwords.

![User Management](./screenshots/14-users.png)

### Analytics — `/analytics`

Top articles by views with bar charts, category distribution, and top contributors.

![Analytics](./screenshots/15-analytics.png)

## API Documentation

**Base URL:** `http://localhost:8080/api/v1`

**Authentication:** Bearer token in the `Authorization` header.
Obtain a token via `POST /api/v1/auth/login`. Access tokens expire in 30 minutes; refresh tokens in 7 days.

**Swagger UI:** http://localhost:8080/docs

![Swagger UI Overview](./screenshots/swagger/swagger-01-overview.png)

### Authentication

Register, login, refresh tokens, and retrieve the current user profile.

![Authentication API](./screenshots/swagger/swagger-02-authentication.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/v1/auth/register` | Register a new user account | No |
| `POST` | `/api/v1/auth/login` | Obtain access and refresh JWT tokens | No |
| `POST` | `/api/v1/auth/refresh` | Exchange a refresh token for new token pair | No |
| `GET` | `/api/v1/auth/me` | Return the currently authenticated user | Yes |

### Users

User profile management, password operations, and admin user control.

![Users API](./screenshots/swagger/swagger-03-users.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/users/` | Admin: list all users with pagination | Admin |
| `GET` | `/api/v1/users/{user_id}` | Get user profile (own or admin) | Yes |
| `PUT` | `/api/v1/users/{user_id}` | Update profile (own or admin) | Yes |
| `POST` | `/api/v1/users/me/change-password` | Change your own password | Yes |
| `POST` | `/api/v1/users/reset-password` | Admin: reset any user's password | Admin |
| `PATCH` | `/api/v1/users/{user_id}/toggle-active` | Admin: enable or disable a user account | Admin |

### Articles

Full article lifecycle — create, read, update, delete, submit for review, archive, and version history.

![Articles API](./screenshots/swagger/swagger-04-articles.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/articles/` | List articles with filters and pagination | Optional |
| `POST` | `/api/v1/articles/` | Create a new article (saved as draft) | Author+ |
| `GET` | `/api/v1/articles/{article_id}` | Get full article detail | Optional |
| `PUT` | `/api/v1/articles/{article_id}` | Update an article (snapshots version) | Author+ |
| `DELETE` | `/api/v1/articles/{article_id}` | Permanently delete an article | Author+ |
| `POST` | `/api/v1/articles/{article_id}/submit` | Submit draft for reviewer approval | Author+ |
| `POST` | `/api/v1/articles/{article_id}/archive` | Archive a published article | Author+ |
| `GET` | `/api/v1/articles/{article_id}/versions` | List all saved version snapshots | Yes |

### Categories

Hierarchical category management with parent–child nesting support.

![Categories API](./screenshots/swagger/swagger-05-categories.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/categories/` | List all categories (flat) | No |
| `POST` | `/api/v1/categories/` | Create a new category | Admin |
| `GET` | `/api/v1/categories/tree` | Get categories as nested tree | No |
| `GET` | `/api/v1/categories/{category_id}` | Get a specific category | No |
| `PUT` | `/api/v1/categories/{category_id}` | Update a category | Admin |
| `DELETE` | `/api/v1/categories/{category_id}` | Delete a category | Admin |

### Tags

Tag creation and deletion for classifying articles.

![Tags API](./screenshots/swagger/swagger-06-tags.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/tags/` | List all tags | No |
| `POST` | `/api/v1/tags/` | Create a new tag | Author+ |
| `GET` | `/api/v1/tags/{tag_id}` | Get a specific tag | No |
| `DELETE` | `/api/v1/tags/{tag_id}` | Delete a tag | Admin |

### Comments

Threaded commenting on articles — supports nested replies.

![Comments API](./screenshots/swagger/swagger-07-comments.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/comments/articles/{article_id}` | List top-level comments with nested replies | Yes |
| `POST` | `/api/v1/comments/articles/{article_id}` | Post a comment or reply | Yes |
| `PUT` | `/api/v1/comments/{comment_id}` | Edit your own comment | Yes |
| `DELETE` | `/api/v1/comments/{comment_id}` | Delete comment (own or admin) | Yes |

### Ratings

1–5 star article ratings per user — with aggregate average score.

![Ratings API](./screenshots/swagger/swagger-08-ratings.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/ratings/articles/{article_id}` | Get average rating and count | No |
| `POST` | `/api/v1/ratings/articles/{article_id}` | Rate article 1–5 (upsert per user) | Yes |
| `DELETE` | `/api/v1/ratings/articles/{article_id}` | Remove your rating | Yes |

### Bookmarks

Per-user article bookmarking for quick access to saved content.

![Bookmarks API](./screenshots/swagger/swagger-09-bookmarks.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/bookmarks/` | List current user's bookmarked articles | Yes |
| `POST` | `/api/v1/bookmarks/{article_id}` | Bookmark an article | Yes |
| `DELETE` | `/api/v1/bookmarks/{article_id}` | Remove a bookmark | Yes |

### Attachments

File upload, listing, download, and deletion for article attachments.

![Attachments API](./screenshots/swagger/swagger-10-attachments.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/v1/attachments/articles/{article_id}` | Upload file to article | Yes |
| `GET` | `/api/v1/attachments/articles/{article_id}` | List attachments for article | Yes |
| `GET` | `/api/v1/attachments/{attachment_id}/download` | Download an attachment | Yes |
| `DELETE` | `/api/v1/attachments/{attachment_id}` | Delete an attachment | Yes |

### Approvals

Article review workflow — queue of pending articles for reviewer approval or rejection.

![Approvals API](./screenshots/swagger/swagger-11-approval-workflow.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/approvals/queue` | List articles pending review | Reviewer+ |
| `POST` | `/api/v1/approvals/{article_id}/review` | Approve or reject an article with optional comments | Reviewer+ |
| `GET` | `/api/v1/approvals/article/{article_id}` | Get approval history for an article | Yes |

### Search

Full-text article search with filters and title autocomplete suggestions.

![Search API](./screenshots/swagger/swagger-12-search.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/search/` | Full-text search across articles | Optional |
| `GET` | `/api/v1/search/suggestions` | Title autocomplete suggestions | Optional |

### Analytics

Reporting and statistics — dashboard metrics, top articles, category distribution, user activity.

![Analytics API](./screenshots/swagger/swagger-13-analytics.png)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/analytics/dashboard` | System-wide stats (article counts, user counts) | Admin |
| `GET` | `/api/v1/analytics/top-articles` | Top N articles by view count with ratings | Yes |
| `GET` | `/api/v1/analytics/categories` | Article count per category | Yes |
| `GET` | `/api/v1/analytics/user-activity` | Most active users by articles and comments | Admin |

## How to Authenticate in Swagger

1. Copy your access token from a successful `POST /api/v1/auth/login` response.
2. Click the **Authorize** button in Swagger UI.
3. Enter `<your_access_token>` in the Bearer value field.
4. Click **Authorize** → **Close**.

![Swagger Auth Dialog](./screenshots/swagger/swagger-auth-dialog.png)

![Swagger Authorized](./screenshots/swagger/swagger-authorized.png)

## Scripts Reference

Run these from the project root after `npm install`:

| Command | Description |
|---------|-------------|
| `npm run seed` | Seed demo users and sample content into the database |
| `npm run capture` | Take screenshots of all frontend pages and Swagger UI |
| `npm run generate-readme` | Generate this README from screenshots and project structure |
| `npm run setup` | Run seed + capture + generate-readme in sequence |

---

_This README was generated automatically by `generate-readme.js`. Do not edit manually — run `npm run generate-readme` to regenerate._