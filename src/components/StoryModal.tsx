import { For, Show, createSignal } from 'solid-js';
import {
  X,
  Play,
  Headphones,
  Volume2,
  Star,
  ListMusic,
  LayoutGrid,
} from 'lucide-solid';
import { Story } from '../data/stories';
import { currentChapter, isPlaying, playChapter, progressMap } from '../store/playerStore';

interface Props {
  story: Story | null;
  onClose: () => void;
}

export default function StoryModal(props: Props) {
  const [viewMode, setViewMode] = createSignal<'list' | 'grid'>('list');

  return (
    <Show when={props.story}>
      {(story) => {
        const saved = () => progressMap[story().id];
        const savedChapter = () =>
          story().chapters.find((c) => c.id === saved()?.chapterId) || story().chapters[0];

        return (
          <div
            class="fixed inset-0 z-50 bg-lime-950/55 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
            onClick={props.onClose}
          >
            <div
              class="bg-white border border-lime-300 rounded-3xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Banner điện ảnh kiểu trang chi tiết Anime */}
              <div class="relative p-5 sm:p-6 bg-lime-950 text-white overflow-hidden">
                <img
                  src={story().cover}
                  alt=""
                  class="absolute inset-0 w-full h-full object-cover blur-md scale-110 opacity-40"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-lime-950 via-lime-950/75 to-lime-950/40" />

                <button
                  onClick={props.onClose}
                  class="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/35 text-white hover:bg-lime-400 hover:text-lime-950 transition cursor-pointer"
                >
                  <X class="w-4 h-4" />
                </button>

                <div class="relative z-10 flex flex-col sm:flex-row gap-5 items-center sm:items-end">
                  <img
                    src={story().cover}
                    alt={story().title}
                    class="w-28 sm:w-32 aspect-[3/4] rounded-2xl object-cover shrink-0 shadow-xl border-2 border-lime-300/70"
                  />
                  <div class="flex-1 min-w-0 text-center sm:text-left">
                    <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
                      <span class="px-2.5 py-0.5 text-xs rounded-full bg-lime-400 text-lime-950 font-extrabold">
                        {story().genre}
                      </span>
                      <span class="px-2.5 py-0.5 text-xs rounded-full bg-white/15 text-white font-semibold">
                        {story().status}
                      </span>
                      <span class="px-2.5 py-0.5 text-xs rounded-full bg-white/15 text-amber-300 font-bold flex items-center gap-1">
                        <Star class="w-3 h-3 fill-amber-300" /> {story().rating}
                      </span>
                      <span class="text-xs text-lime-200 flex items-center gap-1">
                        <Headphones class="w-3.5 h-3.5" /> {story().views}
                      </span>
                    </div>

                    <h2 class="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                      {story().title}
                    </h2>
                    <p class="text-xs text-lime-200 mt-1">
                      Tác giả: {story().author} • Giọng đọc: {story().narrator}
                    </p>
                    <p class="text-xs sm:text-sm text-slate-200 mt-2 line-clamp-2">
                      {story().description}
                    </p>

                    <div class="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                      <button
                        onClick={() =>
                          playChapter(story(), savedChapter(), saved()?.time)
                        }
                        class="px-5 py-2 rounded-full bg-lime-400 hover:bg-lime-300 text-lime-950 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow-lg transition cursor-pointer"
                      >
                        <Play class="w-4 h-4 fill-lime-950" />
                        {saved() ? `Nghe tiếp Tập ${savedChapter().number}` : 'Nghe từ đầu'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Danh sách tập / chương */}
              <div class="p-4 sm:p-5 overflow-y-auto flex-1 bg-lime-50/70">
                <div class="flex items-center justify-between mb-3">
                  <span class="text-xs font-extrabold text-lime-950 uppercase tracking-wider">
                    Danh sách tập ({story().chapters.length})
                  </span>
                  <div class="flex items-center gap-1 bg-lime-200/70 p-1 rounded-xl">
                    <button
                      onClick={() => setViewMode('list')}
                      class={`p-1.5 rounded-lg transition cursor-pointer ${
                        viewMode() === 'list' ? 'bg-lime-600 text-white' : 'text-lime-900'
                      }`}
                      title="Dạng danh sách"
                    >
                      <ListMusic class="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setViewMode('grid')}
                      class={`p-1.5 rounded-lg transition cursor-pointer ${
                        viewMode() === 'grid' ? 'bg-lime-600 text-white' : 'text-lime-900'
                      }`}
                      title="Dạng ô tập Anime"
                    >
                      <LayoutGrid class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <Show
                  when={viewMode() === 'list'}
                  fallback={
                    <div class="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                      <For each={story().chapters}>
                        {(chapter) => {
                          const active = () => currentChapter()?.id === chapter.id;
                          return (
                            <button
                              onClick={() => playChapter(story(), chapter)}
                              class={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                                active()
                                  ? 'bg-lime-600 text-white shadow-md shadow-lime-600/25'
                                  : 'bg-white hover:bg-lime-200/70 text-lime-950 border border-lime-200'
                              }`}
                            >
                              <Show when={active() && isPlaying()}>
                                <Volume2 class="w-3.5 h-3.5 animate-pulse" />
                              </Show>
                              <span>Tập {chapter.number}</span>
                            </button>
                          );
                        }}
                      </For>
                    </div>
                  }
                >
                  <div class="space-y-2">
                    <For each={story().chapters}>
                      {(chapter) => {
                        const active = () => currentChapter()?.id === chapter.id;
                        return (
                          <button
                            onClick={() => playChapter(story(), chapter)}
                            class={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-left transition cursor-pointer ${
                              active()
                                ? 'bg-lime-600 text-white shadow-md shadow-lime-600/20'
                                : 'bg-white hover:bg-lime-100/80 text-slate-800 border border-lime-200/80'
                            }`}
                          >
                            <div class="flex items-center gap-3 min-w-0">
                              <span
                                class={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                                  active()
                                    ? 'bg-white/20 text-white'
                                    : 'bg-lime-100 text-lime-800'
                                }`}
                              >
                                <Show
                                  when={active() && isPlaying()}
                                  fallback={chapter.number}
                                >
                                  <Volume2 class="w-3.5 h-3.5 animate-pulse" />
                                </Show>
                              </span>
                              <span class="text-sm font-semibold truncate">{chapter.title}</span>
                            </div>
                            <span
                              class={`text-xs tabular-nums ml-3 ${
                                active() ? 'text-lime-100' : 'text-slate-500'
                              }`}
                            >
                              {chapter.duration}
                            </span>
                          </button>
                        );
                      }}
                    </For>
                  </div>
                </Show>
              </div>
            </div>
          </div>
        );
      }}
    </Show>
  );
}