import { For, Show } from 'solid-js';
import { X, Play, Headphones, Volume2 } from 'lucide-solid';
import { Story } from '../data/stories';
import { currentChapter, isPlaying, playChapter } from '../store/playerStore';

interface Props {
  story: Story | null;
  onClose: () => void;
}

export default function StoryModal(props: Props) {
  return (
    <Show when={props.story}>
      {(story) => (
        <div
          class="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={props.onClose}
        >
          <div
            class="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div class="p-5 flex gap-4 border-b border-slate-800 relative">
              <img
                src={story().cover}
                alt={story().title}
                class="w-24 h-32 rounded-xl object-cover shrink-0 shadow-md"
              />
              <div class="flex-1 min-w-0 pr-6">
                <div class="flex items-center gap-2 mb-1">
                  <span class="px-2 py-0.5 text-xs rounded-full bg-rose-500/20 text-rose-300 font-medium">
                    {story().genre}
                  </span>
                  <span class="px-2 py-0.5 text-xs rounded-full bg-slate-800 text-slate-300">
                    {story().status}
                  </span>
                </div>
                <h2 class="text-xl font-bold text-white leading-snug">{story().title}</h2>
                <p class="text-xs text-slate-400 mt-1">
                  Tác giả: {story().author} • Giọng đọc: {story().narrator}
                </p>
                <p class="text-sm text-slate-300 mt-2 line-clamp-2">{story().description}</p>
              </div>
              <button
                onClick={props.onClose}
                class="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              >
                <X class="w-5 h-5" />
              </button>
            </div>

            <div class="p-4 overflow-y-auto flex-1 space-y-2">
              <div class="flex items-center justify-between text-xs text-slate-400 uppercase tracking-wider px-2 pb-1">
                <span>Danh sách chương ({story().chapters.length})</span>
                <span class="flex items-center gap-1">
                  <Headphones class="w-3.5 h-3.5" /> {story().views} lượt nghe
                </span>
              </div>

              <For each={story().chapters}>
                {(chapter) => {
                  const active = () => currentChapter()?.id === chapter.id;
                  return (
                    <button
                      onClick={() => playChapter(story(), chapter)}
                      class={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition cursor-pointer ${
                        active()
                          ? 'bg-rose-500/15 border border-rose-500/40 text-rose-200'
                          : 'bg-slate-800/60 hover:bg-slate-800 text-slate-200 border border-transparent'
                      }`}
                    >
                      <div class="flex items-center gap-3 min-w-0">
                        <Show
                          when={active() && isPlaying()}
                          fallback={<Play class="w-4 h-4 text-rose-400 shrink-0" />}
                        >
                          <Volume2 class="w-4 h-4 text-rose-400 animate-pulse shrink-0" />
                        </Show>
                        <span class="text-sm font-medium truncate">{chapter.title}</span>
                      </div>
                      <span class="text-xs text-slate-400 tabular-nums ml-3">
                        {chapter.duration}
                      </span>
                    </button>
                  );
                }}
              </For>
            </div>
          </div>
        </div>
      )}
    </Show>
  );
}