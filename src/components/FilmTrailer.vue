<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { icon } from '../shared.js';

const props = defineProps({
  film: { type: Object, required: true },
  video: { type: String, required: true },
});
const emit = defineEmits(['playing']);
const watchUrl = `https://www.youtube.com/watch?v=${props.video}`;
const params = new URLSearchParams({ enablejsapi: '1', playsinline: '1', controls: '0', rel: '0', origin: location.origin });
const embedUrl = `https://www.youtube-nocookie.com/embed/${props.video}?${params}`;
const stage = ref(null);
const nativeVideo = ref(null);
const nativeClip = ref(null);
const nativeVisible = ref(false);
const sourceIndex = new URL('inline-trailers/index.json', location.href);
const playbackButton = ref(null);
const soundButton = ref(null);
const status = ref('poster');
const muted = ref(true);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let observer;
let visible = false;
let attempted = false;
let active;
let apiRequest;

function loadPlayerApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiRequest ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = setTimeout(failed, 8000);
    function failed() {
      clearTimeout(timer);
      delete window.onYouTubeIframeAPIReady;
      script.remove();
      apiRequest = null;
      reject(new Error('YouTube player API unavailable'));
    }
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer);
      delete window.onYouTubeIframeAPIReady;
      resolve(window.YT);
    };
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.addEventListener('error', failed, { once: true });
    document.head.append(script);
  });
  return apiRequest;
}

function restorePoster(nextStatus = 'poster') {
  if (!active) return;
  const { controller, frame, native, player, timeout } = active;
  active = null;
  controller.abort();
  clearTimeout(timeout);
  if (document.activeElement === soundButton.value) playbackButton.value?.focus({ preventScroll: true });
  native?.pause();
  nativeVisible.value = false;
  player?.destroy();
  frame?.remove();
  muted.value = true;
  status.value = nextStatus;
  emit('playing', null);
}

function reveal(attempt, mode) {
  if (active !== attempt || status.value !== 'loading') return;
  clearTimeout(attempt.timeout);
  nativeVisible.value = mode === 'native';
  status.value = 'playing';
  emit('playing', mode, mode === 'native' ? nativeClip.value.still : null);
}

function playWhenVisible() {
  if (document.hidden) return;
  if (active?.ready && !active.started && (active.manual || visible)) {
    const attempt = active;
    attempt.started = true;
    if (attempt.native) {
      attempt.native.play().catch(() => fallBackToEmbed(attempt));
    } else {
      attempt.player.mute();
      attempt.player.playVideo();
    }
  } else if (visible && !attempted && !reducedMotion.matches) {
    start(false);
  }
}

async function findNativeSource(signal) {
  try {
    const response = await fetch(sourceIndex, { signal: AbortSignal.any([signal, AbortSignal.timeout(2500)]) });
    if (!response.ok) return null;
    const entry = (await response.json())?.[props.film.id];
    const clip = typeof entry === 'string' ? { file: entry } : entry;
    if (typeof clip?.file !== 'string' || !/^[\w.-]+\.(?:mp4|webm)$/i.test(clip.file)) return null;
    const still = typeof clip.still === 'string' && /^[\w.-]+\.(?:webp|jpe?g|png)$/i.test(clip.still)
      ? new URL(clip.still, sourceIndex).href : null;
    return { src: new URL(clip.file, sourceIndex).href, still, label: typeof clip.label === 'string' ? clip.label : '', silent: clip.silent === true };
  } catch {
    return null;
  }
}

async function start(manual) {
  if (active || !stage.value) return;
  attempted = true;
  status.value = 'loading';
  nativeClip.value = null;
  const attempt = { manual, controller: new AbortController() };
  active = attempt;
  const { signal } = attempt.controller;
  const source = await findNativeSource(signal);
  if (active !== attempt) return;
  if (!source) {
    startEmbed(attempt);
    return;
  }

  nativeClip.value = source;
  await nextTick();
  if (active !== attempt) return;
  const video = nativeVideo.value;
  attempt.native = video;
  attempt.timeout = setTimeout(() => fallBackToEmbed(attempt), 12000);
  video.muted = true;
  video.addEventListener('playing', () => {
    const show = () => { if (attempt.native === video) reveal(attempt, 'native'); };
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(show);
    else show();
  }, { once: true, signal });
  video.addEventListener('ended', () => {
    if (active === attempt && attempt.native === video) restorePoster();
  }, { once: true, signal });
  video.addEventListener('error', () => fallBackToEmbed(attempt), { once: true, signal });
  attempt.ready = true;
  playWhenVisible();
}

function fallBackToEmbed(attempt) {
  if (active !== attempt || !attempt.native) return;
  clearTimeout(attempt.timeout);
  attempt.native.pause();
  attempt.native = null;
  attempt.ready = attempt.started = false;
  nativeClip.value = null;
  nativeVisible.value = false;
  muted.value = true;
  status.value = 'loading';
  emit('playing', null);
  startEmbed(attempt);
}

async function startEmbed(attempt) {
  // The IFrame API removes its own iframe when destroyed. Vue owns only the stage.
  const frame = document.createElement('iframe');
  frame.src = embedUrl;
  frame.title = `Трейлер: ${props.film.title}`;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allow = 'autoplay; encrypted-media; fullscreen';
  frame.allowFullscreen = true;
  attempt.frame = frame;
  attempt.timeout = setTimeout(fail, 12000);
  stage.value.append(frame);
  function fail() {
    if (active === attempt) restorePoster('unavailable');
  }
  try {
    const youtube = await loadPlayerApi();
    if (active !== attempt) return;
    attempt.player = new youtube.Player(frame, { events: {
      onReady() {
        if (active !== attempt) return;
        attempt.ready = true;
        playWhenVisible();
      },
      onStateChange({ data }) {
        if (active !== attempt) return;
        if (data === youtube.PlayerState.PLAYING) reveal(attempt, 'embed');
        else if (data === youtube.PlayerState.ENDED) restorePoster();
      },
      onAutoplayBlocked: fail,
      onError: fail,
    } });
  } catch {
    fail();
  }
}

function togglePlayback() {
  if (active) restorePoster();
  else start(true);
}

function toggleSound() {
  if (status.value !== 'playing') return;
  muted.value = !muted.value;
  if (active.native) active.native.muted = muted.value;
  else if (muted.value) active.player.mute();
  else active.player.unMute();
}

onMounted(async () => {
  await nextTick();
  if (!stage.value) return;
  observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .51;
    playWhenVisible();
  }, { threshold: .51 });
  observer.observe(stage.value);
  document.addEventListener('visibilitychange', playWhenVisible);
  reducedMotion.addEventListener('change', playWhenVisible);
});
onBeforeUnmount(() => {
  observer?.disconnect();
  document.removeEventListener('visibilitychange', playWhenVisible);
  reducedMotion.removeEventListener('change', playWhenVisible);
  restorePoster();
});
</script>

<template>
  <Teleport defer to="#filmTrailerArt">
    <video v-if="nativeClip" ref="nativeVideo" class="film-trailer__native" :class="{ 'is-playing': nativeVisible }"
      :src="nativeClip.src" playsinline preload="metadata" aria-hidden="true"></video>
  </Teleport>
  <Teleport defer to="#filmTrailerStage">
    <div ref="stage" class="film-trailer__stage" :class="{ 'is-playing': status === 'playing' && !nativeVisible }"
      :inert="status !== 'playing' || nativeVisible"></div>
  </Teleport>
  <div class="film-trailer__controls" role="group" aria-label="Трейлер">
    <button ref="playbackButton" type="button" class="film-trailer__action" @click="togglePlayback">
      <span class="icon-inline" v-html="icon(status === 'loading' || status === 'playing' ? 'pause' : 'play')"></span>
      {{ status === 'loading' || status === 'playing' ? 'Вернуть постер' : 'Смотреть трейлер' }}
    </button>
    <span v-if="nativeVisible && nativeClip?.label" class="film-trailer__note">{{ nativeClip.label }}</span>
    <button v-if="status === 'playing' && !(nativeVisible && nativeClip?.silent)" ref="soundButton" type="button" class="film-trailer__action film-trailer__icon"
      :aria-label="muted ? 'Включить звук трейлера' : 'Выключить звук трейлера'"
      :title="muted ? 'Включить звук' : 'Выключить звук'" @click="toggleSound">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
        <path :d="muted ? 'm15 9 6 6m0-6-6 6' : 'M16 8.8a4.5 4.5 0 0 1 0 6.4M19 6a8.5 8.5 0 0 1 0 12'" />
      </svg>
    </button>
    <a v-if="status === 'unavailable'" class="film-trailer__action film-trailer__icon" :href="watchUrl"
      aria-label="Открыть трейлер на YouTube" title="Открыть трейлер на YouTube" target="_blank" rel="noopener noreferrer"
      v-html="icon('link')"></a>
  </div>
</template>

<style scoped>
.film-trailer__native {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity var(--film-dissolve);
}
.film-trailer__native.is-playing { opacity: 1; }
.film-trailer__stage {
  position: absolute;
  inset-inline-start: var(--trailer-start, 36%);
  top: 46%;
  translate: 0 -50%;
  width: calc(100% - var(--trailer-start, 36%) - var(--trailer-end, 2%));
  aspect-ratio: 16 / 9;
  min-height: 200px;
  opacity: 0;
  box-shadow: 0 0 clamp(30px, 7vw, 100px) color-mix(in srgb, var(--film-rim) 36%, transparent);
  transition: opacity var(--film-dissolve);
}
.film-trailer__stage.is-playing { opacity: 1; pointer-events: auto; }
.film-trailer__stage :deep(iframe) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}
.film-trailer__controls {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1);
  margin-top: var(--sp-2);
}
.film-trailer__note {
  align-self: center;
  color: var(--text-dim);
  font-size: var(--t-xs);
}
.film-trailer__action {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  min-height: var(--tap);
  padding-inline: var(--sp-2);
  border-radius: var(--r-sm);
  color: var(--text-dim);
  font-size: var(--t-sm);
}
.film-trailer__action:is(:hover, :focus-visible) { background: var(--ink-3); color: var(--text); }
.film-trailer__icon { justify-content: center; min-width: var(--tap); }
@media (max-width: 680px) {
  .film-trailer__controls { order: -1; margin: 0 0 var(--sp-1); }
  .film-trailer__note { max-width: 16ch; line-height: 1.2; }
  .film-trailer__stage {
    inset-inline: var(--pad);
    top: var(--trailer-top);
    width: auto;
    height: var(--trailer-height);
    translate: none;
    aspect-ratio: auto;
  }
}
@media (prefers-reduced-motion: reduce) {
  .film-trailer__stage { transition: none; }
}
</style>
