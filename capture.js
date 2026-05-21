/**
 * capture.js
 * Takes full-page screenshots of every frontend page and Swagger UI endpoint group.
 * Saves to ./screenshots/ and ./screenshots/swagger/.
 *
 * Usage: node capture.js
 * Requires: npm install  (puppeteer, dotenv)
 */

require('dotenv').config();
const puppeteer = require('puppeteer');
const path      = require('path');
const fs        = require('fs');

const BASE_URL   = `http://localhost:${process.env.VITE_PORT || 5173}`;
const BACKEND    = process.env.BACKEND_URL  || 'http://localhost:8080';
const SWAGGER    = process.env.SWAGGER_URL  || 'http://localhost:8080/docs';

const ADMIN_EMAIL    = process.env.DEMO_ADMIN_EMAIL    || 'demo_admin@project.local';
const ADMIN_PASSWORD = process.env.DEMO_ADMIN_PASSWORD || 'DemoAdmin@123';

const OUT_DIR     = path.join(__dirname, 'screenshots');
const SWAGGER_DIR = path.join(OUT_DIR, 'swagger');

// ── Helpers ──────────────────────────────────────────────────────────────────

function ensureDirs() {
  [OUT_DIR, SWAGGER_DIR].forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });
}

async function screenshot(page, filepath, waitMs = 800) {
  await page.waitForNetworkIdle({ idleTime: 500 }).catch(() => {});
  await new Promise(r => setTimeout(r, waitMs));
  await page.screenshot({ path: filepath, fullPage: true });
  console.log(`  ✓  ${path.relative(__dirname, filepath)}`);
}

// ── Login ─────────────────────────────────────────────────────────────────────

async function login(page) {
  console.log('\n── Logging in as admin ──────────────────────────');
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForSelector('input[type="email"]', { timeout: 20000 });
  await new Promise(r => setTimeout(r, 500));
  await page.type('input[type="email"]', ADMIN_EMAIL, { delay: 50 });
  await page.type('input[type="password"]', ADMIN_PASSWORD, { delay: 50 });
  // Click submit and wait for URL to change away from /login
  await Promise.all([
    page.waitForFunction(() => !window.location.pathname.includes('/login'), { timeout: 30000 }),
    page.click('button[type="submit"]'),
  ]);
  await new Promise(r => setTimeout(r, 1000));
  console.log(`  ✓  Logged in as ${ADMIN_EMAIL}`);
}

// ── Discover a real article ID ───────────────────────────────────────────────

async function getFirstArticleId() {
  try {
    const res  = await fetch(`${BACKEND}/api/v1/articles/?per_page=1`);
    const json = await res.json();
    return json.data?.[0]?.id || 1;
  } catch {
    return 1;
  }
}

// ── Frontend routes ───────────────────────────────────────────────────────────
//
// Extracted from frontend/src/App.jsx
// Format: { file, url, waitMs, note }

async function buildRoutes(articleId) {
  return [
    { file: '01-login.png',              url: '/login',                    waitMs: 600,  note: 'Login page'           },
    { file: '02-register.png',           url: '/register',                 waitMs: 600,  note: 'Register page'        },
    { file: '03-dashboard.png',          url: '/',                         waitMs: 1200, note: 'Overview dashboard'   },
    { file: '04-articles.png',           url: '/articles',                 waitMs: 1000, note: 'Article list'         },
    { file: '05-article-detail.png',     url: `/articles/${articleId}`,    waitMs: 1200, note: 'Article detail'       },
    { file: '06-article-new.png',        url: '/articles/new',             waitMs: 800,  note: 'New article form'     },
    { file: '07-article-edit.png',       url: `/articles/${articleId}/edit`, waitMs: 1000, note: 'Edit article form'  },
    { file: '08-search.png',             url: '/search',                   waitMs: 800,  note: 'Search (empty)'       },
    { file: '09-search-results.png',     url: '/search?q=guide',           waitMs: 1200, note: 'Search results'       },
    { file: '10-bookmarks.png',          url: '/bookmarks',                waitMs: 1000, note: 'Bookmarks'            },
    { file: '11-review-queue.png',       url: '/approvals',                waitMs: 1000, note: 'Approval queue'       },
    { file: '12-categories.png',         url: '/categories',               waitMs: 1000, note: 'Categories'           },
    { file: '13-tags.png',               url: '/tags',                     waitMs: 1000, note: 'Tags'                 },
    { file: '14-users.png',              url: '/users',                    waitMs: 1000, note: 'User management'      },
    { file: '15-analytics.png',          url: '/analytics',                waitMs: 1200, note: 'Analytics dashboard'  },
  ];
}

// ── Swagger UI ────────────────────────────────────────────────────────────────
//
// Tag names exactly as defined in the FastAPI router files.

const SWAGGER_GROUPS = [
  { tag: 'Authentication',    file: 'swagger-02-authentication.png'    },
  { tag: 'Users',             file: 'swagger-03-users.png'             },
  { tag: 'Articles',          file: 'swagger-04-articles.png'          },
  { tag: 'Categories',        file: 'swagger-05-categories.png'        },
  { tag: 'Tags',              file: 'swagger-06-tags.png'              },
  { tag: 'Comments',          file: 'swagger-07-comments.png'          },
  { tag: 'Ratings',           file: 'swagger-08-ratings.png'           },
  { tag: 'Bookmarks',         file: 'swagger-09-bookmarks.png'         },
  { tag: 'Attachments',       file: 'swagger-10-attachments.png'       },
  { tag: 'Approval Workflow', file: 'swagger-11-approval-workflow.png' },
  { tag: 'Search',            file: 'swagger-12-search.png'            },
  { tag: 'Analytics',         file: 'swagger-13-analytics.png'         },
];

async function captureSwagger(browser) {
  console.log('\n── Swagger UI ───────────────────────────────────');
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

  // Navigate and wait for Swagger JS to fully render
  await page.goto(SWAGGER, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 3500));

  // 1 — Overview (all collapsed)
  await screenshot(page, path.join(SWAGGER_DIR, 'swagger-01-overview.png'), 500);

  // 2 — Authorize first so expanded sections show "try it out" is available
  let token = '';
  try {
    const tokenRes = await fetch(`${BACKEND}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    });
    const tokenData = await tokenRes.json();
    token = tokenData.access_token || '';
  } catch (err) {
    console.log(`  ⚠  Could not fetch JWT token: ${err.message}`);
  }

  // Show the Authorize dialog
  try {
    const authBtn = await page.$('.btn.authorize');
    if (authBtn) {
      await authBtn.click();
      await new Promise(r => setTimeout(r, 800));
      const tokenInput = await page.$('.auth-container input[type="text"]');
      if (tokenInput && token) {
        await tokenInput.click({ clickCount: 3 });
        await tokenInput.type(token, { delay: 5 });
      }
      await screenshot(page, path.join(SWAGGER_DIR, 'swagger-auth-dialog.png'), 400);

      const authorizeBtn = await page.$('.auth-btn-wrapper .authorize');
      if (authorizeBtn) {
        await authorizeBtn.click();
        await new Promise(r => setTimeout(r, 600));
        const closeBtn = await page.$('.auth-container .btn-done, .dialog-ux .btn-done');
        if (closeBtn) await closeBtn.click();
        await new Promise(r => setTimeout(r, 600));
        await screenshot(page, path.join(SWAGGER_DIR, 'swagger-authorized.png'), 400);
      }
    }
  } catch (err) {
    console.log(`  ⚠  Swagger auth dialog: ${err.message}`);
  }

  // 3 — One screenshot per tag group
  for (const { tag, file } of SWAGGER_GROUPS) {
    try {
      // Close all open opblocks first
      await page.evaluate(() => {
        document.querySelectorAll('.opblock.is-open .opblock-summary').forEach(el => el.click());
      }).catch(() => {});

      // First collapse all tag sections to reset
      await page.evaluate(() => {
        document.querySelectorAll('.opblock-tag-section.is-open h3 button, .opblock-tag[aria-expanded="true"]').forEach(el => {
          try { el.click(); } catch(e) {}
        });
      }).catch(() => {});
      await new Promise(r => setTimeout(r, 400));

      // Find the tag section by matching text content
      const expanded = await page.evaluate((tagName) => {
        // Swagger renders tag headers as <h3> or <div> inside .opblock-tag-section
        const buttons = document.querySelectorAll('.opblock-tag-section h3 button, .opblock-tag');
        for (const btn of buttons) {
          const txt = btn.textContent.trim().replace(/\s+/g, ' ');
          if (txt.startsWith(tagName)) {
            btn.click();
            return true;
          }
        }
        // Also try aria-label
        const withAria = document.querySelector(`[data-tag="${tagName}"]`);
        if (withAria) { withAria.click(); return true; }
        return false;
      }, tag);

      if (!expanded) {
        console.log(`  ⚠  Tag section not found: "${tag}" — skipping`);
        continue;
      }

      await new Promise(r => setTimeout(r, 1000));
      await screenshot(page, path.join(SWAGGER_DIR, file), 600);
    } catch (err) {
      console.log(`  ✗  Failed to capture tag "${tag}": ${err.message}`);
    }
  }

  await page.close();
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('📸 EKBMS — Screenshot Capture');
  console.log('─'.repeat(50));
  ensureDirs();

  const articleId = await getFirstArticleId();
  console.log(`  ℹ  Using article id=${articleId} for detail/edit routes`);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

  const saved   = [];
  const failed  = [];

  try {
    // ── Login to get session ──
    await login(page);

    // Take screenshots of login/register without auth first
    const loginPage = await browser.newPage();
    await loginPage.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
    await loginPage.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));
    await loginPage.screenshot({ path: path.join(OUT_DIR, '01-login.png'), fullPage: true });
    console.log(`  ✓  screenshots/01-login.png`);
    saved.push('01-login.png');

    await loginPage.goto(`${BASE_URL}/register`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 600));
    await loginPage.screenshot({ path: path.join(OUT_DIR, '02-register.png'), fullPage: true });
    console.log(`  ✓  screenshots/02-register.png`);
    saved.push('02-register.png');
    await loginPage.close();

    // ── Authenticated routes ──
    console.log('\n── Frontend Pages ───────────────────────────────');
    const routes = await buildRoutes(articleId);

    for (const route of routes) {
      if (route.file === '01-login.png' || route.file === '02-register.png') continue; // already done
      try {
        await page.goto(`${BASE_URL}${route.url}`, { waitUntil: 'networkidle2', timeout: 20000 });
        await screenshot(page, path.join(OUT_DIR, route.file), route.waitMs);
        saved.push(route.file);
      } catch (err) {
        console.log(`  ✗  ${route.file} (${route.url}): ${err.message}`);
        failed.push({ file: route.file, reason: err.message });
      }
    }

    // ── Swagger UI ──
    await captureSwagger(browser);
    const swaggerFiles = fs.readdirSync(SWAGGER_DIR).filter(f => f.endsWith('.png'));
    saved.push(...swaggerFiles.map(f => `swagger/${f}`));

  } finally {
    await browser.close();
  }

  // ── Report ──
  console.log('\n' + '─'.repeat(50));
  console.log(`✅ Screenshots saved: ${saved.length}`);
  if (failed.length > 0) {
    console.log(`⚠  Failed: ${failed.length}`);
    failed.forEach(f => console.log(`   ✗ ${f.file} — ${f.reason}`));
  }
  console.log(`\nOutput directory: ${OUT_DIR}`);
}

main().catch(err => {
  console.error('✗ Capture failed:', err.message);
  process.exit(1);
});
