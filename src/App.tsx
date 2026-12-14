import { createSignal, createMemo, For, Show, onMount } from 'solid-js';
import {
  Search,
  Headphones,
  Play,
  Clock,
  History,
  LogOut,
  User as UserIcon,
  Sparkles,
} from 'lucide-solid';
import { STORIES, GENRES, Story } from './data/stories';
import { progressMap, playChapter } from './store/playerStore';
import { user, initAuth, signOut } from './store/authStore';
import AudioPlayer from './components/AudioPlayer';
import StoryModal from './components/StoryModal';
import AuthModal from './components/AuthModal';
import HistoryModal from './components/HistoryModal';

export default function App() {
  const [search, setSearch] = createSignal('');
  const [selectedGenre, setSelectedGenre] = createSignal('Tất cả');
  const [activeStory, setActiveStory] = createSignal<Story | null>(null);
  const [authOpen, setAuthOpen] = createSignal(false);
  const [historyOpen, setHistoryOpen] = createSignal(false);

  onMount(() => {
    initAuth();
  });

  const filteredStories = createMemo(() => {
    const q = search().trim().toLowerCase();
    return STORIES.filter((story) => {
      const matchGenre =
        selectedGenre() === 'Tất cả' || story.genre === selectedGenre();
      const matchQuery =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.author.toLowerCase().includes(q) ||
        story.narrator.toLowerCase().includes(q);
      return matchGenre && matchQuery;
    });
  });

  const continueListening = createMemo(() => {
    return Object.values(progressMap)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((prog) => {
        const story = STORIES.find((s) => s.id === prog.storyId);
        const chapter = story?.chapters.find((c) => c.id === prog.chapterId);
        return story && chapter ? { story, chapter, prog } : null;
      })
      .filter(Boolean) as {
        story: Story;
        chapter: Story['chapters'][0];
        prog: (typeof progressMap)[string];
      }[];
  });

  return (
    <div class="min-h-screen bg-gradient-to-b from-blue-100/80 via-sky-50 to-blue-100/60 text-slate-900 pb-32">
      {/* Header xanh lam chủ đạo */}
      <header class="sticky top-0 z-30 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 text-white shadow-md shadow-blue-900/15">
        <div class="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-sm">
              <Headphones class="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 class="text-lg font-bold tracking-tight text-white">Mặc Hà Audio</h1>
              <p class="text-[11px] text-blue-100 leading-none">Nghe truyện hay mỗi ngày</p>
            </div>
          </div>

          <div class="relative flex-1 min-w-[200px] max-w-sm order-3 sm:order-2 w-full sm:w-auto">
            <Search class="w-4 h-4 text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search()}
              onInput={(e) => setSearch(e.currentTarget.value)}
              placeholder="Tìm tên truyện, tác giả, giọng đọc..."
              class="w-full pl-10 pr-4 py-2 rounded-xl bg-white/95 border border-blue-300/60 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-300 transition shadow-sm"
            />
          </div>

          <div class="flex items-center gap-2 order-2 sm:order-3">
            <button
              onClick={() => setHistoryOpen(true)}
              class="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-sm font-medium flex items-center gap-1.5 transition cursor-pointer"
              title="Lịch sử đã nghe"
            >
              <History class="w-4 h-4" />
              <span class="hidden md:inline">Lịch sử</span>
            </button>

            <Show
              when={user()}
              fallback={
                <button
                  onClick={() => setAuthOpen(true)}
                  class="px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 text-blue-700 text-sm font-semibold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                >
                  <UserIcon class="w-4 h-4" />
                  <span>Đăng nhập</span>
                </button>
              }
            >
              {(u) => (
                <div class="flex items-center gap-2 pl-2.5 pr-1.5 py-1 rounded-xl bg-white/15 border border-white/25">
                  <span class="text-xs font-semibold text-white max-w-[120px] truncate">
                    {u().displayName || u().email}
                  </span>
                  <button
                    onClick={() => signOut()}
                    class="p-1.5 rounded-lg text-blue-100 hover:bg-white/20 hover:text-white transition cursor-pointer"
                    title="Đăng xuất"
                  >
                    <LogOut class="w-4 h-4" />
                  </button>
                </div>
              )}
            </Show>
          </div>
        </div>
      </header>

      <main class="max-w-6xl mx-auto px-4 pt-6 space-y-7">
        {/* Banner giới thiệu */}
        <section class="rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 p-5 sm:p-6 text-white shadow-lg shadow-blue-600/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-xs font-semibold mb-2">
              <Sparkles class="w-3.5 h-3.5" /> Mặc Hà Audio • Nghe miễn phí
            </span>
            <h2 class="text-xl sm:text-2xl font-bold tracking-tight">
              Thư viện Truyện Audio chọn lọc
            </h2>
            <p class="text-sm text-blue-100 mt-1">
              Hẹn giờ tắt trước khi ngủ, chỉnh tốc độ đọc và tự động lưu chương đang nghe.
            </p>
          </div>
          <button
            onClick={() => {
              if (STORIES[0]) setActiveStory(STORIES[0]);
            }}
            class="px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-semibold text-sm flex items-center gap-2 shadow-md transition shrink-0 cursor-pointer"
          >
            <Play class="w-4 h-4 fill-blue-700" /> Nghe ngay
          </button>
        </section>

        {/* Mục Tiếp tục nghe */}
        <Show when={continueListening().length > 0}>
          <section class="bg-blue-200/40 border border-blue-200/90 rounded-2xl p-4 sm:p-5">
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-base font-bold text-blue-950 flex items-center gap-2">
                <Clock class="w-4 h-4 text-blue-600" /> Tiếp tục nghe
              </h2>
              <button
                onClick={() => setHistoryOpen(true)}
                class="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                Xem tất cả
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <For each={continueListening().slice(0, 3)}>
                {(item) => {
                  const percent = () =>
                    item.prog.duration > 0
                      ? Math.min(100, Math.round((item.prog.time / item.prog.duration) * 100))
                      : 0;
                  return (
                    <button
                      onClick={() => playChapter(item.story, item.chapter, item.prog.time)}
                      class="flex items-center gap-3 p-3 rounded-xl bg-white/95 border border-blue-200 hover:border-blue-500 hover:shadow-md hover:shadow-blue-600/10 transition text-left cursor-pointer"
                    >
                      <img
                        src={item.story.cover}
                        alt={item.story.title}
                        class="w-14 h-14 rounded-lg object-cover shrink-0 border border-blue-100"
                      />
                      <div class="min-w-0 flex-1">
                        <p class="text-sm font-semibold text-slate-900 truncate">
                          {item.story.title}
                        </p>
                        <p class="text-xs text-blue-700 truncate mt-0.5">{item.chapter.title}</p>
                        <div class="w-full h-1.5 bg-blue-100 rounded-full overflow-hidden mt-2">
                          <div
                            class="h-full bg-blue-600 rounded-full"
                            style={{ width: `${percent()}%` }}
                          />
                        </div>
                      </div>
                      <div class="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Play class="w-4 h-4 ml-0.5" />
                      </div>
                    </button>
                  );
                }}
              </For>
            </div>
          </section>
        </Show>

        {/* Bộ lọc thể loại */}
        <section>
          <div class="flex items-center gap-2 overflow-x-auto pb-2">
            <For each={GENRES}>
              {(genre) => (
                <button
                  onClick={() => setSelectedGenre(genre)}
                  class={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                    selectedGenre() === genre
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'bg-white/90 text-blue-800 border border-blue-200 hover:bg-blue-100 hover:border-blue-400'
                  }`}
                >
                  {genre}
                </button>
              )}
            </For>
          </div>
        </section>

        {/* Danh sách truyện */}
        <section>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            <For each={filteredStories()}>
              {(story) => (
                <div
                  onClick={() => setActiveStory(story)}
                  class="group bg-white/95 border border-blue-200/80 rounded-2xl overflow-hidden hover:border-blue-500 hover:shadow-xl hover:shadow-blue-600/15 hover:-translate-y-0.5 transition cursor-pointer flex flex-col"
                >
                  <div class="relative aspect-[3/4] overflow-hidden bg-blue-100">
                    <img
                      src={story.cover}
                      alt={story.title}
                      loading="lazy"
                      class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-md bg-blue-600/95 text-white shadow-sm">
                      {story.status}
                    </span>
                    <span class="absolute bottom-2.5 right-2.5 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-blue-950/75 text-white flex items-center gap-1 backdrop-blur-sm">
                      <Headphones class="w-3 h-3 text-sky-300" /> {story.views}
                    </span>
                  </div>
                  <div class="p-3.5 flex-1 flex flex-col bg-gradient-to-b from-white to-blue-50/40">
                    <span class="text-[11px] font-bold text-blue-600 uppercase tracking-wide">
                      {story.genre}
                    </span>
                    <h3 class="text-sm font-bold text-slate-900 mt-0.5 line-clamp-2 group-hover:text-blue-700 transition">
                      {story.title}
                    </h3>
                    <p class="text-xs text-slate-500 mt-auto pt-2 truncate">
                      {story.narrator} • {story.chapters.length} chương
                    </p>
                  </div>
                </div>
              )}
            </For>
          </div>
        </section>
      </main>

      <StoryModal story={activeStory()} onClose={() => setActiveStory(null)} />
      <AuthModal open={authOpen()} onClose={() => setAuthOpen(false)} />
      <HistoryModal open={historyOpen()} onClose={() => setHistoryOpen(false)} />
      <AudioPlayer />
    </div>
  );
}