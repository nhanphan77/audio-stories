import { createSignal, createMemo, For, Show } from 'solid-js';
import { Search, Headphones, Play, Clock } from 'lucide-solid';
import { STORIES, GENRES, Story } from './data/stories';
import { progressMap, playChapter } from './store/playerStore';
import AudioPlayer from './components/AudioPlayer';
import StoryModal from './components/StoryModal';

export default function App() {
  const [search, setSearch] = createSignal('');
  const [selectedGenre, setSelectedGenre] = createSignal('Tất cả');
  const [activeStory, setActiveStory] = createSignal<Story | null>(null);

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
        return story && chapter ? { story, chapter, time: prog.time } : null;
      })
      .filter(Boolean) as { story: Story; chapter: Story['chapters'][0]; time: number }[];
  });

  return (
    <div class="min-h-screen pb-32">
      {/* Navbar */}
      <header class="sticky top-0 z-30 bg-slate-950/85 backdrop-blur-md border-b border-slate-800/80">
        <div class="max-w-6xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center shadow-lg">
              <Headphones class="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 class="text-lg font-bold tracking-tight text-white">Audio Truyện</h1>
              <p class="text-[11px] text-slate-400 leading-none">Nghe truyện hay mỗi ngày</p>
            </div>
          </div>

          <div class="relative w-full sm:w-80">
            <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search()}
              onInput={(e) => setSearch(e.currentTarget.value)}
              placeholder="Tìm tên truyện, tác giả, MC..."
              class="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
        </div>
      </header>

      <main class="max-w-6xl mx-auto px-4 pt-6 space-y-8">
        {/* Mục Tiếp tục nghe */}
        <Show when={continueListening().length > 0}>
          <section>
            <h2 class="text-base font-semibold text-white mb-3 flex items-center gap-2">
              <Clock class="w-4 h-4 text-rose-400" /> Tiếp tục nghe
            </h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <For each={continueListening().slice(0, 3)}>
                {(item) => (
                  <button
                    onClick={() => playChapter(item.story, item.chapter, item.time)}
                    class="flex items-center gap-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-rose-500/50 transition text-left cursor-pointer"
                  >
                    <img
                      src={item.story.cover}
                      alt={item.story.title}
                      class="w-14 h-14 rounded-lg object-cover shrink-0"
                    />
                    <div class="min-w-0 flex-1">
                      <p class="text-sm font-semibold text-white truncate">{item.story.title}</p>
                      <p class="text-xs text-slate-400 truncate mt-0.5">{item.chapter.title}</p>
                    </div>
                    <div class="w-8 h-8 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                      <Play class="w-4 h-4 ml-0.5" />
                    </div>
                  </button>
                )}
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
                  class={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                    selectedGenre() === genre
                      ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                      : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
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
                  class="group bg-slate-900/80 border border-slate-800/80 rounded-2xl overflow-hidden hover:border-rose-500/50 hover:-translate-y-0.5 transition cursor-pointer flex flex-col"
                >
                  <div class="relative aspect-[3/4] overflow-hidden bg-slate-800">
                    <img
                      src={story.cover}
                      alt={story.title}
                      loading="lazy"
                      class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span class="absolute top-2.5 left-2.5 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-black/70 backdrop-blur-sm text-white">
                      {story.status}
                    </span>
                    <span class="absolute bottom-2.5 right-2.5 px-2 py-0.5 text-[11px] rounded-md bg-black/70 text-slate-200 flex items-center gap-1">
                      <Headphones class="w-3 h-3 text-rose-400" /> {story.views}
                    </span>
                  </div>
                  <div class="p-3.5 flex-1 flex flex-col">
                    <span class="text-[11px] font-medium text-rose-400">{story.genre}</span>
                    <h3 class="text-sm font-semibold text-white mt-0.5 line-clamp-2 group-hover:text-rose-300 transition">
                      {story.title}
                    </h3>
                    <p class="text-xs text-slate-400 mt-auto pt-2 truncate">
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
      <AudioPlayer />
    </div>
  );
}