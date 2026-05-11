import type { CareerSaveRecord } from "../database/db";
import { getCurrentCareer, touchCurrentCareerMetadata } from "../database/db";

export function triggerAutoSave() {
  touchCurrentCareerMetadata();
}

export function getActiveCareer(): CareerSaveRecord | null {
  return getCurrentCareer();
}
