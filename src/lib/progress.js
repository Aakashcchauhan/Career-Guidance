"use client";

import { useCallback, useMemo } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { readJSON, updateJSON, useStored } from "@/lib/store";

// Same shape and storage key ("progress_<email>") as the old site, so existing
// progress carries over. Dates are UTC YYYY-MM-DD like before.

const EMPTY = Object.freeze({});
export const ROADMAPS_KEY = "roadmapCourses";

const today = () => new Date().toISOString().split("T")[0];

function blankCourse(day) {
  return {
    modulesViewed: {},
    topicsViewed: {},
    completedModules: {},
    dailyActivity: {},
    startedDate: day,
    lastActiveDate: day,
  };
}

function uniq(list) {
  return [...new Set(list)];
}

function withActivity(course, day, { moduleId, topic }) {
  const prev = course.dailyActivity?.[day] || { modulesViewed: [], topicsViewed: [] };
  return {
    ...course.dailyActivity,
    [day]: {
      modulesViewed: moduleId != null ? uniq([...(prev.modulesViewed || []), moduleId]) : prev.modulesViewed || [],
      topicsViewed: topic ? uniq([...(prev.topicsViewed || []), topic]) : prev.topicsViewed || [],
      timestamp: new Date().toISOString(),
    },
  };
}

export function trackModuleViewIn(data, courseKey, moduleId, moduleTitle) {
  const day = today();
  const now = new Date().toISOString();
  const course = data[courseKey] || blankCourse(day);
  const mKey = `module_${moduleId}`;
  const mod = course.modulesViewed?.[mKey] || { id: moduleId, title: moduleTitle, firstViewed: now, viewCount: 0, topics: [] };
  return {
    ...data,
    [courseKey]: {
      ...course,
      modulesViewed: { ...course.modulesViewed, [mKey]: { ...mod, viewCount: mod.viewCount + 1, lastViewed: now } },
      dailyActivity: withActivity(course, day, { moduleId }),
      lastActiveDate: day,
    },
  };
}

export function trackTopicViewIn(data, courseKey, moduleId, moduleTitle, topicName) {
  const day = today();
  const now = new Date().toISOString();
  const course = data[courseKey] || blankCourse(day);
  const tKey = `${moduleId}_${topicName.replace(/\s+/g, "_")}`;
  const topic = course.topicsViewed?.[tKey] || { moduleId, moduleTitle, topicName, firstViewed: now, viewCount: 0 };
  const mKey = `module_${moduleId}`;
  const mod = course.modulesViewed?.[mKey] || { id: moduleId, title: moduleTitle, firstViewed: now, viewCount: 0, lastViewed: now, topics: [] };
  return {
    ...data,
    [courseKey]: {
      ...course,
      topicsViewed: { ...course.topicsViewed, [tKey]: { ...topic, viewCount: topic.viewCount + 1, lastViewed: now } },
      modulesViewed: { ...course.modulesViewed, [mKey]: { ...mod, topics: uniq([...(mod.topics || []), topicName]) } },
      dailyActivity: withActivity(course, day, { topic: topicName }),
      lastActiveDate: day,
    },
  };
}

export function toggleModuleCompleteIn(data, courseKey, moduleId, moduleTitle) {
  const day = today();
  const course = data[courseKey] || blankCourse(day);
  const mKey = `module_${moduleId}`;
  const completed = { ...(course.completedModules || {}) };
  if (completed[mKey]) delete completed[mKey];
  else completed[mKey] = { id: moduleId, title: moduleTitle, completedDate: new Date().toISOString() };
  return {
    ...data,
    [courseKey]: {
      ...course,
      completedModules: completed,
      dailyActivity: withActivity(course, day, { moduleId }),
      lastActiveDate: day,
    },
  };
}

export function streakOf(course) {
  const activity = course?.dailyActivity || {};
  let streak = 0;
  const d = new Date(today());
  // A streak still counts if you haven't studied *yet* today.
  if (!activity[d.toISOString().split("T")[0]]) d.setUTCDate(d.getUTCDate() - 1);
  while (activity[d.toISOString().split("T")[0]]) {
    streak += 1;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return streak;
}

export function statsFor(course, totalModules = 0) {
  if (!course) {
    return { modulesViewed: 0, topicsViewed: 0, completed: 0, daysActive: 0, streak: 0, totalModules, percent: 0 };
  }
  const modulesViewed = Object.keys(course.modulesViewed || {}).length;
  const topicsViewed = Object.keys(course.topicsViewed || {}).length;
  const completed = Object.keys(course.completedModules || {}).length;
  const daysActive = Object.keys(course.dailyActivity || {}).length;
  const percent = totalModules > 0 ? Math.min(100, Math.round((completed / totalModules) * 100)) : 0;
  return {
    modulesViewed,
    topicsViewed,
    completed,
    daysActive,
    streak: streakOf(course),
    totalModules,
    percent,
    lastActive: course.lastActiveDate || null,
  };
}

/** Topic-count per day for the last `days` days across every course (oldest first). */
export function activityGrid(data, days = 84) {
  const counts = {};
  Object.values(data || {}).forEach((course) => {
    Object.entries(course.dailyActivity || {}).forEach(([day, a]) => {
      counts[day] = (counts[day] || 0) + (a.topicsViewed?.length || 0) + (a.modulesViewed?.length || 0);
    });
  });
  const out = [];
  const d = new Date(today());
  d.setUTCDate(d.getUTCDate() - (days - 1));
  for (let i = 0; i < days; i += 1) {
    const key = d.toISOString().split("T")[0];
    out.push({ date: key, count: counts[key] || 0, weekday: d.getUTCDay() });
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

export function useProgress() {
  const { email } = useAuth();
  const storageKey = email ? `progress_${email}` : null;
  const data = useStored(storageKey, EMPTY);

  const update = useCallback(
    (fn) => {
      if (!storageKey) return;
      updateJSON(storageKey, EMPTY, fn);
    },
    [storageKey]
  );

  return useMemo(
    () => ({
      signedIn: Boolean(email),
      data,
      trackModuleView: (courseKey, moduleId, title) => update((d) => trackModuleViewIn(d, courseKey, moduleId, title)),
      trackTopicView: (courseKey, moduleId, title, topic) =>
        update((d) => trackTopicViewIn(d, courseKey, moduleId, title, topic)),
      toggleModuleComplete: (courseKey, moduleId, title) =>
        update((d) => toggleModuleCompleteIn(d, courseKey, moduleId, title)),
      isCompleted: (courseKey, moduleId) => Boolean(data[courseKey]?.completedModules?.[`module_${moduleId}`]),
      isTopicSeen: (courseKey, moduleId, topic) =>
        Boolean(data[courseKey]?.topicsViewed?.[`${moduleId}_${topic.replace(/\s+/g, "_")}`]),
    }),
    [data, email, update]
  );
}

// ----- generated roadmaps (shared across users on this browser, like before) -----

const EMPTY_ROADMAPS = Object.freeze({});

export function useRoadmaps() {
  return useStored(ROADMAPS_KEY, EMPTY_ROADMAPS);
}

export function saveRoadmap(key, roadmap) {
  updateJSON(ROADMAPS_KEY, EMPTY_ROADMAPS, (all) => ({ ...all, [key]: roadmap }));
}

export function removeRoadmap(key) {
  updateJSON(ROADMAPS_KEY, EMPTY_ROADMAPS, (all) => {
    const next = { ...all };
    delete next[key];
    return next;
  });
}

export function getRoadmap(key) {
  return readJSON(ROADMAPS_KEY, EMPTY_ROADMAPS)[key] || null;
}
