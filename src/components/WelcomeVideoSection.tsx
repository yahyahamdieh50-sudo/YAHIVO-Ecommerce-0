import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Captions,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LanguageCode } from '../types/saas';

interface WelcomeVideoChapter {
  startSec: number;
  endSec: number;
  title: string;
  benefit: string;
  caption: string;
}

interface WelcomeVideoStatus {
  available: boolean;
  language: LanguageCode;
  streamUrl: string;
  posterUrl: string;
  headline: string;
  script: string;
  chapters: WelcomeVideoChapter[];
  generatedAt: string | null;
}

interface WelcomeVideoSectionProps {
  lang: LanguageCode;
  onEnterDemoDashboard: () => void;
  onStartOnboarding: () => void;
}

const FALLBACK_POSTER = '/src/assets/images/welcome_presenter_1796155987326.jpg';

export const WelcomeVideoSection: React.FC<WelcomeVideoSectionProps> = ({
  lang,
  onEnterDemoDashboard,
  onStartOnboarding,
}) => {
  const [videoLang, setVideoLang] = useState<LanguageCode>(lang);
  const [status, setStatus] = useState<WelcomeVideoStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(15);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setVideoLang(lang);
  }, [lang]);

  const fetchStatus = async (targetLang: LanguageCode) => {
    setLoadingStatus(true);
    setError(null);
    try {
      const res = await fetch(`/api/welcome-video/status?lang=${targetLang}`);
      if (res.ok) {
        const data = (await res.json()) as WelcomeVideoStatus;
        setStatus(data);
        setIsPlaying(false);
        setCurrentTime(0);
      }
    } catch {
      setError('Could not check welcome video status.');
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    void fetchStatus(videoLang);
  }, [videoLang]);

  const handleGenerateVideo = async () => {
    if (generating) return;
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/welcome-video/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: videoLang }),
      });
      const json = (await res.json()) as Partial<WelcomeVideoStatus> & {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(
          json.error ||
            'Could not generate the welcome video. Please verify your API key in Settings > Secrets.'
        );
        return;
      }
      setStatus(json as WelcomeVideoStatus);
      setIsPlaying(false);
      setCurrentTime(0);
    } catch {
      setError('Network error while generating the welcome video.');
    } finally {
      setGenerating(false);
    }
  };

  const handleTogglePlay = async () => {
    const el = videoRef.current;
    if (!el || !status?.available) return;
    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleJumpToChapter = async (startSec: number) => {
    const el = videoRef.current;
    if (!el || !status?.available) return;
    el.currentTime = startSec;
    setCurrentTime(startSec);
    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        // Ignore autoplay rejection
      }
    }
  };

  const chapters = status?.chapters || [];
  const activeChapter =
    chapters.find((ch) => currentTime >= ch.startSec && currentTime < ch.endSec) ||
    chapters[chapters.length - 1] ||
    null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      id="welcome-video"
      className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-6 space-y-8">
        {/* Header Row */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              {videoLang === 'ar' ? 'فيديو ترحيبي تعريفي بالمنصة' : 'Platform Welcome Tour'}
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              {status?.headline ||
                (videoLang === 'ar'
                  ? 'تعرّف على YAHIVO — نظام التشغيل الذكي المتكامل لإدارة تجارتك الإلكترونية'
                  : 'See what is inside YAHIVO and how your store benefits in 15 seconds.')}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setVideoLang('en')}
                className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                  videoLang === 'en'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                English Presenter
              </button>
              <button
                type="button"
                onClick={() => setVideoLang('ar')}
                className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                  videoLang === 'ar'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                مقدّمة بالعربية
              </button>
            </div>

            {status?.available && (
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerateVideo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
                {generating ? 'Generating…' : 'Regenerate'}
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-xs text-rose-900 dark:text-rose-200">
            {error}
          </div>
        )}

        {/* Main 12-Column Video Stage + Interactive Benefits Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 7 Cols: 16:9 Spoken Presenter Video Player */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-3">
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 shadow-sm group">
              {status?.available ? (
                <>
                  <video
                    key={status.streamUrl}
                    ref={videoRef}
                    src={status.streamUrl}
                    poster={status.posterUrl || FALLBACK_POSTER}
                    playsInline
                    preload="metadata"
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onLoadedMetadata={(e) => {
                      if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) {
                        setDuration(e.currentTarget.duration);
                      }
                    }}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                    className="w-full h-full object-cover"
                  />

                  {/* Center Play Button Overlay when paused */}
                  {!isPlaying && !generating && (
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label="Play welcome video"
                      className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/30 hover:bg-slate-950/20 transition-colors"
                    >
                      <span className="w-16 h-16 rounded-full bg-white/95 text-slate-950 flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                        <Play className="w-7 h-7 fill-slate-950 ml-1" />
                      </span>
                      <span className="mt-3 px-3.5 py-1.5 rounded-md bg-slate-950/80 text-white text-xs font-semibold backdrop-blur-sm">
                        {videoLang === 'ar'
                          ? 'اضغط لتشغيل الفيديو الترحيبي بالصوت'
                          : 'Click to Play Welcome Video with Audio'}
                      </span>
                    </button>
                  )}

                  {/* Synchronized Subtitles Overlay */}
                  {showCaptions && activeChapter && isPlaying && (
                    <div className="absolute bottom-14 inset-x-4 flex justify-center pointer-events-none">
                      <p
                        dir={videoLang === 'ar' ? 'rtl' : 'ltr'}
                        className="max-w-xl text-center px-3.5 py-2 rounded-lg bg-slate-950/80 text-white text-xs sm:text-sm font-medium leading-snug backdrop-blur-sm"
                      >
                        {activeChapter.caption}
                      </p>
                    </div>
                  )}

                  {/* Clean Bottom Control Bar */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent px-4 pt-6 pb-3 space-y-2">
                    <div
                      role="progressbar"
                      aria-valuenow={Math.round(progressPct)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-1 w-full rounded-full bg-white/25 overflow-hidden cursor-pointer"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                        void handleJumpToChapter(ratio * duration);
                      }}
                    >
                      <div
                        className="h-full bg-blue-500 transition-[width] duration-150"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-white">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handleTogglePlay}
                          aria-label={isPlaying ? 'Pause video' : 'Play video'}
                          className="p-1 rounded hover:bg-white/15"
                        >
                          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={handleToggleMute}
                          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                          className="p-1 rounded hover:bg-white/15"
                        >
                          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                        <span className="font-mono text-[11px] tabular-nums text-slate-200">
                          0:{String(Math.floor(currentTime)).padStart(2, '0')} / 0:{String(Math.round(duration)).padStart(2, '0')}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowCaptions((v) => !v)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                          showCaptions ? 'bg-white/20 text-white' : 'text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <Captions className="w-3.5 h-3.5" />
                        CC
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="relative w-full h-full">
                  <img
                    src={status?.posterUrl || FALLBACK_POSTER}
                    alt="YAHIVO welcome presenter studio preview"
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-slate-950/45 flex flex-col items-center justify-center p-6 text-center space-y-3">
                    {loadingStatus ? (
                      <Loader2 className="w-8 h-8 text-white animate-spin" />
                    ) : generating ? (
                      <>
                        <Loader2 className="w-9 h-9 text-white animate-spin" />
                        <p className="text-sm font-semibold text-white">
                          {videoLang === 'ar'
                            ? 'جاري إنتاج الفيديو الترحيبي بالصوت العربي…'
                            : 'Rendering presenter welcome video with synchronized audio…'}
                        </p>
                        <p className="text-xs text-slate-200 max-w-sm">
                          {videoLang === 'ar'
                            ? 'يستغرق التوليد عادة من 30 إلى 90 ثانية.'
                            : 'This usually takes 30–90 seconds. Once saved, it plays instantly for every visitor.'}
                        </p>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={handleGenerateVideo}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 shadow-lg transition-colors"
                        >
                          <Sparkles className="w-4 h-4" />
                          {videoLang === 'ar'
                            ? 'توليد الفيديو الترحيبي بالعربية'
                            : 'Generate Speaking Welcome Video'}
                        </button>
                        <p className="text-xs text-slate-200 max-w-sm">
                          {videoLang === 'ar'
                            ? 'سيقوم المقدّم بشرح محتويات المنصة وكيف يستفيد متجرك منها.'
                            : 'Creates a 15-second HD studio video of the presenter introducing YAHIVO and its benefits.'}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {status?.script && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {videoLang === 'ar' ? 'نص المقدّمة: ' : 'Presenter Transcript: '}
                </span>
                <span dir={videoLang === 'ar' ? 'rtl' : 'ltr'}>&ldquo;{status.script}&rdquo;</span>
              </div>
            )}
          </div>

          {/* Right 5 Cols: Interactive Chapter & Benefits Breakdown */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {videoLang === 'ar'
                  ? 'ما ستجده داخل المنصة وكيف تستفيد منه'
                  : 'What Is Inside & How Your Business Benefits'}
              </p>

              <div className="space-y-2.5">
                {chapters.map((ch) => {
                  const isActive =
                    status?.available &&
                    isPlaying &&
                    currentTime >= ch.startSec &&
                    currentTime < ch.endSec;
                  return (
                    <button
                      key={ch.title}
                      type="button"
                      onClick={() => void handleJumpToChapter(ch.startSec)}
                      className={`w-full text-left rounded-xl border p-4 transition-colors space-y-1 ${
                        isActive
                          ? 'border-blue-700 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/35'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-950 dark:text-white">
                          {ch.title}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          0:{String(ch.startSec).padStart(2, '0')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ch.benefit}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onEnterDemoDashboard}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap"
              >
                {videoLang === 'ar' ? 'جرّب لوحة تحكم Yahivo الآن' : 'Explore Yahivo Demo Dashboard'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onStartOnboarding}
                className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors whitespace-nowrap"
              >
                {videoLang === 'ar' ? 'ابدأ التجربة المجانية' : 'Start 7-Day Free Trial'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
