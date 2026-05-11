import type { Hero } from "../../../shared/api";
import { getDb } from "../db";

interface HeroRow {
  id: number;
  name: string;
  role: Hero["role"];
  metaScore: number;
  difficulty: number;
  imageUrl: string | null;
}

export function getHeroes(): Hero[] {
  const db = getDb();
  return db
    .prepare(
      `
      SELECT id, name, role, metaScore, difficulty, imageUrl
      FROM heroes
      ORDER BY id ASC
    `
    )
    .all() as HeroRow[];
}

export function getHeroById(heroId: number): Hero | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT id, name, role, metaScore, difficulty, imageUrl
      FROM heroes
      WHERE id = ?
    `
    )
    .get(heroId) as HeroRow | undefined;

  return row ?? null;
}

export function getHeroesCount() {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(1) AS count FROM heroes").get() as {
    count: number;
  };
  return row.count;
}
