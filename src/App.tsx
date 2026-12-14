import { createSignal, createMemo, For, Show, onMount } from 'solid-js';
import { Search, Headphones, Play, Clock, History, LogOut, User as UserIcon } from 'lucide-solid';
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
    <div class="min-h-screen bg-slate-50 text-slate-900 pb-32">
      <header class="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div class="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 flex items-center justify-center shadow-md shadow-blue-600/20">
              <Headphones class="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 class="text-lg font-bold tracking-tight text-slate-900">Audio Truyện</h1>
              <p class="text-[11px] text-slate-500 leading-none">Nghe truyện hay mỗi ngày</p>
            </div>
          </div>

          <div class="relative flex-1 min-w-[200px] max-w-sm order-3 sm:order-2 w-full sm:w-auto">
            <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search()}
              onInput={(e) => setSearch(e.currentTarget.value)}
              placeholder="Tìm tên truyện, tác giả, MC..."
              class="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 transition"
            />
          </div>

          <div class="flex items-center gap-2 order-2 sm:order-3">
            <button
              onClick={() => setHistoryOpen(true)}
              class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-sm font-medium flex items-center gap-1.5 transition cursor-pointer"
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
                  class="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-sm shadow-blue-600/20 transition cursor-pointer"
                >
                  <UserIcon class="w-4 h-4" />
                  <span>Đăng nhập</span>
                </button>
              }
            >
              {(u) => (
                <div class="flex items-center gap-2 pl-2.5 pr-1.5 py-1 rounded-xl bg-blue-50 border border-blue-200">
                  <span class="text-xs font-semibold text-blue-800 max-w-[120px] truncate">
                    {u().displayName || u().email}
                  </span>
                  <button
                    onClick={() => signOut()}
                    class="p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 transition cursor-pointer"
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

      <main class="max-w-6xl mx-auto px-4 pt-6 space-y-8">
        <Show when={continueListening().length > 0}>
          <section>
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
                <Clock class="w-4 h-4 text-blue-600" /> Tiếp tục nghe
              </h2>
              <button
                onClick={() => setHistoryOpen(true)}
                class="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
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
                      class="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md transition text-left cursor-pointer"
                    >
                      <img
                        src={item.story.cover}
                        alt={item.story.title}
                        class="w-14 h-14 rounded-lg object-cover shrink-0"
                      />
                      <div class="min-w-0 flex-1">
                        <p class="text-sm font-semibold text-slate-900 truncate">
                          {item.story.title}
                        </p>
                        <p class="text-xs text-slate-500 truncate mt-0.5">{item.chapter.title}</p>
                        <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
                          <div
                            class="h-full bg-blue-600 rounded-full"
                            style={{ width: `${percent()}%` }}
                          />
                        </div>
                      </div>
                      <div class="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Play class="w-4 h-4 ml-0.5" />
                      </div>
                    </button>
                  );
                }}
              </For>
            </div>
          </section>
        </Show>

        <section>
          <div class="flex items-center gap-2 overflow-x-auto pb-2">
            <For each={GENRES}>
              {(genre) => (
                <button
                  onClick={() => setSelectedGenre(genre)}
                  class={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                    selectedGenre() === genre
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600'
                  }`}
                >
                  {genre}
                </button>
              )}
            </For>
          </div>
        </section>

        <section>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            <For each={filteredStories()}>
              {(story) => (
                <div
                  onClick={() => setActiveStory(story)}
                  class="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-blue-400 hover:shadow-lg hover:shadow-blue-600/5 hover:-translate-y-0.5 transition cursor-pointer flex flex-col"
                >
                  <div class="relative aspect-[3/4] overflow-hidden bg-slate-100">
                    <img
                      src={story.cover}
                      alt={story.title}
                      loading="lazy"
                      class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-md bg-blue-600/90 backdrop-blur-sm text-white">
                      {story.status}
                    </span>
                    <span class="absolute bottom-2.5 right-2.5 px-2 py-0.5 text-[11px] font-medium rounded-md bg-white/90 text-slate-800 flex items-center gap-1 shadow-sm">
                      <Headphones class="w-3 h-3 text-blue-600" /> {story.views}
                    </span>
                  </div>
                  <div class="p-3.5 flex-1 flex flex-col">
                    <span class="text-[11px] font-semibold text-blue-600">{story.genre}</span>
                    <h3 class="text-sm font-bold text-slate-900 mt-0.5 line-clamp-2 group-hover:text-blue-600 transition">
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