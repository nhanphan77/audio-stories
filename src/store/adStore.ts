import { createSignal } from 'solid-js';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface AdConfig {
  enabled: boolean;
  urls: string[];
  title: string;
  description: string;
}

const DEFAULT_AD_CONFIG: AdConfig = {
  enabled: true,
  urls: ['https://shopee.vn'],
  title: 'Mở khóa tập truyện',
  description:
    'Nhấn vào liên kết tài trợ bên dưới, sau đó quay lại trang này để tự động mở khóa và tiếp tục nghe truyện.',
};

const [adConfig, setAdConfig] = createSignal<AdConfig>(DEFAULT_AD_CONFIG);
let lastIndex = -1;

export async function fetchAdConfig() {
  if (!db) return;
  try {
    const snap = await getDoc(doc(db, 'settings', 'ad_config'));
    if (snap.exists()) {
      const data = snap.data() as Partial<AdConfig>;
      const validUrls = Array.isArray(data.urls)
        ? data.urls.map((u) => u.trim()).filter(Boolean)
        : DEFAULT_AD_CONFIG.urls;

      setAdConfig({
        enabled: data.enabled ?? true,
        urls: validUrls.length > 0 ? validUrls : DEFAULT_AD_CONFIG.urls,
        title: data.title?.trim() || DEFAULT_AD_CONFIG.title,
        description: data.description?.trim() || DEFAULT_AD_CONFIG.description,
      });
    }
  } catch (err) {
    console.error('Lỗi tải cấu hình quảng cáo:', err);
  }
}

export async function saveAdConfig(next: AdConfig) {
  if (!db) throw new Error('Chưa kết nối cơ sở dữ liệu.');
  const cleaned: AdConfig = {
    enabled: Boolean(next.enabled),
    urls: next.urls.map((u) => u.trim()).filter(Boolean),
    title: next.title.trim() || DEFAULT_AD_CONFIG.title,
    description: next.description.trim() || DEFAULT_AD_CONFIG.description,
  };
  await setDoc(doc(db, 'settings', 'ad_config'), cleaned);
  setAdConfig(cleaned);
}

export function isAdGateEnabled(): boolean {
  const cfg = adConfig();
  return cfg.enabled && cfg.urls.length > 0;
}

export function getNextAdUrl(): string {
  const urls = adConfig().urls;
  if (urls.length === 0) return '';
  if (urls.length === 1) return urls[0];

  let nextIdx = Math.floor(Math.random() * urls.length);
  if (nextIdx === lastIndex) {
    nextIdx = (nextIdx + 1) % urls.length;
  }
  lastIndex = nextIdx;
  return urls[nextIdx];
}

export { adConfig };