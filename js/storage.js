const STORAGE_KEY = 'minematch_save_v1';

export const SaveSystem = {
    load: () => {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            return JSON.parse(data);
        }
        return {
            xp: 0,
            inventory: [],
            streak: 0,
            level: 1,
            hearts: 3,
            lastLogin: null
        };
    },

    save: (state) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },

    reset: () => {
        localStorage.removeItem(STORAGE_KEY);
    }
};
