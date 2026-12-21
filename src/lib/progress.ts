const PREFIX = "dd-progress:";

export function loadLocalProgress(token: string): string[] {
  try {
    const raw = localStorage.getItem(`${PREFIX}${token}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export function saveLocalProgress(token: string, completedLessons: string[]): void {
  localStorage.setItem(`${PREFIX}${token}`, JSON.stringify(completedLessons));
}
