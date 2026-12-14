import { createSignal } from 'solid-js';
import { createStore } from 'solid-js/store';
import { Story, Chapter } from '../data/stories';

export interface SavedProgress {
  storyId: string;
  chapterId: string;
  time: number;
  updatedAt: number;
}

const STORAGE_KEY = 'deiu_audio_progress_v1';

function loadProgressMap(): Record<string, SavedProgress> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

const [currentStory, setCurrentStory] = createSignal<Story | null>(null);
const [currentChapter, setCurrentChapter] = createSignal<Chapter | null>(null);
const [isPlaying, setIsPlaying] = createSignal(false);
const [currentTime, setCurrentTime] = createSignal(0);
const [duration, setDuration] = createSignal(0);
const [playbackRate, setPlaybackRate] = createSignal(1);
const [sleepTimerMinutes, setSleepTimerMinutes] = createSignal<number | null>(null);
const [progressMap, setProgressMap] = createStore<Record<string, SavedProgress>>(loadProgressMap());

let audioEl: HTMLAudioElement | null = null;
let sleepTimeout: number | undefined;

export function registerAudioElement(el: HTMLAudioElement) {
  audioEl = el;
}

export function playChapter(story: Story, chapter: Chapter, startTime?: number) {
  setCurrentStory(story);
  setCurrentChapter(chapter);

  if (!audioEl) return;
  const saved = progressMap[story.id];
  const resumeAt = startTime !== undefined
    ? startTime
    : saved?.chapterId === chapter.id
      ? saved.time
      : 0;

  audioEl.src = chapter.audioUrl;
  audioEl.playbackRate = playbackRate();
  audioEl.currentTime = resumeAt;
  audioEl.play().catch(() => {});
  setIsPlaying(true);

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
  const story = currentStory();
  const chapter = currentChapter();
  if (!story || !chapter) return;

  const entry: SavedProgress = {
    storyId: story.id,
    chapterId: chapter.id,
    time,
    updatedAt: Date.now(),
  };
  setProgressMap(story.id, entry);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progressMap));
  } catch {}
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