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
          class="fixed inset-0 z-50 bg-lime-950/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={props.onClose}
        >
          <div
            class="bg-white border border-lime-300 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div class="p-5 flex gap-4 bg-gradient-to-r from-lime-300 via-lime-200 to-green-200 text-lime-950 border-b border-lime-300 relative">
              <img
                src={story().cover}
                alt={story().title}
                class="w-24 h-32 rounded-xl object-cover shrink-0 shadow-md border-2 border-white/80"
              />
              <div class="flex-1 min-w-0 pr-6">
                <div class="flex items-center gap-2 mb-1.5">
                  <span class="px-2.5 py-0.5 text-xs rounded-full bg-lime-600 text-white font-semibold">
                    {story().genre}
                  </span>
                  <span class="px-2.5 py-0.5 text-xs rounded-full bg-white/75 text-lime-900 font-medium">
                    {story().status}
                  </span>
                </div>
                <h2 class="text-xl font-bold text-lime-950 leading-snug">{story().title}</h2>
                <p class="text-xs text-lime-900/80 mt-1">
                  Tác giả: {story().author} • Giọng đọc: {story().narrator}
                </p>
                <p class="text-sm text-lime-950/85 mt-2 line-clamp-2">{story().description}</p>
              </div>
              <button
                onClick={props.onClose}
                class="absolute top-4 right-4 p-1.5 rounded-lg text-lime-900 hover:bg-white/60 cursor-pointer"
              >
                <X class="w-5 h-5" />
              </button>
            </div>

            <div class="p-4 overflow-y-auto flex-1 space-y-2 bg-lime-50/60">
              <div class="flex items-center justify-between text-xs text-lime-900 uppercase tracking-wider font-bold px-2 pb-1">
                <span>Danh sách chương ({story().chapters.length})</span>
                <span class="flex items-center gap-1">
                  <Headphones class="w-3.5 h-3.5 text-lime-700" /> {story().views} lượt nghe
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
                          ? 'bg-lime-600 text-white shadow-sm'
                          : 'bg-white hover:bg-lime-100/80 text-slate-800 border border-lime-200/80'
                      }`}
                    >
                      <div class="flex items-center gap-3 min-w-0">
                        <Show
                          when={active() && isPlaying()}
                          fallback={
                            <Play
                              class={`w-4 h-4 shrink-0 ${active() ? 'text-white' : 'text-lime-700'}`}
                            />
                          }
                        >
                          <Volume2 class="w-4 h-4 text-white animate-pulse shrink-0" />
                        </Show>
                        <span class="text-sm font-semibold truncate">{chapter.title}</span>
                      </div>
                      <span
                        class={`text-xs tabular-nums ml-3 ${active() ? 'text-lime-100' : 'text-slate-500'}`}
                      >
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