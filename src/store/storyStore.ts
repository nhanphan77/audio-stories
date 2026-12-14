import { createSignal } from 'solid-js';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { STORIES, Story } from '../data/stories';

const [stories, setStories] = createSignal<Story[]>(STORIES);
const [storiesLoading, setStoriesLoading] = createSignal(false);
const [usingCloudStories, setUsingCloudStories] = createSignal(false);

export async function fetchStories() {
  if (!db) return;
  setStoriesLoading(true);
  try {
    const snap = await getDocs(collection(db, 'stories'));
    if (!snap.empty) {
      const list: Story[] = [];
      snap.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...(docSnap.data() as Omit<Story, 'id'>) });
      });
      list.sort((a, b) => (b.year || 2025) - (a.year || 2025));
      setStories(list);
      setUsingCloudStories(true);
    } else {
      setUsingCloudStories(false);
    }
  } catch (err) {
    console.error('Lỗi tải danh sách truyện:', err);
  } finally {
    setStoriesLoading(false);
  }
}

export async function saveStoryToCloud(story: Story) {
  if (!db) throw new Error('Chưa kết nối cơ sở dữ liệu.');
  const { id, ...payload } = story;
  await setDoc(doc(db, 'stories', id), payload);

  setStories((prev) => {
    const exists = prev.some((s) => s.id === id);
    if (exists) {
      return prev.map((s) => (s.id === id ? story : s));
    }
    return [story, ...prev];
  });
  setUsingCloudStories(true);
}

export async function deleteStoryFromCloud(storyId: string) {
  if (!db) throw new Error('Chưa kết nối cơ sở dữ liệu.');
  await deleteDoc(doc(db, 'stories', storyId));
  setStories((prev) => prev.filter((s) => s.id !== storyId));
}

export async function seedSampleStoriesToCloud() {
  if (!db) throw new Error('Chưa kết nối cơ sở dữ liệu.');
  const batch = writeBatch(db);
  for (const story of STORIES) {
    const { id, ...payload } = story;
    batch.set(doc(db, 'stories', id), payload);
  }
  await batch.commit();
  setStories(STORIES);
  setUsingCloudStories(true);
}

export { stories, storiesLoading, usingCloudStories };