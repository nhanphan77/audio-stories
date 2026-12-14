import { createSignal, createMemo, For, Show, onMount, onCleanup } from 'solid-js';
import {
  Search,
  Headphones,
  Play,
  Clock,
  History,
  LogOut,
  User as UserIcon,
  Star,
  Flame,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Info,
  Sparkles,
  ShieldCheck,
} from 'lucide-solid';
import { GENRES, Story } from './data/stories';
import { stories, fetchStories } from './store/storyStore';
import { progressMap, playChapter } from './store/playerStore';
import { user, initAuth, signOut } from './store/authStore';
import AudioPlayer from './components/AudioPlayer';
import StoryModal from './components/StoryModal';
import AuthModal from './components/AuthModal';
import HistoryModal from './components/HistoryModal';
import AdminPage from './components/AdminPage';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)
  ?.trim()
  .toLowerCase();

export default function App() {
  const [route, setRoute] = createSignal(window.location.pathname);
  const [search, setSearch] = createSignal('');
  const [selectedGenre, setSelectedGenre] = createSignal('Tất cả');
  const [statusFilter, setStatusFilter] = createSignal<'Tất cả' | 'Full' | 'Đang ra'>('Tất cả');
  const [rankTab, setRankTab] = createSignal<'Ngày' | 'Tuần' | 'Tháng'>('Ngày');
  const [activeStory, setActiveStory] = createSignal<Story | null>(null);
  const [authOpen, setAuthOpen] = createSignal(false);
  const [historyOpen, setHistoryOpen] = createSignal(false);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isAdmin = createMemo(() => {
    const email = user()?.email?.toLowerCase();
    return Boolean(ADMIN_EMAIL && email && email === ADMIN_EMAIL);
  });

  const featuredStories = createMemo(() => {
    const list = stories().filter((s) => s.featured);
    return list.length > 0 ? list : stories().slice(0, 3);
  });

  const [heroIndex, setHeroIndex] = createSignal(0);

  onMount(() => {
    initAuth();
    fetchStories();

    const onPopState = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', onPopState);

    const timer = window.setInterval(() => {
      const len = featuredStories().length;
      if (len > 1) setHeroIndex((i) => (i + 1) % len);
    }, 6500);

    onCleanup(() => {
      window.removeEventListener('popstate', onPopState);
      window.clearInterval(timer);
    });
  });

  const currentHero = () => {
    const list = featuredStories();
    return list[heroIndex() % Math.max(1, list.length)] || stories()[0];
  };

  const filteredStories = createMemo(() => {
    const q = search().trim().toLowerCase();
    return stories().filter((story) => {
      const matchGenre = selectedGenre() === 'Tất cả' || story.genre === selectedGenre();
      const matchStatus = statusFilter() === 'Tất cả' || story.status === statusFilter();
      const matchQuery =
        !q ||
        story.title.toLowerCase().includes(q) ||
        story.author.toLowerCase().includes(q) ||
        story.narrator.toLowerCase().includes(q);
      return matchGenre && matchStatus && matchQuery;
    });
  });

  const rankedStories = createMemo(() => {
    const list = [...stories()];
    if (rankTab() === 'Tuần') return list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (rankTab() === 'Tháng') return list.reverse();
    return list;
  });

  const continueListening = createMemo(() => {
    return Object.values(progressMap)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((prog) => {
        const story = stories().find((s) => s.id === prog.storyId);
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
    <>
      <Show
        when={route() !== '/admin'}
        fallback={
          <>
            <AdminPage
              isAdmin={isAdmin()}
              onBackHome={() => navigate('/')}
              onOpenAuth={() => setAuthOpen(true)}
            />
            <AuthModal open={authOpen()} onClose={() => setAuthOpen(false)} />
          </>
        }
      >
        <div class="min-h-screen bg-gradient-to-b from-lime-100/75 via-lime-50 to-green-50/70 text-slate-900 pb-36">
          {/* Navbar */}
          <header class="sticky top-0 z-30 bg-lime-200/80 backdrop-blur-xl border-b border-lime-300/80 shadow-sm">
            <div class="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => {
                  setSelectedGenre('Tất cả');
                  setStatusFilter('Tất cả');
                  setSearch('');
                }}
                class="flex items-center gap-2.5 cursor-pointer group"
              >
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-lime-500 to-green-600 flex items-center justify-center shadow-md shadow-lime-600/25 group-hover:scale-105 transition">
                  <Headphones class="w-5 h-5 text-white" />
                </div>
                <div class="text-left">
                  <h1 class="text-lg sm:text-xl font-black tracking-tight text-hologram leading-none">
                    Mặc Hà Audio
                  </h1>
                  <p class="text-[11px] font-medium text-lime-800/80 mt-0.5">
                    Thế giới truyện nói đặc sắc
                  </p>
                </div>
              </button>

              <div class="relative flex-1 min-w-[200px] max-w-md order-3 sm:order-2 w-full sm:w-auto">
                <Search class="w-4 h-4 text-lime-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search()}
                  onInput={(e) => setSearch(e.currentTarget.value)}
                  placeholder="Tìm tên truyện, tác giả, giọng đọc..."
                  class="w-full pl-10 pr-4 py-2 rounded-full bg-white/90 border border-lime-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-lime-500/50 transition shadow-inner"
                />
              </div>

              <div class="flex items-center gap-2 order-2 sm:order-3">
                {/* Nút Quản trị chỉ hiện cho tài khoản Admin */}
                <Show when={isAdmin()}>
                  <button
                    onClick={() => navigate('/admin')}
                    class="px-3.5 py-2 rounded-full bg-lime-950 hover:bg-lime-900 text-lime-300 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                  >
                    <ShieldCheck class="w-4 h-4" />
                    <span>Quản trị</span>
                  </button>
                </Show>

                <button
                  onClick={() => setHistoryOpen(true)}
                  class="px-3.5 py-2 rounded-full bg-white/80 hover:bg-white border border-lime-300 text-lime-950 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  <History class="w-4 h-4 text-lime-700" />
                  <span class="hidden md:inline">Lịch sử</span>
                </button>

                <Show
                  when={user()}
                  fallback={
                    <button
                      onClick={() => setAuthOpen(true)}
                      class="px-4 py-2 rounded-full bg-gradient-to-r from-lime-600 to-green-600 hover:from-lime-700 hover:to-green-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-md shadow-lime-600/25 transition cursor-pointer"
                    >
                      <UserIcon class="w-4 h-4" />
                      <span>Đăng nhập</span>
                    </button>
                  }
                >
                  {(u) => (
                    <div class="flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-full bg-white/90 border border-lime-300 shadow-xs">
                      <span class="text-xs font-bold text-lime-950 max-w-[110px] truncate">
                        {u().displayName || u().email}
                      </span>
                      <button
                        onClick={() => signOut()}
                        class="p-1.5 rounded-full text-lime-800 hover:bg-lime-200/80 transition cursor-pointer"
                        title="Đăng xuất"
                      >
                        <LogOut class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </Show>
              </div>
            </div>
          </header>

          <main class="max-w-7xl mx-auto px-4 pt-5 space-y-8">
            {/* HERO SPOTLIGHT CAROUSEL */}
            <Show when={!search().trim() && selectedGenre() === 'Tất cả' && currentHero()}>
              <section class="relative rounded-3xl overflow-hidden border border-lime-300/90 shadow-xl shadow-lime-900/10 bg-lime-950 min-h-[320px] sm:min-h-[370px] flex items-center">
                <img
                  src={currentHero().cover}
                  alt=""
                  class="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-45 transition-all duration-700"
                />
                <div class="absolute inset-0 bg-gradient-to-r from-lime-950/95 via-lime-950/75 to-lime-900/35" />

                <div class="relative z-10 w-full p-6 sm:p-9 flex flex-col md:flex-row items-center gap-6 md:gap-9">
                  <div
                    onClick={() => setActiveStory(currentHero())}
                    class="w-36 sm:w-44 aspect-[3/4] rounded-2xl overflow-hidden shrink-0 border-2 border-lime-300/70 shadow-2xl shadow-black/50 cursor-pointer group relative"
                  >
                    <img
                      src={currentHero().cover}
                      alt={currentHero().title}
                      class="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div class="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <div class="w-12 h-12 rounded-full bg-lime-400 text-lime-950 flex items-center justify-center shadow-lg">
                        <Play class="w-6 h-6 fill-lime-950 ml-0.5" />
                      </div>
                    </div>
                  </div>

                  <div class="flex-1 text-center md:text-left text-white">
                    <div class="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
                      <span class="px-3 py-1 rounded-full bg-lime-400 text-lime-950 text-xs font-extrabold tracking-wide flex items-center gap-1 shadow-sm">
                        <Sparkles class="w-3.5 h-3.5" /> #
                        {(heroIndex() % Math.max(1, featuredStories().length)) + 1} ĐỀ CỬ HÔM NAY
                      </span>
                      <span class="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-lime-200 text-xs font-semibold">
                        {currentHero().genre}
                      </span>
                      <span class="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-amber-300 text-xs font-bold flex items-center gap-1">
                        <Star class="w-3.5 h-3.5 fill-amber-300" /> {currentHero().rating}
                      </span>
                      <span class="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-white/90 text-xs font-medium">
                        {currentHero().year} • {currentHero().chapters.length} chương
                      </span>
                    </div>

                    <h2 class="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight drop-shadow-sm">
                      {currentHero().title}
                    </h2>
                    <p class="text-xs sm:text-sm text-lime-200 font-medium mt-1.5">
                      Tác giả: {currentHero().author} • Giọng đọc: {currentHero().narrator}
                    </p>
                    <p class="text-sm text-slate-200/90 mt-3 max-w-2xl line-clamp-2 sm:line-clamp-3 leading-relaxed">
                      {currentHero().description}
                    </p>

                    <div class="mt-5 flex flex-wrap items-center justify-center md:justify-start gap-3">
                      <Show when={currentHero().chapters.length > 0}>
                        <button
                          onClick={() => playChapter(currentHero(), currentHero().chapters[0])}
                          class="px-6 py-2.5 rounded-full bg-lime-400 hover:bg-lime-300 text-lime-950 font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-lime-400/25 transition cursor-pointer"
                        >
                          <Play class="w-4 h-4 fill-lime-950" /> Nghe ngay
                        </button>
                      </Show>
                      <button
                        onClick={() => setActiveStory(currentHero())}
                        class="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white font-semibold text-sm flex items-center gap-1.5 border border-white/20 transition cursor-pointer"
                      >
                        <Info class="w-4 h-4" /> Danh sách chương
                      </button>
                    </div>
                  </div>
                </div>

                <Show when={featuredStories().length > 1}>
                  <div class="absolute bottom-4 right-5 z-20 flex items-center gap-2">
                    <div class="flex items-center gap-1.5 mr-2">
                      <For each={featuredStories()}>
                        {(_, idx) => (
                          <button
                            onClick={() => setHeroIndex(idx())}
                            class={`h-2 rounded-full transition-all cursor-pointer ${
                              heroIndex() % featuredStories().length === idx()
                                ? 'w-7 bg-lime-400'
                                : 'w-2 bg-white/40 hover:bg-white/70'
                            }`}
                          />
                        )}
                      </For>
                    </div>
                    <button
                      onClick={() =>
                        setHeroIndex(
                          (i) => (i - 1 + featuredStories().length) % featuredStories().length
                        )
                      }
                      class="w-8 h-8 rounded-full bg-black/40 hover:bg-lime-400 hover:text-lime-950 text-white flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
                    >
                      <ChevronLeft class="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setHeroIndex((i) => (i + 1) % featuredStories().length)}
                      class="w-8 h-8 rounded-full bg-black/40 hover:bg-lime-400 hover:text-lime-950 text-white flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
                    >
                      <ChevronRight class="w-4 h-4" />
                    </button>
                  </div>
                </Show>
              </section>
            </Show>

            {/* TIẾP TỤC NGHE */}
            <Show when={continueListening().length > 0}>
              <section>
                <div class="flex items-center justify-between mb-3.5">
                  <h2 class="text-lg font-extrabold text-lime-950 flex items-center gap-2">
                    <span class="w-1.5 h-6 rounded-full bg-lime-600 inline-block" />
                    <Clock class="w-5 h-5 text-lime-700" /> Tiếp Tục Nghe
                  </h2>
                  <button
                    onClick={() => setHistoryOpen(true)}
                    class="text-xs font-bold text-lime-800 hover:text-lime-600 cursor-pointer"
                  >
                    Xem toàn bộ →
                  </button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <For each={continueListening().slice(0, 3)}>
                    {(item) => {
                      const percent = () =>
                        item.prog.duration > 0
                          ? Math.min(100, Math.round((item.prog.time / item.prog.duration) * 100))
                          : 0;
                      return (
                        <button
                          onClick={() => playChapter(item.story, item.chapter, item.prog.time)}
                          class="group flex items-center gap-3.5 p-3 rounded-2xl bg-white/90 border border-lime-200 hover:border-lime-500 hover:shadow-lg hover:shadow-lime-500/10 transition text-left cursor-pointer"
                        >
                          <div class="relative w-16 h-16 rounded-xl overflow-hidden shrink-0">
                            <img
                              src={item.story.cover}
                              alt={item.story.title}
                              class="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                            />
                            <div class="absolute inset-0 bg-black/30 flex items-center justify-center">
                              <Play class="w-5 h-5 text-white fill-white ml-0.5" />
                            </div>
                          </div>
                          <div class="min-w-0 flex-1">
                            <p class="text-sm font-bold text-slate-900 truncate group-hover:text-lime-700 transition">
                              {item.story.title}
                            </p>
                            <p class="text-xs font-medium text-lime-700 truncate mt-0.5">
                              {item.chapter.title}
                            </p>
                            <div class="flex items-center gap-2 mt-2">
                              <div class="flex-1 h-1.5 bg-lime-100 rounded-full overflow-hidden">
                                <div
                                  class="h-full bg-gradient-to-r from-lime-500 to-green-600 rounded-full"
                                  style={{ width: `${percent()}%` }}
                                />
                              </div>
                              <span class="text-[11px] font-bold text-lime-800">{percent()}%</span>
                            </div>
                          </div>
                        </button>
                      );
                    }}
                  </For>
                </div>
              </section>
            </Show>

            {/* BỐ CỤC 2 CỘT */}
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              <div class="lg:col-span-8 space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <h2 class="text-lg font-extrabold text-lime-950 flex items-center gap-2">
                    <span class="w-1.5 h-6 rounded-full bg-lime-600 inline-block" />
                    <Flame class="w-5 h-5 text-lime-600" /> Truyện Mới Cập Nhật
                  </h2>

                  <div class="flex items-center gap-1 p-1 rounded-full bg-lime-200/70 border border-lime-300/70">
                    <For each={['Tất cả', 'Full', 'Đang ra'] as const}>
                      {(st) => (
                        <button
                          onClick={() => setStatusFilter(st)}
                          class={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                            statusFilter() === st
                              ? 'bg-lime-600 text-white shadow-sm'
                              : 'text-lime-900 hover:bg-white/60'
                          }`}
                        >
                          {st}
                        </button>
                      )}
                    </For>
                  </div>
                </div>

                <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  <For each={GENRES}>
                    {(genre) => (
                      <button
                        onClick={() => setSelectedGenre(genre)}
                        class={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition cursor-pointer ${
                          selectedGenre() === genre
                            ? 'bg-lime-600 text-white shadow-md shadow-lime-600/25'
                            : 'bg-white/90 text-lime-900 border border-lime-200 hover:bg-lime-200/70 hover:border-lime-400'
                        }`}
                      >
                        {genre}
                      </button>
                    )}
                  </For>
                </div>

                <Show
                  when={filteredStories().length > 0}
                  fallback={
                    <div class="py-16 text-center rounded-2xl bg-white/80 border border-lime-200 text-slate-500 text-sm">
                      Không tìm thấy truyện phù hợp với bộ lọc hiện tại.
                    </div>
                  }
                >
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
                    <For each={filteredStories()}>
                      {(story) => (
                        <div
                          onClick={() => setActiveStory(story)}
                          class="group bg-white rounded-2xl overflow-hidden border border-lime-200/90 hover:border-lime-500 hover:shadow-xl hover:shadow-lime-600/15 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col"
                        >
                          <div class="relative aspect-[3/4] overflow-hidden bg-lime-100">
                            <img
                              src={story.cover}
                              alt={story.title}
                              loading="lazy"
                              class="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                            />
                            <div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                            <div class="absolute inset-0 bg-lime-950/35 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center justify-center">
                              <div class="w-12 h-12 rounded-full bg-lime-400 text-lime-950 flex items-center justify-center shadow-xl scale-90 group-hover:scale-100 transition">
                                <Play class="w-5 h-5 fill-lime-950 ml-0.5" />
                              </div>
                            </div>

                            <div class="absolute top-2.5 left-2.5 flex flex-col gap-1">
                              <span
                                class={`px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded-md shadow-sm ${
                                  story.status === 'Full'
                                    ? 'bg-lime-500 text-lime-950'
                                    : 'bg-emerald-600 text-white'
                                }`}
                              >
                                {story.status} • {story.chapters.length} tập
                              </span>
                            </div>

                            <div class="absolute bottom-2 inset-x-2.5 flex items-center justify-between text-[11px] font-bold text-white">
                              <span class="flex items-center gap-1 text-amber-300">
                                <Star class="w-3 h-3 fill-amber-300" /> {story.rating}
                              </span>
                              <span class="flex items-center gap-1 text-lime-200">
                                <Headphones class="w-3 h-3" /> {story.views}
                              </span>
                            </div>
                          </div>

                          <div class="p-3.5 flex-1 flex flex-col">
                            <span class="text-[10px] font-extrabold text-lime-700 uppercase tracking-wider">
                              {story.genre}
                            </span>
                            <h3 class="text-sm font-bold text-slate-900 mt-1 line-clamp-2 group-hover:text-lime-700 transition leading-snug">
                              {story.title}
                            </h3>
                            <p class="text-xs text-slate-500 mt-auto pt-2 truncate">
                              {story.narrator}
                            </p>
                          </div>
                        </div>
                      )}
                    </For>
                  </div>
                </Show>
              </div>

              {/* CỘT PHẢI: Bảng Xếp Hạng */}
              <aside class="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
                <div class="bg-white/90 backdrop-blur-sm border border-lime-200/90 rounded-3xl p-5 shadow-md shadow-lime-900/5">
                  <div class="flex items-center justify-between gap-2 mb-4">
                    <h2 class="text-base font-extrabold text-lime-950 flex items-center gap-1.5">
                      <TrendingUp class="w-5 h-5 text-lime-600" /> Bảng Xếp Hạng
                    </h2>
                    <div class="flex items-center gap-1 bg-lime-100 p-1 rounded-xl">
                      <For each={['Ngày', 'Tuần', 'Tháng'] as const}>
                        {(tab) => (
                          <button
                            onClick={() => setRankTab(tab)}
                            class={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                              rankTab() === tab
                                ? 'bg-lime-600 text-white shadow-xs'
                                : 'text-lime-900 hover:bg-lime-200/60'
                            }`}
                          >
                            {tab}
                          </button>
                        )}
                      </For>
                    </div>
                  </div>

                  <div class="space-y-3">
                    <For each={rankedStories().slice(0, 5)}>
                      {(story, idx) => {
                        const rank = idx() + 1;
                        const rankBadgeClass =
                          rank === 1
                            ? 'bg-amber-400 text-amber-950 shadow-amber-400/40'
                            : rank === 2
                              ? 'bg-slate-300 text-slate-900'
                              : rank === 3
                                ? 'bg-orange-300 text-orange-950'
                                : 'bg-lime-100 text-lime-800';
                        return (
                          <button
                            onClick={() => setActiveStory(story)}
                            class="w-full flex items-center gap-3 p-2 rounded-2xl hover:bg-lime-100/70 transition text-left cursor-pointer group"
                          >
                            <div
                              class={`w-8 h-8 rounded-xl font-black text-sm flex items-center justify-center shrink-0 shadow-sm ${rankBadgeClass}`}
                            >
                              {rank < 10 ? `0${rank}` : rank}
                            </div>
                            <img
                              src={story.cover}
                              alt={story.title}
                              class="w-12 h-16 rounded-xl object-cover shrink-0 border border-lime-200 group-hover:scale-105 transition"
                            />
                            <div class="min-w-0 flex-1">
                              <p class="text-sm font-bold text-slate-900 truncate group-hover:text-lime-700 transition">
                                {story.title}
                              </p>
                              <p class="text-xs text-slate-500 truncate mt-0.5">
                                {story.genre} • {story.narrator}
                              </p>
                              <div class="flex items-center gap-3 mt-1 text-[11px] font-semibold">
                                <span class="text-lime-700 flex items-center gap-1">
                                  <Headphones class="w-3 h-3" /> {story.views}
                                </span>
                                <span class="text-amber-600 flex items-center gap-0.5">
                                  <Star class="w-3 h-3 fill-amber-400 text-amber-400" />{' '}
                                  {story.rating}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      }}
                    </For>
                  </div>
                </div>

                <div class="bg-gradient-to-br from-lime-200/70 to-green-100/70 border border-lime-300/80 rounded-3xl p-5">
                  <h3 class="text-sm font-extrabold text-lime-950 mb-3">Khám Phá Thể Loại</h3>
                  <div class="flex flex-wrap gap-2">
                    <For each={GENRES.filter((g) => g !== 'Tất cả')}>
                      {(g) => (
                        <button
                          onClick={() => setSelectedGenre(g)}
                          class={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                            selectedGenre() === g
                              ? 'bg-lime-600 text-white shadow-sm'
                              : 'bg-white/85 text-lime-900 hover:bg-white border border-lime-200'
                          }`}
                        >
                          # {g}
                        </button>
                      )}
                    </For>
                  </div>
                </div>
              </aside>
            </div>
          </main>

          <StoryModal story={activeStory()} onClose={() => setActiveStory(null)} />
          <AuthModal open={authOpen()} onClose={() => setAuthOpen(false)} />
          <HistoryModal open={historyOpen()} onClose={() => setHistoryOpen(false)} />
        </div>
      </Show>

      {/* Trình phát luôn chạy xuyên suốt dù chuyển trang */}
      <AudioPlayer />
    </>
  );
}