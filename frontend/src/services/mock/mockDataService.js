import { buildInitialHospitalData } from '../../data/mockHospitalData';
import { STORAGE_KEYS } from '../../utils/constants';
import { readStorage, removeStorage, writeStorage } from '../../utils/storageUtils';

function isValidHospitalData(data) {
  return (
    data &&
    typeof data === 'object' &&
    Array.isArray(data.departments) &&
    Array.isArray(data.doctors) &&
    Array.isArray(data.receptionists) &&
    Array.isArray(data.patients) &&
    Array.isArray(data.appointments) &&
    Array.isArray(data.tokens) &&
    Array.isArray(data.notifications)
  );
}

export const mockDataService = {
  loadState() {
    const fresh = buildInitialHospitalData();
    const stored = readStorage(STORAGE_KEYS.APP_DATA, null);
    if (isValidHospitalData(stored)) {
      const expById = new Map(fresh.doctors.map((d) => [d.id, d.experience]));
      return {
        ...stored,
        doctors: stored.doctors.map((d) => ({
          ...d,
          experience: d.experience || expById.get(d.id) || '5+ Years Experience',
        })),
      };
    }
    writeStorage(STORAGE_KEYS.APP_DATA, fresh);
    return fresh;
  },

  saveState(state) {
    return writeStorage(STORAGE_KEYS.APP_DATA, state);
  },

  resetState() {
    removeStorage(STORAGE_KEYS.APP_DATA);
    const fresh = buildInitialHospitalData();
    writeStorage(STORAGE_KEYS.APP_DATA, fresh);
    return fresh;
  },
};
