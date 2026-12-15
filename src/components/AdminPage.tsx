import { createSignal, createEffect, For, Show } from 'solid-js';
import { createStore, reconcile } from 'solid-js/store';
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  BookOpen,
  Headphones,
  CheckCircle2,
  Sparkles,
  Search,
  Database,
  Megaphone,
  ExternalLink,
} from 'lucide-solid';
import { GENRES, Story, Chapter } from '../data/stories';
import {
  stories,
  usingCloudStories,
  saveStoryToCloud,
  deleteStoryFromCloud,
  seedSampleStoriesToCloud,
} from '../store/storyStore';
import { adConfig, saveAdConfig } from '../store/adStore';
import { user } from '../store/authStore';

interface Props {
  isAdmin: boolean;
  onBackHome: () => void;
  onOpenAuth: () => void;
}

function slugifyVietnamese(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function formatDurationSeconds(rawLength?: string | number): string {
  const sec = Number(rawLength);
  if (!Number.isFinite(sec) || sec <= 0) return '20:00';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function buildChapterTitle(num: number, rawTitle?: string, fileName?: string): string {
  if (rawTitle && rawTitle.trim() && !rawTitle.toLowerCase().endsWith('.mp3')) {
    return `Chương ${num}: ${rawTitle.trim()}`;
  }
  if (fileName) {
    const base = fileName.split('/').pop()?.replace(/\.mp3$/i, '') || '';
    const cleaned = base.replace(/^[\d\s._-]+/, '').replace(/[-_]+/g, ' ').trim();
    if (cleaned) {
      return `Chương ${num}: ${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}`;
    }
  }
  return `Chương ${num}`;
}

export default function AdminPage(props: Props) {
  const [search, setSearch] = createSignal('');
  const [editingOpen, setEditingOpen] = createSignal(false);
  const [isNew, setIsNew] = createSignal(true);
  const [saving, setSaving] = createSignal(false);
  const [savingAd, setSavingAd] = createSignal(false);
  const [toast, setToast] = createSignal('');

  // State nhập nhanh từ Internet Archive
  const [bulkInput, setBulkInput] = createSignal('');
  const [importingBulk, setImportingBulk] = createSignal(false);
  const [bulkError, setBulkError] = createSignal('');

  // State cấu hình quảng cáo
  const [adEnabled, setAdEnabled] = createSignal(adConfig().enabled);
  const [adTitle, setAdTitle] = createSignal(adConfig().title);
  const [adDesc, setAdDesc] = createSignal(adConfig().description);
  const [adUrlsText, setAdUrlsText] = createSignal(adConfig().urls.join('\n'));

  createEffect(() => {
    const cfg = adConfig();
    setAdEnabled(cfg.enabled);
    setAdTitle(cfg.title);
    setAdDesc(cfg.description);
    setAdUrlsText(cfg.urls.join('\n'));
  });

  // State form truyện
  const [storyId, setStoryId] = createSignal('');
  const [title, setTitle] = createSignal('');
  const [author, setAuthor] = createSignal('');
  const [narrator, setNarrator] = createSignal('');
  const [genre, setGenre] = createSignal(GENRES[1] || 'Ngôn Tình');
  const [status, setStatus] = createSignal<'Full' | 'Đang ra'>('Đang ra');
  const [views, setViews] = createSignal('0');
  const [rating, setRating] = createSignal(4.8);
  const [year, setYear] = createSignal(new Date().getFullYear());
  const [featured, setFeatured] = createSignal(false);
  const [cover, setCover] = createSignal('');
  const [description, setDescription] = createSignal('');
  const [chapters, setChapters] = createStore<Chapter[]>([]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const handleSaveAds = async (e: Event) => {
    e.preventDefault();
    setSavingAd(true);
    try {
      const urls = adUrlsText()
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      await saveAdConfig({
        enabled: adEnabled(),
        urls,
        title: adTitle(),
        description: adDesc(),
      });
      showToast('Đã lưu cài đặt quảng cáo!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Không thể lưu cài đặt quảng cáo.');
    } finally {
      setSavingAd(false);
    }
  };

  const openCreateForm = () => {
    setIsNew(true);
    setStoryId('');
    setTitle('');
    setAuthor('');
    setNarrator('');
    setGenre(GENRES[1] || 'Ngôn Tình');
    setStatus('Đang ra');
    setViews('0');
    setRating(4.8);
    setYear(new Date().getFullYear());
    setFeatured(false);
    setCover('');
    setDescription('');
    setBulkInput('');
    setBulkError('');
    setChapters(
      reconcile([
        {
          id: `ch-${Date.now()}`,
          number: 1,
          title: 'Chương 1: Mở đầu',
          duration: '20:00',
          audioUrl: '',
        },
      ])
    );
    setEditingOpen(true);
  };

  const openEditForm = (story: Story) => {
    setIsNew(false);
    setStoryId(story.id);
    setTitle(story.title);
    setAuthor(story.author);
    setNarrator(story.narrator);
    setGenre(story.genre);
    setStatus(story.status);
    setViews(story.views);
    setRating(story.rating || 4.8);
    setYear(story.year || 2026);
    setFeatured(Boolean(story.featured));
    setCover(story.cover);
    setDescription(story.description);
    setBulkInput('');
    setBulkError('');
    setChapters(reconcile(story.chapters.map((c) => ({ ...c }))));
    setEditingOpen(true);
  };

  const handleBulkImport = async () => {
    const raw = bulkInput().trim();
    if (!raw) return;

    setBulkError('');
    setImportingBulk(true);

    try {
      const hasOnlyPlaceholder =
        chapters.length === 1 && !chapters[0].audioUrl.trim();
      const baseChapters = hasOnlyPlaceholder ? [] : chapters.map((c) => ({ ...c }));
      const startNum = baseChapters.length + 1;

      // Trường hợp 1: Dán link trang Internet Archive (https://archive.org/details/...)
      const detailsMatch = raw.match(/archive\.org\/details\/([^/?#\s]+)/i);
      if (detailsMatch) {
        const identifier = decodeURIComponent(detailsMatch[1]);
        const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(identifier)}`);
        if (!res.ok) {
          throw new Error('Không tìm thấy bộ truyện này trên Internet Archive.');
        }

        const data = (await res.json()) as {
          files?: {
            name: string;
            source?: string;
            length?: string;
            title?: string;
          }[];
        };

        const allMp3 = (data.files || []).filter((f) =>
          f.name?.toLowerCase().endsWith('.mp3')
        );
        const originals = allMp3.filter((f) => f.source === 'original');
        const targetFiles = (originals.length > 0 ? originals : allMp3).sort((a, b) =>
          a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
        );

        if (targetFiles.length === 0) {
          throw new Error('Mục Internet Archive này chưa có file .mp3 nào.');
        }

        const imported: Chapter[] = targetFiles.map((file, idx) => {
          const num = startNum + idx;
          const encodedPath = file.name
            .split('/')
            .map((part) => encodeURIComponent(part))
            .join('/');
          return {
            id: `ch-${Date.now()}-${num}`,
            number: num,
            title: buildChapterTitle(num, file.title, file.name),
            duration: formatDurationSeconds(file.length),
            audioUrl: `https://archive.org/download/${encodeURIComponent(identifier)}/${encodedPath}`,
          };
        });

        setChapters(reconcile([...baseChapters, ...imported]));
        setBulkInput('');
        showToast(`Đã tự động thêm ${imported.length} tập từ Internet Archive!`);
        return;
      }

      // Trường hợp 2: Dán danh sách nhiều link .mp3 (mỗi dòng 1 link)
      const lines = raw
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.startsWith('http'));

      if (lines.length === 0) {
        throw new Error(
          'Vui lòng dán link trang Internet Archive (archive.org/details/...) hoặc danh sách link .mp3 hợp lệ.'
        );
      }

      const importedFromLines: Chapter[] = lines.map((url, idx) => {
        const num = startNum + idx;
        const decodedFileName = decodeURIComponent(url.split('/').pop() || '');
        return {
          id: `ch-${Date.now()}-${num}`,
          number: num,
          title: buildChapterTitle(num, undefined, decodedFileName),
          duration: '20:00',
          audioUrl: url,
        };
      });

      setChapters(reconcile([...baseChapters, ...importedFromLines]));
      setBulkInput('');
      showToast(`Đã thêm ${importedFromLines.length} tập từ danh sách liên kết!`);
    } catch (err) {
      setBulkError(
        err instanceof Error ? err.message : 'Không thể lấy danh sách tập. Vui lòng thử lại.'
      );
    } finally {
      setImportingBulk(false);
    }
  };

  const addChapterRow = () => {
    const nextNum = chapters.length + 1;
    setChapters(chapters.length, {
      id: `ch-${Date.now()}-${nextNum}`,
      number: nextNum,
      title: `Chương ${nextNum}: `,
      duration: '20:00',
      audioUrl: '',
    });
  };

  const removeChapterRow = (index: number) => {
    const next = chapters
      .filter((_, i) => i !== index)
      .map((c, idx) => ({ ...c, number: idx + 1 }));
    setChapters(reconcile(next));
  };

  const handleSave = async (e: Event) => {
    e.preventDefault();
    if (!title().trim()) return;
    setSaving(true);
    try {
      const generatedId = isNew()
        ? `${slugifyVietnamese(title())}-${Date.now().toString().slice(-4)}`
        : storyId();

      const cleanChapters: Chapter[] = chapters.map((c, idx) => ({
        id: c.id || `ch-${idx + 1}`,
        number: Number(c.number) || idx + 1,
        title: c.title.trim() || `Chương ${idx + 1}`,
        duration: c.duration.trim() || '15:00',
        audioUrl: c.audioUrl.trim(),
      }));

      const payload: Story = {
        id: generatedId,
        title: title().trim(),
        author: author().trim() || 'Đang cập nhật',
        narrator: narrator().trim() || 'Đang cập nhật',
        genre: genre(),
        status: status(),
        views: views().trim() || '0',
        rating: Number(rating()) || 4.8,
        year: Number(year()) || 2026,
        featured: featured(),
        cover:
          cover().trim() ||
          'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80',
        description: description().trim(),
        chapters: cleanChapters,
      };

      await saveStoryToCloud(payload);
      setEditingOpen(false);
      showToast(isNew() ? 'Đã thêm truyện mới thành công!' : 'Đã lưu thay đổi!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Không thể lưu truyện. Kiểm tra quyền Admin.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (story: Story) => {
    if (!window.confirm(`Bạn có chắc muốn xóa truyện "${story.title}" không?`)) return;
    try {
      await deleteStoryFromCloud(story.id);
      showToast(`Đã xóa truyện "${story.title}".`);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Không thể xóa truyện.');
    }
  };

  const handleSeed = async () => {
    if (!window.confirm('Nạp toàn bộ truyện mẫu hiện tại lên cơ sở dữ liệu để bắt đầu chỉnh sửa?'))
      return;
    setSaving(true);
    try {
      await seedSampleStoriesToCloud();
      showToast('Đã đồng bộ truyện mẫu lên hệ thống!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Không thể nạp dữ liệu.');
    } finally {
      setSaving(false);
    }
  };

  const filteredList = () => {
    const q = search().trim().toLowerCase();
    return stories().filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.genre.toLowerCase().includes(q)
    );
  };

  const totalChapters = () =>
    stories().reduce((acc, s) => acc + (s.chapters?.length || 0), 0);

  return (
    <div class="min-h-screen bg-gradient-to-b from-lime-100/75 via-lime-50 to-green-50/70 text-slate-900 pb-20">
      <header class="sticky top-0 z-30 bg-lime-200/90 backdrop-blur-xl border-b border-lime-300 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <button
              onClick={props.onBackHome}
              class="px-3 py-2 rounded-full bg-white/90 hover:bg-white border border-lime-300 text-lime-950 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowLeft class="w-4 h-4 text-lime-700" /> Về trang nghe
            </button>
            <div>
              <h1 class="text-base sm:text-lg font-black text-lime-950 leading-none">
                Quản Trị Mặc Hà Audio
              </h1>
              <p class="text-[11px] text-lime-800 mt-0.5">Quản lý kho truyện & quảng cáo</p>
            </div>
          </div>

          <Show when={props.isAdmin}>
            <button
              onClick={openCreateForm}
              class="px-4 py-2 rounded-full bg-gradient-to-r from-lime-600 to-green-600 hover:from-lime-700 hover:to-green-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-md transition cursor-pointer"
            >
              <Plus class="w-4 h-4" /> Thêm truyện mới
            </button>
          </Show>
        </div>
      </header>

      <Show when={toast()}>
        <div class="fixed top-20 right-4 z-50 bg-lime-900 text-white px-4 py-2.5 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 class="w-4 h-4 text-lime-400" /> {toast()}
        </div>
      </Show>

      <main class="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        <Show
          when={props.isAdmin}
          fallback={
            <div class="max-w-md mx-auto mt-16 bg-white border border-lime-300 rounded-3xl p-8 text-center shadow-lg">
              <h2 class="text-xl font-extrabold text-lime-950">Khu vực Quản trị viên</h2>
              <p class="text-sm text-slate-600 mt-2">
                {user()
                  ? `Tài khoản ${user()!.email} không có quyền quản trị trang này.`
                  : 'Vui lòng đăng nhập bằng tài khoản quản trị để tiếp tục.'}
              </p>
              <div class="mt-6 flex items-center justify-center gap-3">
                <button
                  onClick={props.onBackHome}
                  class="px-4 py-2 rounded-full bg-lime-100 text-lime-900 text-sm font-bold cursor-pointer"
                >
                  Quay lại trang chủ
                </button>
                <Show when={!user()}>
                  <button
                    onClick={props.onOpenAuth}
                    class="px-5 py-2 rounded-full bg-lime-600 text-white text-sm font-bold cursor-pointer"
                  >
                    Đăng nhập
                  </button>
                </Show>
              </div>
            </div>
          }
        >
          {/* Thống kê tổng quan */}
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div class="bg-white/95 border border-lime-200 rounded-2xl p-4 shadow-xs">
              <p class="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <BookOpen class="w-4 h-4 text-lime-600" /> Tổng số truyện
              </p>
              <p class="text-2xl font-black text-lime-950 mt-1">{stories().length}</p>
            </div>
            <div class="bg-white/95 border border-lime-200 rounded-2xl p-4 shadow-xs">
              <p class="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Headphones class="w-4 h-4 text-lime-600" /> Tổng số tập / chương
              </p>
              <p class="text-2xl font-black text-lime-950 mt-1">{totalChapters()}</p>
            </div>
            <div class="bg-white/95 border border-lime-200 rounded-2xl p-4 shadow-xs">
              <p class="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <CheckCircle2 class="w-4 h-4 text-emerald-600" /> Truyện đã Full
              </p>
              <p class="text-2xl font-black text-emerald-700 mt-1">
                {stories().filter((s) => s.status === 'Full').length}
              </p>
            </div>
            <div class="bg-white/95 border border-lime-200 rounded-2xl p-4 shadow-xs">
              <p class="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Sparkles class="w-4 h-4 text-amber-500" /> Đề cử Banner
              </p>
              <p class="text-2xl font-black text-amber-600 mt-1">
                {stories().filter((s) => s.featured).length}
              </p>
            </div>
          </div>

          {/* CÀI ĐẶT LINK QUẢNG CÁO KHI MỞ TẬP */}
          <form
            onSubmit={handleSaveAds}
            class="bg-white/95 border border-lime-200 rounded-3xl p-5 sm:p-6 shadow-md shadow-lime-900/5 space-y-4"
          >
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="text-base font-extrabold text-lime-950 flex items-center gap-2">
                  <Megaphone class="w-5 h-5 text-lime-600" /> Cài Đặt Quảng Cáo Mở Tập
                </h2>
                <p class="text-xs text-slate-500 mt-0.5">
                  Người nghe cần nhấn vào liên kết tài trợ và quay lại trang để mở khóa mỗi tập.
                </p>
              </div>

              <label class="inline-flex items-center gap-2.5 cursor-pointer select-none px-3.5 py-2 rounded-full bg-lime-100/80 border border-lime-300">
                <input
                  type="checkbox"
                  checked={adEnabled()}
                  onChange={(e) => setAdEnabled(e.currentTarget.checked)}
                  class="w-4 h-4 accent-lime-600 rounded"
                />
                <span class="text-xs font-extrabold text-lime-950">
                  {adEnabled() ? 'Đang bật quảng cáo' : 'Đang tắt quảng cáo'}
                </span>
              </label>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-3">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">
                    Tiêu đề bảng thông báo
                  </label>
                  <input
                    type="text"
                    value={adTitle()}
                    onInput={(e) => setAdTitle(e.currentTarget.value)}
                    placeholder="Mở khóa tập truyện"
                    class="w-full px-3.5 py-2 rounded-xl bg-lime-50/50 border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                  />
                </div>
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">
                    Lời nhắn hướng dẫn người nghe
                  </label>
                  <textarea
                    rows={2}
                    value={adDesc()}
                    onInput={(e) => setAdDesc(e.currentTarget.value)}
                    placeholder="Nhấn vào liên kết tài trợ bên dưới, sau đó quay lại trang này..."
                    class="w-full px-3.5 py-2 rounded-xl bg-lime-50/50 border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                  />
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">
                  Danh sách link quảng cáo (mỗi dòng 1 link — tự động xoay vòng)
                </label>
                <textarea
                  rows={4}
                  value={adUrlsText()}
                  onInput={(e) => setAdUrlsText(e.currentTarget.value)}
                  placeholder={'https://link-quang-cao-1.com\nhttps://link-quang-cao-2.com'}
                  class="w-full px-3.5 py-2 rounded-xl bg-lime-50/50 border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                />
              </div>
            </div>

            <div class="flex justify-end">
              <button
                type="submit"
                disabled={savingAd()}
                class="px-5 py-2 rounded-xl bg-lime-600 hover:bg-lime-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Save class="w-4 h-4" />
                {savingAd() ? 'Đang lưu...' : 'Lưu cài đặt quảng cáo'}
              </button>
            </div>
          </form>

          <Show when={!usingCloudStories()}>
            <div class="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-3">
              <p class="text-xs sm:text-sm text-amber-900 font-medium">
                Kho truyện hiện đang dùng dữ liệu mặc định. Bạn có thể bấm nút bên cạnh để nạp sẵn{' '}
                <strong>{stories().length} truyện</strong> lên hệ thống để chỉnh sửa trực tiếp.
              </p>
              <button
                onClick={handleSeed}
                disabled={saving()}
                class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Database class="w-4 h-4" /> Nạp truyện mẫu lên hệ thống
              </button>
            </div>
          </Show>

          {/* Danh sách truyện */}
          <div class="bg-white/95 border border-lime-200 rounded-3xl p-4 sm:p-6 shadow-md shadow-lime-900/5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h2 class="text-base font-extrabold text-lime-950">
                Danh sách truyện ({filteredList().length})
              </h2>
              <div class="relative w-full sm:w-72">
                <Search class="w-4 h-4 text-lime-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search()}
                  onInput={(e) => setSearch(e.currentTarget.value)}
                  placeholder="Lọc theo tên truyện, thể loại..."
                  class="w-full pl-9 pr-4 py-2 rounded-xl bg-lime-50/70 border border-lime-200 text-sm focus:outline-none focus:border-lime-500"
                />
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-lime-200 text-xs font-extrabold text-lime-900 uppercase">
                    <th class="py-3 px-2">Truyện</th>
                    <th class="py-3 px-2 hidden md:table-cell">Thể loại</th>
                    <th class="py-3 px-2 hidden sm:table-cell">Giọng đọc</th>
                    <th class="py-3 px-2 text-center">Số tập</th>
                    <th class="py-3 px-2 hidden sm:table-cell">Trạng thái</th>
                    <th class="py-3 px-2 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-lime-100 text-sm">
                  <For each={filteredList()}>
                    {(story) => (
                      <tr class="hover:bg-lime-50/80 transition">
                        <td class="py-3 px-2">
                          <div class="flex items-center gap-3">
                            <img
                              src={story.cover}
                              alt={story.title}
                              class="w-11 h-14 rounded-lg object-cover shrink-0 border border-lime-200"
                            />
                            <div class="min-w-0">
                              <p class="font-bold text-slate-900 line-clamp-1">{story.title}</p>
                              <p class="text-xs text-slate-500">{story.author}</p>
                              <Show when={story.featured}>
                                <span class="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800">
                                  Đề cử Banner
                                </span>
                              </Show>
                            </div>
                          </div>
                        </td>
                        <td class="py-3 px-2 hidden md:table-cell">
                          <span class="px-2.5 py-1 rounded-lg bg-lime-100 text-lime-900 text-xs font-semibold">
                            {story.genre}
                          </span>
                        </td>
                        <td class="py-3 px-2 hidden sm:table-cell text-slate-600 text-xs">
                          {story.narrator}
                        </td>
                        <td class="py-3 px-2 text-center font-bold text-lime-800">
                          {story.chapters.length}
                        </td>
                        <td class="py-3 px-2 hidden sm:table-cell">
                          <span
                            class={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              story.status === 'Full'
                                ? 'bg-lime-200 text-lime-950'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {story.status}
                          </span>
                        </td>
                        <td class="py-3 px-2 text-right">
                          <div class="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => openEditForm(story)}
                              class="p-2 rounded-xl bg-lime-100 hover:bg-lime-200 text-lime-900 transition cursor-pointer"
                              title="Chỉnh sửa truyện & tập"
                            >
                              <Pencil class="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(story)}
                              class="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition cursor-pointer"
                              title="Xóa truyện"
                            >
                              <Trash2 class="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </For>
                </tbody>
              </table>
            </div>
          </div>
        </Show>
      </main>

      {/* MODAL THÊM / SỬA TRUYỆN */}
      <Show when={editingOpen()}>
        <div
          class="fixed inset-0 z-50 bg-lime-950/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => setEditingOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            class="bg-white border border-lime-300 rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div class="px-6 py-4 bg-gradient-to-r from-lime-300 via-lime-200 to-green-200 border-b border-lime-300 flex items-center justify-between">
              <h3 class="text-lg font-extrabold text-lime-950">
                {isNew() ? 'Thêm Truyện Audio Mới' : `Chỉnh sửa: ${title()}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingOpen(false)}
                class="p-1.5 rounded-full text-lime-900 hover:bg-white/60 cursor-pointer"
              >
                <X class="w-5 h-5" />
              </button>
            </div>

            <div class="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5 bg-lime-50/40">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="block text-xs font-bold text-slate-700 mb-1">Tên truyện *</label>
                  <input
                    type="text"
                    required
                    value={title()}
                    onInput={(e) => setTitle(e.currentTarget.value)}
                    placeholder="Ví dụ: Kiếm Lai Tiên Giới"
                    class="w-full px-3.5 py-2 rounded-xl bg-white border border-lime-300 text-sm focus:outline-none focus:border-lime-600"
                  />
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Tác giả</label>
                  <input
                    type="text"
                    value={author()}
                    onInput={(e) => setAuthor(e.currentTarget.value)}
                    placeholder="Tên tác giả"
                    class="w-full px-3.5 py-2 rounded-xl bg-white border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                  />
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Giọng đọc (MC)</label>
                  <input
                    type="text"
                    value={narrator()}
                    onInput={(e) => setNarrator(e.currentTarget.value)}
                    placeholder="Ví dụ: MC Ngọc Ánh"
                    class="w-full px-3.5 py-2 rounded-xl bg-white border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                  />
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Thể loại</label>
                  <select
                    value={genre()}
                    onChange={(e) => setGenre(e.currentTarget.value)}
                    class="w-full px-3.5 py-2 rounded-xl bg-white border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                  >
                    <For each={GENRES.filter((g) => g !== 'Tất cả')}>
                      {(g) => <option value={g}>{g}</option>}
                    </For>
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Trạng thái</label>
                  <select
                    value={status()}
                    onChange={(e) => setStatus(e.currentTarget.value as 'Full' | 'Đang ra')}
                    class="w-full px-3.5 py-2 rounded-xl bg-white border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                  >
                    <option value="Đang ra">Đang ra</option>
                    <option value="Full">Full</option>
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Lượt nghe hiển thị</label>
                  <input
                    type="text"
                    value={views()}
                    onInput={(e) => setViews(e.currentTarget.value)}
                    placeholder="Ví dụ: 12.5K"
                    class="w-full px-3.5 py-2 rounded-xl bg-white border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                  />
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Điểm sao</label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={rating()}
                      onInput={(e) => setRating(Number(e.currentTarget.value))}
                      class="w-full px-3 py-2 rounded-xl bg-white border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Năm</label>
                    <input
                      type="number"
                      value={year()}
                      onInput={(e) => setYear(Number(e.currentTarget.value))}
                      class="w-full px-3 py-2 rounded-xl bg-white border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                    />
                  </div>
                </div>

                <div class="sm:col-span-2">
                  <label class="block text-xs font-bold text-slate-700 mb-1">Link ảnh bìa</label>
                  <div class="flex items-center gap-3">
                    <input
                      type="url"
                      value={cover()}
                      onInput={(e) => setCover(e.currentTarget.value)}
                      placeholder="https://..."
                      class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                    />
                    <Show when={cover()}>
                      <img
                        src={cover()}
                        alt="Preview"
                        class="w-10 h-12 rounded-lg object-cover border border-lime-300 shrink-0"
                      />
                    </Show>
                  </div>
                </div>

                <div class="sm:col-span-2">
                  <label class="block text-xs font-bold text-slate-700 mb-1">Tóm tắt nội dung</label>
                  <textarea
                    rows={2}
                    value={description()}
                    onInput={(e) => setDescription(e.currentTarget.value)}
                    placeholder="Giới thiệu ngắn gọn về cốt truyện..."
                    class="w-full px-3.5 py-2 rounded-xl bg-white border border-lime-200 text-sm focus:outline-none focus:border-lime-600"
                  />
                </div>

                <div class="sm:col-span-2">
                  <label class="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={featured()}
                      onChange={(e) => setFeatured(e.currentTarget.checked)}
                      class="w-4 h-4 accent-lime-600 rounded"
                    />
                    <span class="text-xs font-bold text-lime-950">
                      Hiển thị trên Banner Đề Cử đầu trang chủ
                    </span>
                  </label>
                </div>
              </div>

              {/* NHẬP HÀNG LOẠT TẬP TỪ INTERNET ARCHIVE */}
              <div class="p-4 rounded-2xl bg-lime-100/80 border border-lime-300 space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <label class="text-xs font-extrabold text-lime-950">
                    Nhập nhanh nhiều tập từ Internet Archive
                  </label>
                  <a
                    href="https://archive.org/upload"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-[11px] font-bold text-lime-800 hover:underline inline-flex items-center gap-1"
                  >
                    Mở trang tải file lên Archive <ExternalLink class="w-3 h-3" />
                  </a>
                </div>
                <textarea
                  rows={2}
                  value={bulkInput()}
                  onInput={(e) => setBulkInput(e.currentTarget.value)}
                  placeholder="Dán link trang bộ truyện trên Internet Archive (ví dụ: https://archive.org/details/ten-truyen) hoặc dán nhiều link .mp3 (mỗi dòng 1 link)..."
                  class="w-full px-3 py-2 rounded-xl bg-white border border-lime-300 text-xs focus:outline-none focus:border-lime-600"
                />
                <Show when={bulkError()}>
                  <p class="text-xs text-red-600 font-medium">{bulkError()}</p>
                </Show>
                <div class="flex justify-end">
                  <button
                    type="button"
                    disabled={importingBulk() || !bulkInput().trim()}
                    onClick={handleBulkImport}
                    class="px-3.5 py-1.5 rounded-xl bg-lime-700 hover:bg-lime-800 disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition"
                  >
                    {importingBulk() ? 'Đang lấy danh sách tập...' : 'Lấy danh sách tập tự động'}
                  </button>
                </div>
              </div>

              {/* Quản lý danh sách tập / chương */}
              <div class="pt-3 border-t border-lime-200">
                <div class="flex items-center justify-between mb-3">
                  <h4 class="text-sm font-extrabold text-lime-950">
                    Danh sách tập / chương ({chapters.length})
                  </h4>
                  <button
                    type="button"
                    onClick={addChapterRow}
                    class="px-3 py-1.5 rounded-xl bg-lime-600 hover:bg-lime-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus class="w-3.5 h-3.5" /> Thêm 1 tập
                  </button>
                </div>

                <div class="space-y-2.5">
                  <For each={chapters}>
                    {(ch, idx) => (
                      <div class="p-3 rounded-2xl bg-white border border-lime-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <div class="sm:col-span-1">
                          <input
                            type="number"
                            value={ch.number}
                            onInput={(e) =>
                              setChapters(idx(), 'number', Number(e.currentTarget.value))
                            }
                            class="w-full px-2 py-1.5 rounded-lg bg-lime-50 border border-lime-200 text-xs font-bold text-center"
                            title="Số tập"
                          />
                        </div>
                        <div class="sm:col-span-4">
                          <input
                            type="text"
                            required
                            value={ch.title}
                            onInput={(e) => setChapters(idx(), 'title', e.currentTarget.value)}
                            placeholder="Tên chương..."
                            class="w-full px-2.5 py-1.5 rounded-lg bg-lime-50/50 border border-lime-200 text-xs font-medium"
                          />
                        </div>
                        <div class="sm:col-span-5">
                          <input
                            type="url"
                            required
                            value={ch.audioUrl}
                            onInput={(e) => setChapters(idx(), 'audioUrl', e.currentTarget.value)}
                            placeholder="Dán link file âm thanh (.mp3)..."
                            class="w-full px-2.5 py-1.5 rounded-lg bg-lime-50/50 border border-lime-200 text-xs"
                          />
                        </div>
                        <div class="sm:col-span-1">
                          <input
                            type="text"
                            value={ch.duration}
                            onInput={(e) => setChapters(idx(), 'duration', e.currentTarget.value)}
                            placeholder="20:00"
                            class="w-full px-2 py-1.5 rounded-lg bg-lime-50/50 border border-lime-200 text-xs text-center"
                            title="Thời lượng"
                          />
                        </div>
                        <div class="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeChapterRow(idx())}
                            class="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                            title="Xóa tập này"
                          >
                            <Trash2 class="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </div>

            <div class="px-6 py-3.5 bg-white border-t border-lime-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingOpen(false)}
                class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving()}
                class="px-5 py-2 rounded-xl bg-lime-600 hover:bg-lime-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Save class="w-4 h-4" /> {saving() ? 'Đang lưu...' : 'Lưu truyện'}
              </button>
            </div>
          </form>
        </div>
      </Show>
    </div>
  );
}