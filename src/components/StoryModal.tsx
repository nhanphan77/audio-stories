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
          class="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={props.onClose}
        >
          <div
            class="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div class="p-5 flex gap-4 border-b border-slate-200 bg-gradient-to-r from-blue-50/70 to-white relative">
              <img
                src={story().cover}
                alt={story().title}
                class="w-24 h-32 rounded-xl object-cover shrink-0 shadow-md border border-slate-200"
              />
              <div class="flex-1 min-w-0 pr-6">
                <div class="flex items-center gap-2 mb-1.5">
                  <span class="px-2.5 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700 font-semibold">
                    {story().genre}
                  </span>
                  <span class="px-2.5 py-0.5 text-xs rounded-full bg-slate-100 text-slate-600 font-medium">
                    {story().status}
                  </span>
                </div>
                <h2 class="text-xl font-bold text-slate-900 leading-snug">{story().title}</h2>
                <p class="text-xs text-slate-500 mt-1">
                  Tác giả: {story().author} • Giọng đọc: {story().narrator}
                </p>
                <p class="text-sm text-slate-600 mt-2 line-clamp-2">{story().description}</p>
              </div>
              <button
                onClick={props.onClose}
                class="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X class="w-5 h-5" />
              </button>
            </div>

            <div class="p-4 overflow-y-auto flex-1 space-y-2">
              <div class="flex items-center justify-between text-xs text-slate-500 uppercase tracking-wider font-semibold px-2 pb-1">
                <span>Danh sách chương ({story().chapters.length})</span>
                <span class="flex items-center gap-1">
                  <Headphones class="w-3.5 h-3.5 text-blue-600" /> {story().views} lượt nghe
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
                          ? 'bg-blue-50 border border-blue-300 text-blue-800'
                          : 'bg-slate-50 hover:bg-blue-50/60 text-slate-800 border border-slate-200/70'
                      }`}
                    >
                      <div class="flex items-center gap-3 min-w-0">
                        <Show
                          when={active() && isPlaying()}
                          fallback={<Play class="w-4 h-4 text-blue-600 shrink-0" />}
                        >
                          <Volume2 class="w-4 h-4 text-blue-600 animate-pulse shrink-0" />
                        </Show>
                        <span class="text-sm font-medium truncate">{chapter.title}</span>
                      </div>
                      <span class="text-xs text-slate-500 tabular-nums ml-3">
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