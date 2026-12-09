export type Preferences = {
  theme: "system" | "light" | "dark"; reducedMotion: boolean; splitReading: boolean;
  voiceSpeed: number; autoplay: boolean; results: boolean; reviews: boolean; dailyReminder: boolean; reminderTime: string;
};

const key = "edvex.preferences.v1";
export const defaultPreferences: Preferences = {
  theme: "system", reducedMotion: false, splitReading: true,
  voiceSpeed: 0.95, autoplay: false, results: true, reviews: true, dailyReminder: false, reminderTime: "19:00",
};

export function loadPreferences(): Preferences {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "{}") as Partial<Preferences>;
    return { ...defaultPreferences, ...data };
  } catch {
    return defaultPreferences;
  }
}

export function savePreferences(preferences: Preferences) {
  localStorage.setItem(key, JSON.stringify(preferences));
}
