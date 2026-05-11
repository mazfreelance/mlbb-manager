import { createCareer, deleteCareer, listCareers, loadCareer } from "./careerRepository";
import { getActiveCareer } from "./saveManager";

export function getCareers() {
  return listCareers();
}

export function createNewCareer(input: {
  saveName: string;
  managerName: string;
  clubName: string;
  startingTeamId: number;
}) {
  const created = createCareer(input);
  return {
    success: true as const,
    career: created,
    activeCareer: getActiveCareer()
  };
}

export function loadExistingCareer(saveId: number) {
  const loaded = loadCareer(saveId);
  return {
    success: true as const,
    career: loaded,
    activeCareer: getActiveCareer()
  };
}

export function removeCareer(saveId: number) {
  deleteCareer(saveId);
  return {
    success: true as const,
    careers: listCareers(),
    activeCareer: getActiveCareer()
  };
}
