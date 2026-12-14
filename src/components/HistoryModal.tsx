import { For, Show, createMemo } from 'solid-js';
import { X, Play, Trash2, History } from 'lucide-solid';
import { STORIES, Story } from '../data/stories';
import {
  progressMap,
  playChapter,
  removeHistoryItem,
  clearAllHistory,
} from '../store/playerStore';
import { user } from '../store/authStore';

interface Props {
  open: boolean;
  onClose: () => void;
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function HistoryModal(props: Props) {
  const items = createMemo(() => {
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
    <Show when={props.open}>
      <div
        class="fixed inset-0 z-50 bg-blue-950/45 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={props.onClose}
      >
        <div
          class="bg-white border border-blue-200 rounded-2xl max-w-xl w-full max-h-[82vh] flex flex-col overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div class="p-4 sm:p-5 border-b border-blue-100 bg-blue-50/70 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-bold text-blue-950 flex items-center gap-2">
                <History class="w-5 h-5 text-blue-600" /> Lịch sử đã nghe
              </h2>
              <p class="text-xs text-slate-600 mt-0.5">
                {user()
                  ? `Tài khoản: ${user()!.displayName || user()!.email}`
                  : 'Đăng nhập để giữ lịch sử nghe trên mọi thiết bị của bạn.'}
              </p>
            </div>
            <div class="flex items-center gap-2">
              <Show when={items().length > 0}>
                <button
                  onClick={() => clearAllHistory()}
                  class="text-xs text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg font-medium transition cursor-pointer"
                >
                  Xóa tất cả
                </button>
              </Show>
              <button
                onClick={props.onClose}
                class="p-1.5 rounded-lg text-slate-400 hover:bg-blue-100 hover:text-blue-700 cursor-pointer"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <div class="p-4 overflow-y-auto flex-1 space-y-2.5 bg-blue-50/30">
            <Show
              when={items().length > 0}
              fallback={
                <div class="py-12 text-center text-sm text-slate-400">
                  Bạn chưa nghe truyện nào gần đây.
                </div>
              }
            >
              <For each={items()}>
                {(item) => {
                  const percent = () =>
                    item.prog.duration > 0
                      ? Math.min(100, Math.round((item.prog.time / item.prog.duration) * 100))
                      : 0;
                  return (
                    <div class="flex items-center gap-3 p-3 rounded-xl bg-white border border-blue-100 hover:border-blue-400 transition shadow-sm">
                      <img
                        src={item.story.cover}
                        alt={item.story.title}
                        class="w-14 h-14 rounded-lg object-cover shrink-0"
                      />
                      <div class="min-w-0 flex-1">
                        <p class="text-sm font-semibold text-slate-900 truncate">
                          {item.story.title}
                        </p>
                        <p class="text-xs text-blue-700 truncate">{item.chapter.title}</p>
                        <div class="flex items-center gap-2 mt-1.5">
                          <div class="flex-1 h-1.5 bg-blue-100 rounded-full overflow-hidden">
                            <div
                              class="h-full bg-blue-600 rounded-full"
                              style={{ width: `${percent()}%` }}
                            />
                          </div>
                          <span class="text-[11px] text-slate-500 tabular-nums">
                            {formatTime(item.prog.time)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          playChapter(item.story, item.chapter, item.prog.time);
                          props.onClose();
                        }}
                        class="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shrink-0 cursor-pointer transition"
                        title="Nghe tiếp"
                      >
                        <Play class="w-4 h-4 ml-0.5" />
                      </button>
                      <button
                        onClick={() => removeHistoryItem(item.story.id)}
                        class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        title="Xóa khỏi lịch sử"
                      >
                        <Trash2 class="w-4 h-4" />
                      </button>
                    </div>
                  );
                }}
              </For>
            </Show>
          </div>
        </div>
      </div>
    </Show>
  );
}