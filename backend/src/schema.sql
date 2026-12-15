CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS github_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    github_user_id INTEGER NOT NULL UNIQUE,
    username TEXT NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    include_private_repos INTEGER NOT NULL DEFAULT 0 CHECK (include_private_repos IN (0, 1)),
    encrypted_access_token TEXT NOT NULL,
    token_scope TEXT,
    connected_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS annual_recaps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recap_year INTEGER NOT NULL,
    payload_json TEXT NOT NULL,
    generated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, recap_year)
);

CREATE TABLE IF NOT EXISTS repositories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    github_account_id INTEGER NOT NULL REFERENCES github_accounts(id) ON DELETE CASCADE,
    recap_year INTEGER NOT NULL,
    name TEXT NOT NULL,
    full_name TEXT NOT NULL,
    primary_language TEXT,
    is_private INTEGER NOT NULL DEFAULT 0 CHECK (is_private IN (0, 1)),
    commit_count INTEGER NOT NULL DEFAULT 0,
    pull_request_count INTEGER NOT NULL DEFAULT 0,
    star_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS commit_activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recap_id INTEGER NOT NULL REFERENCES annual_recaps(id) ON DELETE CASCADE,
    month_label TEXT NOT NULL,
    commit_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS contribution_summaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recap_id INTEGER NOT NULL REFERENCES annual_recaps(id) ON DELETE CASCADE,
    total_contributions INTEGER NOT NULL DEFAULT 0,
    active_days INTEGER NOT NULL DEFAULT 0,
    longest_streak_days INTEGER,
    peak_month TEXT,
    peak_weekday TEXT
);

CREATE TABLE IF NOT EXISTS pull_request_activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recap_id INTEGER NOT NULL REFERENCES annual_recaps(id) ON DELETE CASCADE,
    total_prs INTEGER NOT NULL DEFAULT 0,
    open_source_prs INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS issue_activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recap_id INTEGER NOT NULL REFERENCES annual_recaps(id) ON DELETE CASCADE,
    total_issues_opened INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS language_statistics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recap_id INTEGER NOT NULL REFERENCES annual_recaps(id) ON DELETE CASCADE,
    language_name TEXT NOT NULL,
    bytes INTEGER NOT NULL DEFAULT 0,
    percentage REAL NOT NULL DEFAULT 0,
    repo_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS developer_personalities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recap_id INTEGER NOT NULL REFERENCES annual_recaps(id) ON DELETE CASCADE,
    primary_archetype TEXT NOT NULL,
    secondary_archetype TEXT,
    title TEXT NOT NULL,
    rationale TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recap_id INTEGER NOT NULL REFERENCES annual_recaps(id) ON DELETE CASCADE,
    achievement_code TEXT NOT NULL,
    name TEXT NOT NULL,
    unlocked INTEGER NOT NULL DEFAULT 0 CHECK (unlocked IN (0, 1)),
    progress_label TEXT NOT NULL,
    unlocked_at TEXT
);

CREATE TABLE IF NOT EXISTS share_cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recap_id INTEGER NOT NULL REFERENCES annual_recaps(id) ON DELETE CASCADE,
    public_slug TEXT NOT NULL UNIQUE,
    show_username INTEGER NOT NULL DEFAULT 0 CHECK (show_username IN (0, 1)),
    consent_granted INTEGER NOT NULL DEFAULT 0 CHECK (consent_granted IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
