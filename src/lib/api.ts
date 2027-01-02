export type CourseState = {
  timezone?: string;
  firstName: string | null;
  enrolledAt: string;
  unlockedDay: number;
  completedAt: string | null;
  completedLessons: string[];
  preview?: boolean;
};

export async function enroll(payload: {
  firstName: string;
  email: string;
  company: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  timezone?: string;
}): Promise<{
  email: string;
  message: string;
  journalBonusCode: string | null;
  journalClaimUrl: string;
}> {
  const response = await fetch("/api/enroll", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as {
    email?: string;
    message?: string;
    error?: string;
    needsConfirmation?: boolean;
    journalBonusCode?: string | null;
    journalClaimUrl?: string;
  };
  if (!response.ok || !data.needsConfirmation) {
    throw new Error(data.error || "Could not start the course. Please try again.");
  }
  return {
    email: data.email || payload.email,
    message: data.message || "Check your inbox to confirm your email.",
    journalBonusCode:
      typeof data.journalBonusCode === "string" && data.journalBonusCode.trim()
        ? data.journalBonusCode.trim()
        : null,
    journalClaimUrl:
      typeof data.journalClaimUrl === "string" && data.journalClaimUrl
        ? data.journalClaimUrl
        : "https://www.befulfilledjournal.com/products/be-fulfilled-journal",
  };
}

export async function requestSignIn(payload: {
  email: string;
  company: string;
}): Promise<string> {
  const response = await fetch("/api/signin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as { message?: string; error?: string; ok?: boolean };
  if (!response.ok || !data.ok) {
    throw new Error(data.error || "Could not send a sign-in link. Please try again.");
  }
  return data.message || "Check your inbox for your sign-in link.";
}

export async function fetchCourse(): Promise<CourseState> {
  const response = await fetch("/api/course", { credentials: "include" });
  const data = (await response.json()) as CourseState & {
    error?: string;
    needsAuth?: boolean;
    preview?: boolean;
  };
  if (data.needsAuth || response.status === 401 || data.preview) {
    const error = new Error(
      data.error || "Sign up or check your confirmation email to unlock the course.",
    );
    error.name = "NeedsAuth";
    throw error;
  }
  if (!response.ok) {
    throw new Error(data.error || "Could not load this course.");
  }
  return data;
}

export async function saveProgress(completedLessons: string[]): Promise<void> {
  const response = await fetch("/api/progress", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completedLessons }),
  });
  if (!response.ok) {
    throw new Error("Could not sync progress.");
  }
}

export async function fetchVideoUrl(lessonId: string): Promise<string> {
  const response = await fetch(`/api/assets/video?lesson=${encodeURIComponent(lessonId)}`, {
    credentials: "include",
  });
  const data = (await response.json()) as { url?: string; error?: string };
  if (!response.ok || !data.url) {
    throw new Error(data.error || "Could not load this video.");
  }
  return data.url;
}

export async function unsubscribe(params: {
  token?: string | null;
  email?: string | null;
}): Promise<void> {
  const search = new URLSearchParams();
  if (params.token) search.set("token", params.token);
  if (params.email) search.set("email", params.email);
  const response = await fetch(`/api/unsubscribe?${search.toString()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = (await response.json()) as { error?: string; preview?: boolean; ok?: boolean };
  if (!response.ok || data.preview || data.ok === false) {
    throw new Error(data.error || "Could not complete unsubscribe.");
  }
}

export async function saveTimeZone(timezone: string): Promise<string> {
  const response = await fetch("/api/timezone", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ timezone }),
  });
  const data = (await response.json()) as { timezone?: string; error?: string };
  if (!response.ok || !data.timezone) {
    throw new Error(data.error || "Could not save your time zone.");
  }
  return data.timezone;
}
