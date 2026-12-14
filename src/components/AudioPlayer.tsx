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
        <div class="fixed bottom-0 inset-x-0 z-40 bg-lime-100/95 backdrop-blur-md border-t-2 border-lime-300 px-4 py-3 shadow-[0_-8px_28px_rgba(101,163,13,0.14)]">
          <div class="max-w-6xl mx-auto flex flex-col gap-2">
            <div class="flex items-center gap-3 text-xs text-lime-900 font-medium">
              <span class="w-10 text-right tabular-nums">{formatTime(currentTime())}</span>
              <input
                type="range"
                min={0}
                max={duration() || 100}
                value={currentTime()}
                onInput={(e) => seekTo(Number(e.currentTarget.value))}
                class="flex-1 h-1.5 accent-lime-600 cursor-pointer bg-lime-300/80 rounded-lg"
              />
              <span class="w-10 tabular-nums">{formatTime(duration())}</span>
            </div>

            <div class="flex items-center justify-between gap-4">
              <div class="flex items-center gap-3 min-w-0">
                <img
                  src={currentStory()!.cover}
                  alt={currentStory()!.title}
                  class="w-11 h-11 rounded-lg object-cover shrink-0 border-2 border-lime-300 shadow-sm"
                />
                <div class="min-w-0">
                  <p class="text-sm font-bold text-lime-950 truncate">
                    {currentStory()!.title}
                  </p>
                  <p class="text-xs text-lime-800 truncate">
                    {currentChapter()!.title}
                  </p>
                </div>
              </div>

              <div class="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={playPrevChapter}
                  class="p-2 text-lime-800 hover:bg-lime-200/80 rounded-lg transition cursor-pointer"
                  title="Chương trước"
                >
                  <SkipBack class="w-4 h-4" />
                </button>
                <button
                  onClick={() => skipBy(-15)}
                  class="p-2 text-lime-800 hover:bg-lime-200/80 rounded-lg transition hidden sm:inline-flex cursor-pointer"
                  title="Tua lùi 15 giây"
                >
                  <RotateCcw class="w-4 h-4" />
                </button>
                <button
                  onClick={togglePlay}
                  class="w-10 h-10 rounded-full bg-lime-600 hover:bg-lime-700 text-white flex items-center justify-center shadow-md shadow-lime-600/30 transition cursor-pointer"
                  title={isPlaying() ? 'Tạm dừng' : 'Phát'}
                >
                  <Show when={isPlaying()} fallback={<Play class="w-5 h-5 ml-0.5" />}>
                    <Pause class="w-5 h-5" />
                  </Show>
                </button>
                <button
                  onClick={() => skipBy(15)}
                  class="p-2 text-lime-800 hover:bg-lime-200/80 rounded-lg transition hidden sm:inline-flex cursor-pointer"
                  title="Tua tới 15 giây"
                >
                  <RotateCw class="w-4 h-4" />
                </button>
                <button
                  onClick={playNextChapter}
                  class="p-2 text-lime-800 hover:bg-lime-200/80 rounded-lg transition cursor-pointer"
                  title="Chương sau"
                >
                  <SkipForward class="w-4 h-4" />
                </button>
              </div>

              <div class="flex items-center gap-2">
                <button
                  onClick={cycleSpeed}
                  class="px-2.5 py-1 rounded-lg bg-white border border-lime-300 hover:bg-lime-200/60 text-xs font-semibold text-lime-900 transition cursor-pointer"
                  title="Tốc độ phát"
                >
                  {playbackRate()}x
                </button>
                <button
                  onClick={cycleSleepTimer}
                  class={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                    sleepTimerMinutes()
                      ? 'bg-lime-600 text-white shadow-sm'
                      : 'bg-white border border-lime-300 hover:bg-lime-200/60 text-lime-900'
                  }`}
                  title="Hẹn giờ tắt"
                >
                  <Moon class="w-3.5 h-3.5" />
                  <span>{sleepTimerMinutes() ? `${sleepTimerMinutes()}p` : 'Hẹn giờ'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </Show>
    </>
  );
}