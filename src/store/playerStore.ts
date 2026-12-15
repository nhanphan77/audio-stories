import { createSignal } from 'solid-js';
import { createStore, reconcile } from 'solid-js/store';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { Story, Chapter } from '../data/stories';
import { db } from '../lib/firebase';
import { isAdGateEnabled } from './adStore';

export interface SavedProgress {
  storyId: string;
  chapterId: string;
  time: number;
  duration: number;
  updatedAt: number;
}

export interface PendingPlayback {
  story: Story;
  chapter: Chapter;
  startTime?: number;
}

const [currentStory, setCurrentStory] = createSignal<Story | null>(null);
const [currentChapter, setCurrentChapter] = createSignal<Chapter | null>(null);
const [pendingPlayback, setPendingPlayback] = createSignal<PendingPlayback | null>(null);
const [isPlaying, setIsPlaying] = createSignal(false);
const [currentTime, setCurrentTime] = createSignal(0);
const [duration, setDuration] = createSignal(0);
const [playbackRate, setPlaybackRate] = createSignal(1);
const [sleepTimerMinutes, setSleepTimerMinutes] = createSignal<number | null>(null);
const [progressMap, setProgressMap] = createStore<Record<string, SavedProgress>>({});

let audioEl: HTMLAudioElement | null = null;
let sleepTimeout: number | undefined;
let activeUserId: string | null = null;

export function setActiveUserId(uid: string | null) {
  activeUserId = uid;
  if (!uid) {
    setProgressMap(reconcile({}));
  }
}

export async function loadCloudHistory(userId: string) {
  if (!db || !userId) return;
  try {
    const snap = await getDocs(collection(db, 'users', userId, 'listening_history'));
    const cloudData: Record<string, SavedProgress> = {};

    snap.forEach((docSnap) => {
      const row = docSnap.data() as SavedProgress;
      if (row?.storyId) {
        cloudData[row.storyId] = row;
      }
    });

    setProgressMap(reconcile(cloudData));
  } catch (err) {
    console.error('Lỗi tải lịch sử nghe:', err);
  }
}

export function registerAudioElement(el: HTMLAudioElement) {
  audioEl = el;
}

function executePlayChapter(story: Story, chapter: Chapter, startTime?: number) {
  setCurrentStory(story);
  setCurrentChapter(chapter);

  if (!audioEl) return;
  const saved = activeUserId ? progressMap[story.id] : undefined;
  const resumeAt =
    startTime !== undefined
      ? startTime
      : saved?.chapterId === chapter.id
        ? saved.time
        : 0;

  audioEl.src = chapter.audioUrl;
  audioEl.playbackRate = playbackRate();
  audioEl.currentTime = resumeAt;
  audioEl.play().catch(() => {});
  setIsPlaying(true);

  if (activeUserId) {
    saveCurrentProgress(resumeAt);
  }

  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: chapter.title,
      artist: `${story.title} • ${story.narrator}`,
      artwork: [{ src: story.cover, sizes: '400x400', type: 'image/jpeg' }],
    });
    navigator.mediaSession.setActionHandler('play', () => togglePlay());
    navigator.mediaSession.setActionHandler('pause', () => togglePlay());
    navigator.mediaSession.setActionHandler('previoustrack', () => playPrevChapter());
    navigator.mediaSession.setActionHandler('nexttrack', () => playNextChapter());
  }
}

export function playChapter(story: Story, chapter: Chapter, startTime?: number) {
  if (isAdGateEnabled()) {
    if (audioEl && !audioEl.paused) {
      audioEl.pause();
      setIsPlaying(false);
    }
    setPendingPlayback({ story, chapter, startTime });
    return;
  }

  executePlayChapter(story, chapter, startTime);
}

export function confirmAdAndPlay() {
  const pending = pendingPlayback();
  if (!pending) return;
  setPendingPlayback(null);
  executePlayChapter(pending.story, pending.chapter, pending.startTime);
}

export function cancelPendingPlayback() {
  setPendingPlayback(null);
}

export function togglePlay() {
  if (!audioEl || !currentChapter()) return;
  if (audioEl.paused) {
    audioEl.play().catch(() => {});
    setIsPlaying(true);
  } else {
    audioEl.pause();
    setIsPlaying(false);
  }
}

export function seekTo(time: number) {
  if (!audioEl) return;
  const clamped = Math.max(0, Math.min(time, duration() || 0));
  audioEl.currentTime = clamped;
  setCurrentTime(clamped);
}

export function skipBy(seconds: number) {
  seekTo(currentTime() + seconds);
}

export function changeSpeed(rate: number) {
  setPlaybackRate(rate);
  if (audioEl) audioEl.playbackRate = rate;
}

export function setSleepTimer(minutes: number | null) {
  if (sleepTimeout) window.clearTimeout(sleepTimeout);
  setSleepTimerMinutes(minutes);
  if (minutes && minutes > 0) {
    sleepTimeout = window.setTimeout(() => {
      if (audioEl && !audioEl.paused) {
        audioEl.pause();
        setIsPlaying(false);
      }
      setSleepTimerMinutes(null);
    }, minutes * 60 * 1000);
  }
}

export function saveCurrentProgress(time: number) {
  if (!db || !activeUserId) return;

  const story = currentStory();
  const chapter = currentChapter();
  if (!story || !chapter) return;

  const entry: SavedProgress = {
    storyId: story.id,
    chapterId: chapter.id,
    time: Math.floor(time),
    duration: Math.floor(duration() || 0),
    updatedAt: Date.now(),
  };

  setProgressMap(story.id, entry);
  setDoc(doc(db, 'users', activeUserId, 'listening_history', story.id), entry).catch(() => {});
}

export async function removeHistoryItem(storyId: string) {
  if (!db || !activeUserId) return;

  const next = { ...progressMap };
  delete next[storyId];
  setProgressMap(reconcile(next));

  await deleteDoc(doc(db, 'users', activeUserId, 'listening_history', storyId)).catch(() => {});
}

export async function clearAllHistory() {
  if (!db || !activeUserId) return;

  setProgressMap(reconcile({}));

  const snap = await getDocs(collection(db, 'users', activeUserId, 'listening_history'));
  const batch = writeBatch(db);
  snap.forEach((d) => batch.delete(d.ref));
  await batch.commit().catch(() => {});
}

export function playNextChapter() {
  const story = currentStory();
  const chapter = currentChapter();
  if (!story || !chapter) return;
  const idx = story.chapters.findIndex((c) => c.id === chapter.id);
  if (idx >= 0 && idx < story.chapters.length - 1) {
    playChapter(story, story.chapters[idx + 1], 0);
  }
}

export function playPrevChapter() {
  const story = currentStory();
  const chapter = currentChapter();
  if (!story || !chapter) return;
  const idx = story.chapters.findIndex((c) => c.id === chapter.id);
  if (idx > 0) {
    playChapter(story, story.chapters[idx - 1], 0);
  }
}

export {
  currentStory,
  currentChapter,
  pendingPlayback,
  isPlaying,
  setIsPlaying,
  currentTime,
  setCurrentTime,
  duration,
  setDuration,
  playbackRate,
  sleepTimerMinutes,
  progressMap,
};