import type Database from "better-sqlite3";
import type { HeroRole, PlayerRole, WorldMutationResponse } from "../../shared/api";

interface TeamSeed {
  name: string;
  region: string;
  reputation: number;
  budget: number;
  morale: number;
}

interface HeroSeed {
  name: string;
  role: HeroRole;
  metaScore: number;
  difficulty: number;
  imageUrl: string;
}

const heroCatalog: Array<{ name: string; role: HeroRole }> = [
  { name: "Aamon", role: "Assassin" },
  { name: "Akai", role: "Tank" },
  { name: "Aldous", role: "Fighter" },
  { name: "Alice", role: "Mage" },
  { name: "Alpha", role: "Fighter" },
  { name: "Alucard", role: "Fighter" },
  { name: "Angela", role: "Support" },
  { name: "Argus", role: "Fighter" },
  { name: "Arlott", role: "Fighter" },
  { name: "Atlas", role: "Tank" },
  { name: "Aulus", role: "Fighter" },
  { name: "Aurora", role: "Mage" },
  { name: "Badang", role: "Fighter" },
  { name: "Balmond", role: "Fighter" },
  { name: "Bane", role: "Fighter" },
  { name: "Barats", role: "Tank" },
  { name: "Baxia", role: "Tank" },
  { name: "Beatrix", role: "Marksman" },
  { name: "Belerick", role: "Tank" },
  { name: "Benedetta", role: "Assassin" },
  { name: "Brody", role: "Marksman" },
  { name: "Bruno", role: "Marksman" },
  { name: "Carmilla", role: "Support" },
  { name: "Cecilion", role: "Mage" },
  { name: "Chang'e", role: "Mage" },
  { name: "Chip", role: "Support" },
  { name: "Chou", role: "Fighter" },
  { name: "Cici", role: "Fighter" },
  { name: "Claude", role: "Marksman" },
  { name: "Clint", role: "Marksman" },
  { name: "Cyclops", role: "Mage" },
  { name: "Diggie", role: "Support" },
  { name: "Dyrroth", role: "Fighter" },
  { name: "Edith", role: "Tank" },
  { name: "Esmeralda", role: "Tank" },
  { name: "Estes", role: "Support" },
  { name: "Eudora", role: "Mage" },
  { name: "Fanny", role: "Assassin" },
  { name: "Faramis", role: "Support" },
  { name: "Floryn", role: "Support" },
  { name: "Franco", role: "Tank" },
  { name: "Fredrinn", role: "Fighter" },
  { name: "Freya", role: "Fighter" },
  { name: "Gatotkaca", role: "Tank" },
  { name: "Gloo", role: "Tank" },
  { name: "Gord", role: "Mage" },
  { name: "Granger", role: "Marksman" },
  { name: "Grock", role: "Tank" },
  { name: "Guinevere", role: "Fighter" },
  { name: "Gusion", role: "Assassin" },
  { name: "Hanabi", role: "Marksman" },
  { name: "Hanzo", role: "Assassin" },
  { name: "Harith", role: "Mage" },
  { name: "Harley", role: "Mage" },
  { name: "Hayabusa", role: "Assassin" },
  { name: "Helcurt", role: "Assassin" },
  { name: "Hilda", role: "Fighter" },
  { name: "Hylos", role: "Tank" },
  { name: "Irithel", role: "Marksman" },
  { name: "Ixia", role: "Marksman" },
  { name: "Jawhead", role: "Fighter" },
  { name: "Johnson", role: "Tank" },
  { name: "Joy", role: "Assassin" },
  { name: "Julian", role: "Assassin" },
  { name: "Kadita", role: "Mage" },
  { name: "Kagura", role: "Mage" },
  { name: "Kaja", role: "Support" },
  { name: "Kalea", role: "Support" },
  { name: "Karina", role: "Assassin" },
  { name: "Karrie", role: "Marksman" },
  { name: "Khaleed", role: "Fighter" },
  { name: "Khufra", role: "Tank" },
  { name: "Kimmy", role: "Marksman" },
  { name: "Lancelot", role: "Assassin" },
  { name: "Lapu-Lapu", role: "Fighter" },
  { name: "Layla", role: "Marksman" },
  { name: "Leomord", role: "Fighter" },
  { name: "Lesley", role: "Marksman" },
  { name: "Ling", role: "Assassin" },
  { name: "Lolita", role: "Support" },
  { name: "Lukas", role: "Fighter" },
  { name: "Lunox", role: "Mage" },
  { name: "Luo Yi", role: "Mage" },
  { name: "Lylia", role: "Mage" },
  { name: "Marcel", role: "Support" },
  { name: "Martis", role: "Fighter" },
  { name: "Masha", role: "Fighter" },
  { name: "Mathilda", role: "Support" },
  { name: "Melissa", role: "Marksman" },
  { name: "Minotaur", role: "Tank" },
  { name: "Minsitthar", role: "Fighter" },
  { name: "Miya", role: "Marksman" },
  { name: "Moskov", role: "Marksman" },
  { name: "Nana", role: "Mage" },
  { name: "Natalia", role: "Assassin" },
  { name: "Natan", role: "Marksman" },
  { name: "Nolan", role: "Assassin" },
  { name: "Novaria", role: "Mage" },
  { name: "Obsidia", role: "Marksman" },
  { name: "Odette", role: "Mage" },
  { name: "Paquito", role: "Fighter" },
  { name: "Pharsa", role: "Mage" },
  { name: "Phoveus", role: "Fighter" },
  { name: "Popol and Kupa", role: "Marksman" },
  { name: "Rafaela", role: "Support" },
  { name: "Roger", role: "Fighter" },
  { name: "Ruby", role: "Fighter" },
  { name: "Saber", role: "Assassin" },
  { name: "Selena", role: "Assassin" },
  { name: "Silvanna", role: "Fighter" },
  { name: "Sora", role: "Fighter" },
  { name: "Sun", role: "Fighter" },
  { name: "Suyou", role: "Fighter" },
  { name: "Terizla", role: "Fighter" },
  { name: "Thamuz", role: "Fighter" },
  { name: "Tigreal", role: "Tank" },
  { name: "Uranus", role: "Tank" },
  { name: "Vale", role: "Mage" },
  { name: "Valentina", role: "Mage" },
  { name: "Valir", role: "Mage" },
  { name: "Vexana", role: "Mage" },
  { name: "Wanwan", role: "Marksman" },
  { name: "X.Borg", role: "Fighter" },
  { name: "Yi Sun-shin", role: "Assassin" },
  { name: "Yin", role: "Fighter" },
  { name: "Yu Zhong", role: "Fighter" },
  { name: "Zhask", role: "Mage" },
  { name: "Zetian", role: "Mage" },
  { name: "Zilong", role: "Fighter" }
];

const roles: PlayerRole[] = ["EXP", "Jungle", "Mid", "Gold", "Roam"];
const firstNames = [
  "Aiden", "Ryu", "Kai", "Noah", "Rey", "Zane", "Liam", "Ezra", "Mika", "Iori",
  "Jin", "Tariq", "Arif", "Leon", "Kyo", "Sora", "Izan", "Raf", "Nico", "Yuki"
];
const lastNames = [
  "Storm", "Blaze", "Vortex", "Pulse", "Frost", "Drake", "Vale", "Nova", "Rider", "Hawk",
  "Raven", "Knight", "Specter", "Shine", "Phantom", "River", "Stone", "Crest", "Edge", "Fox"
];
const nationalities = [
  "Malaysia", "Indonesia", "Philippines", "Singapore", "Thailand", "Vietnam", "Myanmar", "Brunei"
];

const teamSeeds: TeamSeed[] = [
  { name: "Mythical Phoenix", region: "MY", reputation: 72, budget: 550000, morale: 70 },
  { name: "Aurora Titans", region: "ID", reputation: 74, budget: 620000, morale: 69 },
  { name: "Lunar Strikers", region: "PH", reputation: 68, budget: 510000, morale: 66 },
  { name: "Crimson Echo", region: "SG", reputation: 71, budget: 540000, morale: 68 },
  { name: "Iron Comets", region: "TH", reputation: 65, budget: 460000, morale: 64 },
  { name: "Nebula Wolves", region: "VN", reputation: 69, budget: 520000, morale: 67 },
  { name: "Celestial Orbit", region: "MM", reputation: 63, budget: 440000, morale: 63 },
  { name: "Obsidian Vanguards", region: "BN", reputation: 66, budget: 480000, morale: 65 }
];

function getHeroImageUrl(heroName: string) {
  const encoded = encodeURIComponent(heroName);
  return `https://ui-avatars.com/api/?name=${encoded}&background=0f172a&color=38bdf8&size=128&bold=true`;
}

const heroSeeds: HeroSeed[] = heroCatalog.map((hero, index) => ({
  name: hero.name,
  role: hero.role,
  metaScore: 60 + (index % 36),
  difficulty: 2 + (index % 4),
  imageUrl: getHeroImageUrl(hero.name)
}));

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals = 1) {
  const value = Math.random() * (max - min) + min;
  return Number(value.toFixed(decimals));
}

function createPlayerName(index: number) {
  const first = firstNames[index % firstNames.length];
  const last = lastNames[Math.floor(index / firstNames.length) % lastNames.length];
  return `${first} ${last}`;
}

function clearWorld(db: Database.Database) {
  db.exec(`
    DELETE FROM league_fixtures;
    DELETE FROM league_standings;
    DELETE FROM league_seasons;
    DELETE FROM inbox_messages;
    DELETE FROM transfers;
    DELETE FROM match_events;
    DELETE FROM drafts;
    DELETE FROM matches;
    DELETE FROM players;
    DELETE FROM teams;
    DELETE FROM heroes;
    DELETE FROM game_state;
    DELETE FROM sqlite_sequence WHERE name IN (
      'players', 'teams', 'heroes',
      'matches', 'match_events', 'drafts',
      'league_seasons', 'league_fixtures', 'league_standings',
      'inbox_messages', 'transfers'
    );
  `);
}

export function seedWorld(
  db: Database.Database,
  options?: { forceReset?: boolean }
): WorldMutationResponse {
  if (options?.forceReset) {
    clearWorld(db);
  }

  const hasPlayers = db
    .prepare("SELECT COUNT(1) as count FROM players")
    .get() as { count: number };
  if (hasPlayers.count > 0 && !options?.forceReset) {
    const teamsCount = (db.prepare("SELECT COUNT(1) as count FROM teams").get() as { count: number }).count;
    const heroesCount = (db.prepare("SELECT COUNT(1) as count FROM heroes").get() as { count: number }).count;
    return {
      success: true,
      counts: { players: hasPlayers.count, teams: teamsCount, heroes: heroesCount },
      message: "World already seeded."
    };
  }

  const insertTeam = db.prepare(`
    INSERT INTO teams (name, region, reputation, budget, morale)
    VALUES (@name, @region, @reputation, @budget, @morale)
  `);
  const insertPlayer = db.prepare(`
    INSERT INTO players
    (name, role, age, nationality, mechanics, macro, heroPool, morale, potential, salary, teamId)
    VALUES
    (@name, @role, @age, @nationality, @mechanics, @macro, @heroPool, @morale, @potential, @salary, @teamId)
  `);
  const insertHero = db.prepare(`
    INSERT INTO heroes (name, role, metaScore, difficulty, imageUrl)
    VALUES (@name, @role, @metaScore, @difficulty, @imageUrl)
  `);
  const upsertGameState = db.prepare(`
    INSERT INTO game_state (id, currentDay, currentSeason, currentWeek)
    VALUES (1, @currentDay, @currentSeason, @currentWeek)
    ON CONFLICT(id) DO UPDATE SET
      currentDay = excluded.currentDay,
      currentSeason = excluded.currentSeason,
      currentWeek = excluded.currentWeek
  `);

  const transaction = db.transaction(() => {
    const teamIds: number[] = [];
    for (const team of teamSeeds) {
      const result = insertTeam.run(team);
      teamIds.push(Number(result.lastInsertRowid));
    }

    for (let i = 0; i < 100; i += 1) {
      const isUnsigned = i < 16;
      const player = {
        name: createPlayerName(i),
        role: roles[i % roles.length],
        age: randomInt(17, 25),
        nationality: nationalities[i % nationalities.length],
        mechanics: randomFloat(52, 83),
        macro: randomFloat(48, 81),
        heroPool: randomInt(4, 15),
        morale: randomFloat(45, 82),
        potential: randomFloat(60, 99),
        salary: randomInt(1200, 11500),
        teamId: isUnsigned ? null : teamIds[(i - 16) % teamIds.length]
      };
      insertPlayer.run(player);
    }

    for (const hero of heroSeeds) {
      insertHero.run(hero);
    }

    upsertGameState.run({
      currentDay: 1,
      currentSeason: "Season 1 - 2026",
      currentWeek: 1
    });
  });

  transaction();

  return {
    success: true,
    counts: {
      players: 100,
      teams: 8,
      heroes: 30
    },
    message: "World seeded successfully."
  };
}

export function ensureWorldSeeded(db: Database.Database) {
  seedWorld(db);
}

export function backfillHeroImages(db: Database.Database) {
  const update = db.prepare(
    "UPDATE heroes SET imageUrl = ? WHERE name = ? AND (imageUrl IS NULL OR imageUrl = '')"
  );
  const tx = db.transaction(() => {
    for (const hero of heroSeeds) {
      update.run(hero.imageUrl, hero.name);
    }
  });
  tx();
}

export function migrateLegacyHeroCatalog(db: Database.Database) {
  const legacy = db
    .prepare("SELECT COUNT(1) AS count FROM heroes WHERE name = 'Aether Knight'")
    .get() as { count: number };
  if (legacy.count === 0) return false;

  const tx = db.transaction(() => {
    // Remove hero-linked runtime data so FK constraints remain valid.
    db.exec(`
      DELETE FROM drafts;
      DELETE FROM match_events;
      DELETE FROM matches;
      DELETE FROM league_fixtures;
      DELETE FROM league_standings;
      DELETE FROM league_seasons;
      DELETE FROM inbox_messages;
      DELETE FROM heroes;
      DELETE FROM sqlite_sequence WHERE name IN (
        'heroes', 'drafts', 'matches', 'match_events',
        'league_seasons', 'league_fixtures', 'league_standings', 'inbox_messages'
      );
      UPDATE game_state
      SET currentDay = 1, currentWeek = 1, currentSeason = 'Season 1 - 2026'
      WHERE id = 1;
    `);

    const insertHero = db.prepare(`
      INSERT INTO heroes (name, role, metaScore, difficulty, imageUrl)
      VALUES (@name, @role, @metaScore, @difficulty, @imageUrl)
    `);
    for (const hero of heroSeeds) {
      insertHero.run(hero);
    }
  });

  tx();
  return true;
}
