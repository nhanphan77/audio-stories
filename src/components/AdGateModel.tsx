import { createSignal, createEffect, onMount, onCleanup, Show } from 'solid-js';
import { ExternalLink, Lock, Play, X, Sparkles } from 'lucide-solid';
import {
  pendingPlayback,
  confirmAdAndPlay,
  cancelPendingPlayback,
} from '../store/playerStore';
import { adConfig, getNextAdUrl } from '../store/adStore';

export default function AdGateModal() {
  const [adClicked, setAdClicked] = createSignal(false);
  const [clickedAt, setClickedAt] = createSignal(0);
  const [currentAdUrl, setCurrentAdUrl] = createSignal('');

  createEffect(() => {
    const pending = pendingPlayback();
    if (pending) {
      setAdClicked(false);
      setClickedAt(0);
      setCurrentAdUrl(getNextAdUrl());
    }
  });

  onMount(() => {
    const handleReturnToTab = () => {
      if (
        pendingPlayback() &&
        adClicked() &&
        document.visibilityState === 'visible' &&
        Date.now() - clickedAt() >= 1000
      ) {
        confirmAdAndPlay();
      }
    };

    document.addEventListener('visibilitychange', handleReturnToTab);
    window.addEventListener('focus', handleReturnToTab);

    onCleanup(() => {
      document.removeEventListener('visibilitychange', handleReturnToTab);
      window.removeEventListener('focus', handleReturnToTab);
    });
  });

  const handleLinkClick = () => {
    setAdClicked(true);
    setClickedAt(Date.now());
  };

  return (
    <Show when={pendingPlayback()}>
      {(pending) => (
        <div
          class="fixed inset-0 z-[60] bg-lime-950/65 backdrop-blur-md flex items-center justify-center p-4"
          onClick={cancelPendingPlayback}
        >
          <div
            class="bg-white border-2 border-lime-300 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header xanh nõn chuối */}
            <div class="p-5 bg-gradient-to-r from-lime-300 via-lime-200 to-green-200 border-b border-lime-300 flex items-center justify-between">
              <div class="flex items-center gap-2 text-lime-950 font-extrabold text-base">
                <span class="w-8 h-8 rounded-xl bg-lime-600 text-white flex items-center justify-center shadow-xs">
                  <Lock class="w-4 h-4" />
                </span>
                <span>{adConfig().title}</span>
              </div>
              <button
                onClick={cancelPendingPlayback}
                class="p-1.5 rounded-full text-lime-900 hover:bg-white/60 transition cursor-pointer"
                title="Đóng"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <div class="p-6 space-y-5">
              {/* Thông tin tập sắp nghe */}
              <div class="flex items-center gap-3.5 p-3 rounded-2xl bg-lime-50 border border-lime-200">
                <img
                  src={pending().story.cover}
                  alt={pending().story.title}
                  class="w-14 h-16 rounded-xl object-cover shrink-0 border border-lime-300"
                />
                <div class="min-w-0 flex-1">
                  <span class="text-[11px] font-bold text-lime-700 uppercase">
                    Tập đang chọn
                  </span>
                  <p class="text-sm font-extrabold text-slate-900 truncate">
                    {pending().story.title}
                  </p>
                  <p class="text-xs font-medium text-lime-800 truncate mt-0.5">
                    {pending().chapter.title}
                  </p>
                </div>
              </div>

              {/* Lời nhắc hướng dẫn */}
              <p class="text-sm text-slate-600 leading-relaxed text-center">
                {adConfig().description}
              </p>

              {/* Nút mở link quảng cáo */}
              <div class="space-y-2.5">
                <a
                  href={currentAdUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleLinkClick}
                  class="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-lime-600 to-green-600 hover:from-lime-700 hover:to-green-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-lime-600/25 transition"
                >
                  <Sparkles class="w-4 h-4" />
                  <span>Nhấn vào liên kết để mở khóa</span>
                  <ExternalLink class="w-4 h-4" />
                </a>

                {/* Dự phòng nếu người dùng mở trên trình duyệt nội bộ không tự bắt sự kiện quay lại tab */}
                <Show when={adClicked()}>
                  <button
                    type="button"
                    onClick={confirmAdAndPlay}
                    class="w-full py-3 px-5 rounded-2xl bg-lime-100 hover:bg-lime-200 text-lime-950 font-extrabold text-sm flex items-center justify-center gap-2 border border-lime-300 transition cursor-pointer"
                  >
                    <Play class="w-4 h-4 fill-lime-950" />
                    <span>Đã xem xong — Nghe tiếp ngay</span>
                  </button>
                </Show>
              </div>
            </div>
          </div>
        </div>
      )}
    </Show>
  );
}