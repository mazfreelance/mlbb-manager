import type { CareerSaveRecord } from "../database/db";
import {
  createCareerSave,
  deleteCareerSave,
  getCareerSaves,
  loadCareerSave
} from "../database/db";

export function listCareers(): CareerSaveRecord[] {
  return getCareerSaves();
}

export function createCareer(input: {
  saveName: string;
  clubName: string;
  managerName: string;
  startingTeamId: number;
}) {
  return createCareerSave(input);
}

export function loadCareer(saveId: number) {
  return loadCareerSave(saveId);
}

export function deleteCareer(saveId: number) {
  deleteCareerSave(saveId);
}
