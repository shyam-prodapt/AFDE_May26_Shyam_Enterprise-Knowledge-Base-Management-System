-- =============================================================================
-- Enterprise Knowledge Base Management System — Database Init Script
-- Run this ONCE to create the schema before starting the application.
-- SQLAlchemy's create_all() will also create tables on first startup,
-- but this script can be used for a clean manual setup.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS ekbms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ekbms;

-- Optional: create a dedicated DB user
-- CREATE USER IF NOT EXISTS 'ekbms_user'@'%' IDENTIFIED BY 'your_db_password';
-- GRANT ALL PRIVILEGES ON ekbms.* TO 'ekbms_user'@'%';
-- FLUSH PRIVILEGES;

-- ── Roles ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS roles (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        ENUM('admin','author','reviewer','employee') UNIQUE NOT NULL,
    description VARCHAR(255)
);

INSERT IGNORE INTO roles (name, description) VALUES
    ('admin',    'Full system access'),
    ('author',   'Create and manage content'),
    ('reviewer', 'Review and approve articles'),
    ('employee', 'Read-only access to published articles');

-- ── Users ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100)  NOT NULL,
    email           VARCHAR(255)  NOT NULL UNIQUE,
    hashed_password VARCHAR(255)  NOT NULL,
    role_id         INT           NOT NULL,
    is_active       TINYINT(1)    NOT NULL DEFAULT 1,
    created_at      DATETIME(6)   DEFAULT CURRENT_TIMESTAMP(6),
    updated_at      DATETIME(6)   ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- ── Categories ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(500),
    parent_id   INT NULL,
    created_at  DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_category_parent FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
);

INSERT IGNORE INTO categories (name, description) VALUES
    ('HR Policies',        'Human resources policies and procedures'),
    ('IT Support',         'Technical troubleshooting and IT guides'),
    ('Infrastructure',     'Infrastructure and DevOps documentation'),
    ('Training Materials', 'Employee training and learning resources'),
    ('Finance',            'Finance and accounting guidelines'),
    ('Operations',         'Operational procedures and SOPs');

-- ── Tags ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tags (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(50) NOT NULL UNIQUE,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6)
);

-- ── Articles ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS articles (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(300) NOT NULL,
    description VARCHAR(1000),
    content     LONGTEXT      NOT NULL,
    category_id INT NULL,
    author_id   INT           NOT NULL,
    status      ENUM('draft','pending_approval','approved','rejected','archived') NOT NULL DEFAULT 'draft',
    view_count  INT           NOT NULL DEFAULT 0,
    published_at DATETIME(6)  NULL,
    created_at  DATETIME(6)  DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6)  ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_article_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    CONSTRAINT fk_article_author   FOREIGN KEY (author_id)   REFERENCES users(id),
    FULLTEXT INDEX ix_articles_title_fulltext (title)
);

-- ── Article Tags (junction) ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS article_tags (
    article_id INT NOT NULL,
    tag_id     INT NOT NULL,
    PRIMARY KEY (article_id, tag_id),
    CONSTRAINT fk_at_article FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    CONSTRAINT fk_at_tag     FOREIGN KEY (tag_id)     REFERENCES tags(id)     ON DELETE CASCADE
);

-- ── Article Versions ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS article_versions (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    article_id     INT           NOT NULL,
    version_number INT           NOT NULL,
    title          VARCHAR(300)  NOT NULL,
    content        LONGTEXT      NOT NULL,
    description    VARCHAR(1000),
    changed_by     INT           NOT NULL,
    created_at     DATETIME(6)  DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_av_article    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    CONSTRAINT fk_av_changed_by FOREIGN KEY (changed_by) REFERENCES users(id)
);

-- ── Attachments ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attachments (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    original_filename VARCHAR(255) NOT NULL,
    stored_filename   VARCHAR(255) NOT NULL UNIQUE,
    file_path         VARCHAR(500) NOT NULL,
    file_size         BIGINT       NOT NULL,
    file_type         VARCHAR(50)  NOT NULL,
    mime_type         VARCHAR(100),
    article_id        INT          NOT NULL,
    uploaded_by       INT          NOT NULL,
    created_at        DATETIME(6)  DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_att_article     FOREIGN KEY (article_id)  REFERENCES articles(id) ON DELETE CASCADE,
    CONSTRAINT fk_att_uploaded_by FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- ── Comments ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS comments (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    content    TEXT NOT NULL,
    user_id    INT  NOT NULL,
    article_id INT  NOT NULL,
    parent_id  INT  NULL,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_comment_user    FOREIGN KEY (user_id)    REFERENCES users(id),
    CONSTRAINT fk_comment_article FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    CONSTRAINT fk_comment_parent  FOREIGN KEY (parent_id)  REFERENCES comments(id) ON DELETE CASCADE
);

-- ── Ratings ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ratings (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    score      TINYINT NOT NULL CHECK (score BETWEEN 1 AND 5),
    user_id    INT     NOT NULL,
    article_id INT     NOT NULL,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) ON UPDATE CURRENT_TIMESTAMP(6),
    UNIQUE KEY uq_user_article_rating (user_id, article_id),
    CONSTRAINT fk_rating_user    FOREIGN KEY (user_id)    REFERENCES users(id),
    CONSTRAINT fk_rating_article FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- ── Bookmarks ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookmarks (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    article_id INT NOT NULL,
    created_at DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    UNIQUE KEY uq_user_article_bookmark (user_id, article_id),
    CONSTRAINT fk_bm_user    FOREIGN KEY (user_id)    REFERENCES users(id),
    CONSTRAINT fk_bm_article FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- ── Approval Workflows ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS approval_workflows (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    article_id  INT  NOT NULL,
    reviewer_id INT  NULL,
    status      ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
    comments    TEXT,
    reviewed_at DATETIME(6) NULL,
    created_at  DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_aw_article  FOREIGN KEY (article_id)  REFERENCES articles(id) ON DELETE CASCADE,
    CONSTRAINT fk_aw_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE SET NULL
);
