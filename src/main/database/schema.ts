import type Database from "better-sqlite3";

export function applySchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      region TEXT NOT NULL,
      reputation INTEGER NOT NULL,
      budget INTEGER NOT NULL,
      morale REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      age INTEGER NOT NULL,
      nationality TEXT NOT NULL,
      mechanics REAL NOT NULL,
      macro REAL NOT NULL,
      heroPool INTEGER NOT NULL,
      morale REAL NOT NULL,
      potential REAL NOT NULL,
      salary INTEGER NOT NULL,
      teamId INTEGER,
      FOREIGN KEY(teamId) REFERENCES teams(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS heroes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL,
      metaScore REAL NOT NULL,
      difficulty INTEGER NOT NULL,
      imageUrl TEXT
    );

    CREATE TABLE IF NOT EXISTS game_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      currentDay INTEGER NOT NULL,
      currentSeason TEXT NOT NULL,
      currentWeek INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      homeTeamId INTEGER NOT NULL,
      awayTeamId INTEGER NOT NULL,
      winnerTeamId INTEGER NOT NULL,
      homeScore INTEGER NOT NULL,
      awayScore INTEGER NOT NULL,
      durationMinutes INTEGER NOT NULL,
      matchDate TEXT NOT NULL,
      draftScoreHome REAL NOT NULL,
      draftScoreAway REAL NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(homeTeamId) REFERENCES teams(id),
      FOREIGN KEY(awayTeamId) REFERENCES teams(id),
      FOREIGN KEY(winnerTeamId) REFERENCES teams(id)
    );

    CREATE TABLE IF NOT EXISTS match_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      matchId INTEGER NOT NULL,
      minute REAL NOT NULL,
      eventType TEXT NOT NULL,
      description TEXT NOT NULL,
      teamId INTEGER,
      FOREIGN KEY(matchId) REFERENCES matches(id) ON DELETE CASCADE,
      FOREIGN KEY(teamId) REFERENCES teams(id)
    );

    CREATE TABLE IF NOT EXISTS drafts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      matchId INTEGER NOT NULL,
      teamId INTEGER NOT NULL,
      heroId INTEGER NOT NULL,
      pickOrder INTEGER NOT NULL,
      isBan INTEGER NOT NULL,
      FOREIGN KEY(matchId) REFERENCES matches(id) ON DELETE CASCADE,
      FOREIGN KEY(teamId) REFERENCES teams(id),
      FOREIGN KEY(heroId) REFERENCES heroes(id)
    );

    CREATE TABLE IF NOT EXISTS league_seasons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      seasonNumber INTEGER NOT NULL,
      currentWeek INTEGER NOT NULL,
      status TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS league_fixtures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      seasonId INTEGER NOT NULL,
      week INTEGER NOT NULL,
      homeTeamId INTEGER NOT NULL,
      awayTeamId INTEGER NOT NULL,
      matchId INTEGER,
      status TEXT NOT NULL,
      FOREIGN KEY(seasonId) REFERENCES league_seasons(id) ON DELETE CASCADE,
      FOREIGN KEY(homeTeamId) REFERENCES teams(id),
      FOREIGN KEY(awayTeamId) REFERENCES teams(id),
      FOREIGN KEY(matchId) REFERENCES matches(id)
    );

    CREATE TABLE IF NOT EXISTS league_standings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      seasonId INTEGER NOT NULL,
      teamId INTEGER NOT NULL,
      played INTEGER NOT NULL DEFAULT 0,
      wins INTEGER NOT NULL DEFAULT 0,
      losses INTEGER NOT NULL DEFAULT 0,
      points INTEGER NOT NULL DEFAULT 0,
      UNIQUE(seasonId, teamId),
      FOREIGN KEY(seasonId) REFERENCES league_seasons(id) ON DELETE CASCADE,
      FOREIGN KEY(teamId) REFERENCES teams(id)
    );

    CREATE TABLE IF NOT EXISTS inbox_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL,
      isRead INTEGER NOT NULL DEFAULT 0,
      createdDay INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transfers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      playerId INTEGER NOT NULL,
      fromTeamId INTEGER,
      toTeamId INTEGER NOT NULL,
      transferFee INTEGER NOT NULL,
      salary INTEGER NOT NULL,
      status TEXT NOT NULL,
      createdDay INTEGER NOT NULL,
      FOREIGN KEY(playerId) REFERENCES players(id),
      FOREIGN KEY(fromTeamId) REFERENCES teams(id),
      FOREIGN KEY(toTeamId) REFERENCES teams(id)
    );

    CREATE TABLE IF NOT EXISTS draft_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      homeTeamId INTEGER NOT NULL,
      awayTeamId INTEGER NOT NULL,
      status TEXT NOT NULL,
      currentTurn INTEGER NOT NULL,
      maxTurns INTEGER NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY(homeTeamId) REFERENCES teams(id),
      FOREIGN KEY(awayTeamId) REFERENCES teams(id)
    );

    CREATE TABLE IF NOT EXISTS draft_session_actions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sessionId INTEGER NOT NULL,
      actionType TEXT NOT NULL,
      teamId INTEGER NOT NULL,
      teamSide TEXT NOT NULL,
      heroId INTEGER NOT NULL,
      turnNumber INTEGER NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(sessionId) REFERENCES draft_sessions(id) ON DELETE CASCADE,
      FOREIGN KEY(teamId) REFERENCES teams(id),
      FOREIGN KEY(heroId) REFERENCES heroes(id)
    );

    CREATE TABLE IF NOT EXISTS player_form_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      playerId INTEGER NOT NULL,
      matchId INTEGER NOT NULL,
      rating REAL NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(playerId) REFERENCES players(id) ON DELETE CASCADE,
      FOREIGN KEY(matchId) REFERENCES matches(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_players_teamId ON players(teamId);
    CREATE INDEX IF NOT EXISTS idx_matches_homeTeamId ON matches(homeTeamId);
    CREATE INDEX IF NOT EXISTS idx_matches_awayTeamId ON matches(awayTeamId);
    CREATE INDEX IF NOT EXISTS idx_match_events_matchId ON match_events(matchId);
    CREATE INDEX IF NOT EXISTS idx_drafts_matchId ON drafts(matchId);
    CREATE INDEX IF NOT EXISTS idx_league_fixtures_seasonId_week ON league_fixtures(seasonId, week);
    CREATE INDEX IF NOT EXISTS idx_league_standings_seasonId_points ON league_standings(seasonId, points DESC);
    CREATE INDEX IF NOT EXISTS idx_inbox_messages_isRead ON inbox_messages(isRead);
    CREATE INDEX IF NOT EXISTS idx_transfers_playerId ON transfers(playerId);
    CREATE INDEX IF NOT EXISTS idx_draft_sessions_status ON draft_sessions(status);
    CREATE INDEX IF NOT EXISTS idx_draft_actions_session_turn ON draft_session_actions(sessionId, turnNumber);
    CREATE INDEX IF NOT EXISTS idx_player_form_history_playerId ON player_form_history(playerId);
  `);

  const columns = db
    .prepare("PRAGMA table_info(league_standings)")
    .all() as Array<{ name: string }>;
  const hasForm = columns.some((column) => column.name === "form");
  if (!hasForm) {
    db.exec(
      "ALTER TABLE league_standings ADD COLUMN form TEXT NOT NULL DEFAULT '[]'"
    );
  }

  const heroColumns = db
    .prepare("PRAGMA table_info(heroes)")
    .all() as Array<{ name: string }>;
  const hasImageUrl = heroColumns.some((column) => column.name === "imageUrl");
  if (!hasImageUrl) {
    db.exec("ALTER TABLE heroes ADD COLUMN imageUrl TEXT");
  }
}
