import { Show, onMount } from 'solid-js';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  RotateCw,
  Moon,
} from 'lucide-solid';
import {
  currentStory,
  currentChapter,
  isPlaying,
  setIsPlaying,
  currentTime,
  setCurrentTime,
  duration,
  setDuration,
  playbackRate,
  sleepTimerMinutes,
  registerAudioElement,
  togglePlay,
  seekTo,
  skipBy,
  changeSpeed,
  setSleepTimer,
  saveCurrentProgress,
  playNextChapter,
  playPrevChapter,
} from '../store/playerStore';

function formatTime(sec: number) {
  if (!Number.isFinite(sec)) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function AudioPlayer() {
  let audioRef!: HTMLAudioElement;
  let lastSaved = 0;

  onMount(() => {
    registerAudioElement(audioRef);
  });

  const cycleSpeed = () => {
    const speeds = [0.75, 1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(playbackRate()) + 1) % speeds.length];
    changeSpeed(next);
  };

  const cycleSleepTimer = () => {
    const options: (number | null)[] = [null, 15, 30, 45, 60];
    const idx = options.indexOf(sleepTimerMinutes());
    setSleepTimer(options[(idx + 1) % options.length]);
  };

  return (
    <>
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          setCurrentTime(t);
          if (Math.abs(t - lastSaved) >= 5) {
            lastSaved = t;
            saveCurrentProgress(t);
          }
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => playNextChapter()}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <Show when={currentStory() && currentChapter()}>
        <div class="fixed bottom-3 inset-x-3 z-40 pointer-events-none">
          <div class="max-w-5xl mx-auto pointer-events-auto bg-white/90 backdrop-blur-xl border-2 border-lime-300/90 rounded-2xl px-4 py-3 shadow-2xl shadow-lime-950/15">
            <div class="flex flex-col gap-2">
              <div class="flex items-center gap-3 text-[11px] text-lime-900 font-bold">
                <span class="w-10 text-right tabular-nums">{formatTime(currentTime())}</span>
                <input
                  type="range"
                  min={0}
                  max={duration() || 100}
                  value={currentTime()}
                  onInput={(e) => seekTo(Number(e.currentTarget.value))}
                  class="flex-1 h-1.5 accent-lime-600 cursor-pointer bg-lime-200 rounded-lg"
                />
                <span class="w-10 tabular-nums">{formatTime(duration())}</span>
              </div>

              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="relative shrink-0">
                    <img
                      src={currentStory()!.cover}
                      alt={currentStory()!.title}
                      class={`w-11 h-11 rounded-xl object-cover border-2 border-lime-400 shadow-sm transition ${
                        isPlaying() ? 'ring-2 ring-lime-300 ring-offset-1' : ''
                      }`}
                    />
                  </div>
                  <div class="min-w-0">
                    <p class="text-sm font-extrabold text-lime-950 truncate">
                      {currentStory()!.title}
                    </p>
                    <p class="text-xs font-medium text-lime-700 truncate">
                      {currentChapter()!.title}
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-1.5 sm:gap-2.5">
                  <button
                    onClick={playPrevChapter}
                    class="p-2 text-lime-800 hover:bg-lime-100 rounded-full transition cursor-pointer"
                    title="Chương trước"
                  >
                    <SkipBack class="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => skipBy(-15)}
                    class="p-2 text-lime-800 hover:bg-lime-100 rounded-full transition hidden sm:inline-flex cursor-pointer"
                    title="Tua lùi 15 giây"
                  >
                    <RotateCcw class="w-4 h-4" />
                  </button>
                  <button
                    onClick={togglePlay}
                    class="w-10 h-10 rounded-full bg-gradient-to-br from-lime-500 to-green-600 hover:from-lime-600 hover:to-green-700 text-white flex items-center justify-center shadow-md shadow-lime-600/30 transition cursor-pointer"
                    title={isPlaying() ? 'Tạm dừng' : 'Phát'}
                  >
                    <Show when={isPlaying()} fallback={<Play class="w-5 h-5 ml-0.5 fill-white" />}>
                      <Pause class="w-5 h-5 fill-white" />
                    </Show>
                  </button>
                  <button
                    onClick={() => skipBy(15)}
                    class="p-2 text-lime-800 hover:bg-lime-100 rounded-full transition hidden sm:inline-flex cursor-pointer"
                    title="Tua tới 15 giây"
                  >
                    <RotateCw class="w-4 h-4" />
                  </button>
                  <button
                    onClick={playNextChapter}
                    class="p-2 text-lime-800 hover:bg-lime-100 rounded-full transition cursor-pointer"
                    title="Chương sau"
                  >
                    <SkipForward class="w-4 h-4" />
                  </button>
                </div>

                <div class="flex items-center gap-1.5">
                  <button
                    onClick={cycleSpeed}
                    class="px-2.5 py-1.5 rounded-xl bg-lime-100 hover:bg-lime-200 text-xs font-extrabold text-lime-900 transition cursor-pointer"
                    title="Tốc độ phát"
                  >
                    {playbackRate()}x
                  </button>
                  <button
                    onClick={cycleSleepTimer}
                    class={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                      sleepTimerMinutes()
                        ? 'bg-lime-600 text-white shadow-sm'
                        : 'bg-lime-100 hover:bg-lime-200 text-lime-900'
                    }`}
                    title="Hẹn giờ tắt"
                  >
                    <Moon class="w-3.5 h-3.5" />
                    <span class="hidden sm:inline">
                      {sleepTimerMinutes() ? `${sleepTimerMinutes()}p` : 'Hẹn giờ'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>
    </>
  );
}