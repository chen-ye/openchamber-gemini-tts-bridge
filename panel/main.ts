import { connectHost } from '@openchamber/sdk';
import {
  GUEST_UI_LOOK_CSS,
  applyHostReady,
  mountBadge,
  mountBanner,
  mountButton,
  mountEmpty,
  mountSearchField,
  mountSelect,
  mountSwitch,
  mountTabs,
  mountTextField,
  type ButtonHandle,
  type CheckboxHandle,
  type EmptyHandle,
  type SearchFieldHandle,
  type SelectHandle,
  type SelectOption,
  type TabsHandle,
  type TextFieldHandle,
  type Tone,
} from '@openchamber/sdk/ui';
import { EXTENDED_VOICES, FEATURED_VOICES, formatLanguageLabel, type VoiceItem } from '../shared/voices.ts';

const VOICE_LIBRARY_DOCS_URL =
  'https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/text-to-speech/overview#voice-library';

const PRESETS = [
  'Hello! This is a preview of the Gemini text to speech voice.',
  'Welcome to OpenChamber. Your workspace is ready.',
  'Remotely operated aircraft system cleared for takeoff on runway two eight right.',
  'Autonomous build completed with zero test failures.',
] as const;

const SPEED_OPTIONS: SelectOption[] = [
  { id: '0.75', label: '0.75x' },
  { id: '1', label: '1.0x' },
  { id: '1.25', label: '1.25x' },
  { id: '1.5', label: '1.5x' },
  { id: '2', label: '2.0x' },
];

const LIBRARY_PAGE_SIZE = 60;
const GAP_BETWEEN_VOICES_MS = 350;

const PANEL_STYLES = `
${GUEST_UI_LOOK_CSS}
*, *::before, *::after {
  box-sizing: border-box;
}
[hidden] {
  display: none !important;
}
html, body {
  margin: 0;
  padding: 0;
  background: var(--surface-background, var(--oc-bg, transparent));
  color: var(--surface-foreground, var(--oc-fg, inherit));
  font-family: var(--font-sans, var(--oc-font, system-ui, sans-serif));
  line-height: 1.45;
  overflow-x: hidden;
}
#root {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem;
  width: 100%;
  max-width: 56rem;
  margin: 0 auto;
  min-width: 0;
}
#root .gv-top-tabs .oc-sdk-tabs {
  display: flex;
  width: 100%;
  flex-wrap: wrap;
}
#root .gv-top-tabs .oc-sdk-tab {
  flex: 1 1 auto;
  justify-content: center;
}
@media (min-width: 480px) {
  #root .gv-top-tabs .oc-sdk-tab {
    flex: 1 1 0;
  }
}
#root .gv-inline-switch .oc-sdk-check {
  width: auto;
}
#root .oc-sdk-select,
#root .oc-sdk-trigger {
  width: 100%;
}
#root .gv-play-slot {
  flex-shrink: 0;
}
#root .gv-ext-footer .oc-sdk-btn {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}
#root .gv-queue-play .oc-sdk-btn {
  max-width: 100%;
}
@media (pointer: coarse) {
  #root .oc-sdk-btn,
  #root .oc-sdk-trigger,
  #root .oc-sdk-tab {
    min-height: max(36px, calc(36rem / 14));
  }
}
.gv-card {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.75rem;
  border-radius: var(--radius, var(--oc-radius, 9px));
  border: 1px solid var(--interactive-border, var(--oc-border, rgba(128, 128, 128, 0.22)));
  background: var(--surface-elevated, var(--oc-elevated, rgba(128, 128, 128, 0.06)));
  color: var(--surface-elevated-foreground, var(--oc-elevated-fg, inherit));
  min-width: 0;
}
.gv-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  align-items: center;
}
.gv-queue-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.6rem 0.85rem;
  flex-wrap: wrap;
}
.gv-queue-left {
  display: flex;
  align-items: center;
  gap: 0.55rem 0.85rem;
  flex-wrap: wrap;
  min-width: 0;
  flex: 1 1 auto;
}
.gv-queue-play {
  min-width: 0;
  max-width: 100%;
}
.gv-queue-speed {
  flex: 0 1 7.5rem;
  min-width: 6rem;
}
.gv-toolbar {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
}
.gv-featured-filter-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.gv-facet-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr));
  gap: 0.5rem;
  align-items: end;
}
.gv-facet-actions {
  display: flex;
  align-items: flex-end;
  min-width: 0;
}
.gv-search-wrap {
  width: 100%;
  min-width: 0;
}
.gv-status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem 0.75rem;
  flex-wrap: wrap;
  font-size: 0.76rem;
  color: var(--surface-muted-foreground, var(--oc-muted, inherit));
}
.gv-status-msg {
  min-width: 0;
  overflow-wrap: anywhere;
}
.gv-status-msg[data-tone="info"] {
  color: var(--info-text, var(--oc-info-text, inherit));
}
.gv-status-msg[data-tone="success"] {
  color: var(--success-text, var(--oc-success-text, inherit));
}
.gv-status-msg[data-tone="warning"] {
  color: var(--warning-text, var(--oc-warning-text, inherit));
}
.gv-status-msg[data-tone="error"] {
  color: var(--error-text, var(--oc-error-text, inherit));
}
.gv-count-summary {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.gv-voice-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
  gap: 0.5rem;
}
.gv-ext-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
  gap: 0.5rem;
}
.gv-card-item {
  background: var(--surface-elevated, var(--oc-elevated, rgba(128, 128, 128, 0.06)));
  color: var(--surface-elevated-foreground, var(--oc-elevated-fg, inherit));
  border: 1px solid var(--interactive-border, var(--oc-border, rgba(128, 128, 128, 0.22)));
  border-radius: var(--radius, var(--oc-radius, 8px));
  padding: 0.65rem 0.75rem;
  min-width: 0;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.gv-card-item:hover {
  border-color: var(--interactive-focus-ring, var(--oc-focus, var(--oc-primary, currentColor)));
}
.gv-card-item.active-playing {
  border-color: var(--primary, var(--oc-primary, currentColor));
  box-shadow: 0 0 0 1px var(--primary, var(--oc-primary, currentColor));
}
.gv-voice-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.gv-voice-info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
  flex: 1 1 auto;
}
.gv-name-row {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  flex-wrap: wrap;
  min-width: 0;
}
.gv-voice-name {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--surface-elevated-foreground, var(--oc-elevated-fg, inherit));
  overflow-wrap: anywhere;
}
.gv-voice-style {
  font-size: 0.75rem;
  color: var(--surface-muted-foreground, var(--oc-muted, inherit));
}
.gv-ext-card {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.gv-ext-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}
.gv-ext-id {
  font-family: var(--font-mono, var(--oc-mono, ui-monospace, monospace));
  font-size: 0.7rem;
  color: var(--surface-muted-foreground, var(--oc-muted, inherit));
  overflow-wrap: anywhere;
}
.gv-ext-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  min-width: 0;
}
.gv-tag {
  font-size: 0.7rem;
  line-height: 1.35;
  padding: 0.1rem 0.45rem;
  border-radius: 9999px;
  background: var(--surface-muted, var(--oc-muted-surface, rgba(128, 128, 128, 0.1)));
  border: 1px solid var(--interactive-border, var(--oc-border, rgba(128, 128, 128, 0.2)));
  color: var(--surface-muted-foreground, var(--oc-muted, inherit));
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gv-tag-accent {
  border-color: color-mix(in srgb, var(--primary, var(--oc-primary, #4f46e5)) 28%, transparent);
  color: var(--primary-text, var(--oc-primary-text, inherit));
  background: color-mix(in srgb, var(--primary, var(--oc-primary, #4f46e5)) 10%, transparent);
}
.gv-tag-persona {
  border-color: color-mix(in srgb, var(--status-success, var(--oc-success, #059669)) 28%, transparent);
  color: var(--success-text, var(--oc-success-text, inherit));
  background: color-mix(in srgb, var(--status-success, var(--oc-success, #059669)) 10%, transparent);
}
.gv-ext-desc {
  margin: 0;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--surface-muted-foreground, var(--oc-muted, inherit));
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.gv-ext-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  margin-top: auto;
  padding-top: 0.45rem;
  border-top: 1px solid var(--interactive-border, var(--oc-border, rgba(128, 128, 128, 0.16)));
}
.gv-load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0;
}
`;

function getVoiceIdRole(id: string): string {
  const match = id.match(/^[a-z]{2,3}-(?:[a-z]{2}|\d{3})-([a-z]+)-\d+$/);
  return match?.[1] ?? 'named';
}

function matchesSearchQuery(v: VoiceItem, rawQuery: string): boolean {
  const trimmed = rawQuery.trim();
  if (!trimmed) return true;

  const haystack = [
    v.id,
    v.name,
    v.style,
    v.language,
    v.languageCode,
    v.accent,
    v.persona,
    v.context ?? '',
    v.pitch,
    v.description,
  ]
    .join(' ')
    .toLowerCase();

  const clauses = trimmed
    .split(',')
    .map((c) => c.trim().replace(/^["']|["']$/g, '').replace(/^google:/i, '').toLowerCase())
    .filter(Boolean);

  if (clauses.length === 0) return true;

  return clauses.some((clause) => {
    const tokens = clause.split(/\s+/).filter(Boolean);
    return tokens.every((tok) => haystack.includes(tok));
  });
}

function genderTone(gender: VoiceItem['gender']): Tone {
  if (gender === 'female') return 'primary';
  if (gender === 'male') return 'info';
  return 'neutral';
}

function isAutoplayBlockedError(err: unknown): boolean {
  if (err instanceof Error) {
    if (err.name === 'NotAllowedError') return true;
    if (/autoplay|user.*interact|notallowed|gesture|blocked/i.test(err.message)) return true;
  }
  return /NotAllowedError|autoplay|user.*interact|gesture/i.test(String(err));
}

function parseErrorBody(body: string, status: number): string {
  let errMsg = `HTTP ${status}`;
  try {
    const parsed = JSON.parse(body) as { error?: unknown };
    if (typeof parsed.error === 'string' && parsed.error.trim()) {
      errMsg = parsed.error;
    }
  } catch (err) {
    console.warn('[gemini-tts-bridge] Non-JSON error body from service:', err);
  }
  return errMsg;
}

const ALL_LOCALES = Array.from(new Set(EXTENDED_VOICES.map((v) => v.languageCode))).sort();
const ALL_CONTEXTS = Array.from(
  new Set(EXTENDED_VOICES.map((v) => v.context).filter((c): c is string => Boolean(c))),
).sort();
const ALL_ROLES = Array.from(new Set(EXTENDED_VOICES.map((v) => getVoiceIdRole(v.id)))).sort((a, b) => {
  if (a === 'named') return -1;
  if (b === 'named') return 1;
  return a.localeCompare(b);
});

const LOCALE_OPTIONS: SelectOption[] = [
  { id: 'all', label: `All Locales (${ALL_LOCALES.length})` },
  ...ALL_LOCALES.map((code) => ({ id: code, label: formatLanguageLabel(code), hint: code })),
];

const CONTEXT_OPTIONS: SelectOption[] = [
  { id: 'all', label: 'All Contexts' },
  ...ALL_CONTEXTS.map((c) => ({ id: c, label: c })),
];

const ROLE_OPTIONS: SelectOption[] = [
  { id: 'all', label: 'All ID Roles' },
  ...ALL_ROLES.map((r) => ({
    id: r,
    label: r === 'named' ? 'Named IDs' : `Role: ${r}`,
    ...(r === 'named' ? { hint: 'en-us-<name>' } : {}),
  })),
];

const GENDER_OPTIONS: SelectOption[] = [
  { id: 'all', label: 'All Genders' },
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
  { id: 'neutral', label: 'Neutral' },
];

const PITCH_OPTIONS: SelectOption[] = [
  { id: 'all', label: 'All Pitches' },
  { id: 'low', label: 'Low pitch' },
  { id: 'medium', label: 'Medium pitch' },
  { id: 'high', label: 'High pitch' },
];

const FEATURED_ALL_COUNT = FEATURED_VOICES.length;
const FEATURED_FEMALE_COUNT = FEATURED_VOICES.filter((v) => v.gender === 'female').length;
const FEATURED_MALE_COUNT = FEATURED_VOICES.filter((v) => v.gender === 'male').length;

type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'error';

interface RenderedCard {
  voiceId: string;
  cardEl: HTMLDivElement;
  playBtn: ButtonHandle;
  disposers: Array<() => void>;
}

const host = connectHost();
const rootCandidate = document.querySelector<HTMLElement>('#root');
if (!rootCandidate) throw new Error('Missing root element');
const root: HTMLElement = rootCandidate;

const styleEl = document.createElement('style');
styleEl.textContent = PANEL_STYLES;
document.head.appendChild(styleEl);

// UI State
let mounted = false;
let activeView: 'featured' | 'library' = 'featured';
let currentText: string = PRESETS[0];
let currentSpeed = 1.0;

// Filters for Featured View
let featuredGender: 'all' | 'female' | 'male' = 'all';

// Filters for Extended Library View
let libraryLocale = 'all';
let libraryContext = 'all';
let libraryRole = 'all';
let libraryGender: 'all' | 'female' | 'male' | 'neutral' = 'all';
let libraryPitch: 'all' | 'low' | 'medium' | 'high' = 'all';
let libraryVisibleLimit = LIBRARY_PAGE_SIZE;
let searchQuery = '';

// Playback & Queue State
let playbackRunId = 0;
let queueTimer: ReturnType<typeof setTimeout> | null = null;
let isPlayingAll = false;
let playAllQueue: VoiceItem[] = [];
let playAllIndex = 0;
let announceVoiceName = true;
let playingVoice: string | null = null;
let loadingVoice: string | null = null;
let activeAudio: HTMLAudioElement | null = null;
let statusText = 'Ready. Audition voices or browse the extended library.';
let statusTone: StatusTone = 'neutral';

// Persistent Control Handles
let viewTabs: TabsHandle;
let docsBannerWrap: HTMLDivElement;
let phraseField: TextFieldHandle;
let presetChips: Array<{ preset: string; handle: ButtonHandle }> = [];
let playAllBtn: ButtonHandle;
let announceSwitch: CheckboxHandle;
let speedSelect: SelectHandle;

let featuredFilterWrap: HTMLDivElement;
let featuredGenderTabs: TabsHandle;
let libraryFilterWrap: HTMLDivElement;
let localeSelect: SelectHandle;
let contextSelect: SelectHandle;
let roleSelect: SelectHandle;
let genderSelect: SelectHandle;
let pitchSelect: SelectHandle;
let resetFacetsWrap: HTMLDivElement;
let resetFacetsBtn: ButtonHandle;
let searchField: SearchFieldHandle;

let statusMsgEl: HTMLSpanElement;
let countMsgEl: HTMLSpanElement;
let emptyWrapEl: HTMLDivElement;
let emptyHandle: EmptyHandle;
let gridEl: HTMLDivElement;
let loadMoreWrapEl: HTMLDivElement;
let loadMoreBtn: ButtonHandle;

let renderedListKey = '';
const renderedCards = new Map<string, RenderedCard>();

function notifyToast(kind: 'info' | 'success' | 'error', message: string, copyText?: string): void {
  void host
    .toast({
      kind,
      message,
      ...(copyText !== undefined ? { copy: { text: copyText } } : {}),
    })
    .catch((err) => {
      console.warn('[gemini-tts-bridge] host.toast failed:', err);
    });
}

function clearQueueTimer(): void {
  if (queueTimer !== null) {
    clearTimeout(queueTimer);
    queueTimer = null;
  }
}

function stopCurrentAudio(): void {
  clearQueueTimer();
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.src = '';
    activeAudio = null;
  }
  playingVoice = null;
  loadingVoice = null;
}

function stopAllPlayback(reasonText = 'Playback stopped.', tone: StatusTone = 'neutral'): void {
  playbackRunId += 1;
  isPlayingAll = false;
  playAllQueue = [];
  playAllIndex = 0;
  stopCurrentAudio();
  statusText = reasonText;
  statusTone = tone;
  render();
}

function getVisibleVoices(): VoiceItem[] {
  if (activeView === 'featured') {
    return FEATURED_VOICES.filter((v) => {
      if (featuredGender !== 'all' && v.gender !== featuredGender) return false;
      return matchesSearchQuery(v, searchQuery);
    });
  }

  return EXTENDED_VOICES.filter((v) => {
    if (libraryLocale !== 'all' && v.languageCode !== libraryLocale) return false;
    if (libraryContext !== 'all' && v.context !== libraryContext) return false;
    if (libraryRole !== 'all' && getVoiceIdRole(v.id) !== libraryRole) return false;
    if (libraryGender !== 'all' && v.gender !== libraryGender) return false;
    if (libraryPitch !== 'all' && v.pitch !== libraryPitch) return false;
    return matchesSearchQuery(v, searchQuery);
  });
}

async function startPlayAll(): Promise<void> {
  const visible = getVisibleVoices();
  if (visible.length === 0) {
    statusText = 'No voices match the current filter.';
    statusTone = 'warning';
    renderStatus();
    return;
  }

  playbackRunId += 1;
  const runId = playbackRunId;
  stopCurrentAudio();
  isPlayingAll = true;
  playAllQueue = visible;
  playAllIndex = 0;
  render();

  await playNextInQueue(runId);
}

async function playNextInQueue(runId: number): Promise<void> {
  if (!isPlayingAll || runId !== playbackRunId) return;

  if (playAllIndex >= playAllQueue.length) {
    const total = playAllQueue.length;
    isPlayingAll = false;
    playAllQueue = [];
    playAllIndex = 0;
    statusText = `Finished auditioning all ${total} voices in sequence.`;
    statusTone = 'success';
    render();
    return;
  }

  const voice = playAllQueue[playAllIndex];
  if (!voice) {
    stopAllPlayback('Sequential audition ended unexpectedly.', 'warning');
    return;
  }

  if (activeView === 'library' && playAllIndex >= libraryVisibleLimit) {
    libraryVisibleLimit = playAllIndex + LIBRARY_PAGE_SIZE;
  }
  loadingVoice = voice.id;
  statusText = `[${playAllIndex + 1}/${playAllQueue.length}] Synthesizing ${voice.name} (${voice.accent || voice.style})...`;
  statusTone = 'info';
  render();

  const cardElem = document.getElementById(`voice-card-${voice.id}`);
  if (cardElem) cardElem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  const phraseText = currentText.trim() || PRESETS[0];
  const inputToSpeak = announceVoiceName ? `${voice.name}. ${phraseText}` : phraseText;

  let res: { status: number; body: string };
  try {
    res = await host.serviceRequest({
      method: 'POST',
      path: '/preview',
      body: JSON.stringify({
        voice: voice.id,
        input: inputToSpeak,
        speed: currentSpeed,
      }),
    });
  } catch (err) {
    if (!isPlayingAll || runId !== playbackRunId) return;
    const msg = err instanceof Error ? err.message : String(err);
    statusText = `Skipped ${voice.name} (Bridge error: ${msg})`;
    statusTone = 'warning';
    loadingVoice = null;
    playAllIndex += 1;
    render();
    queueTimer = setTimeout(() => {
      if (isPlayingAll && runId === playbackRunId) void playNextInQueue(runId);
    }, 500);
    return;
  }

  if (!isPlayingAll || runId !== playbackRunId) return;

  if (res.status >= 400) {
    const errMsg = parseErrorBody(res.body, res.status);
    statusText = `Skipped ${voice.name} (Error: ${errMsg})`;
    statusTone = 'warning';
    loadingVoice = null;
    playAllIndex += 1;
    render();
    queueTimer = setTimeout(() => {
      if (isPlayingAll && runId === playbackRunId) void playNextInQueue(runId);
    }, 500);
    return;
  }

  let data: { audioBase64?: string; contentType?: string; durationMs?: number };
  try {
    data = JSON.parse(res.body) as { audioBase64?: string; contentType?: string; durationMs?: number };
  } catch (err) {
    console.warn('[gemini-tts-bridge] Invalid JSON preview response:', err);
    statusText = `Skipped ${voice.name} (Invalid response)`;
    statusTone = 'warning';
    loadingVoice = null;
    playAllIndex += 1;
    render();
    queueTimer = setTimeout(() => {
      if (isPlayingAll && runId === playbackRunId) void playNextInQueue(runId);
    }, 500);
    return;
  }

  if (!data.audioBase64) {
    loadingVoice = null;
    playAllIndex += 1;
    render();
    queueTimer = setTimeout(() => {
      if (isPlayingAll && runId === playbackRunId) void playNextInQueue(runId);
    }, 500);
    return;
  }

  const audioUrl = `data:${data.contentType || 'audio/wav'};base64,${data.audioBase64}`;
  const audio = new Audio(audioUrl);
  activeAudio = audio;
  playingVoice = voice.id;
  loadingVoice = null;
  statusText = `[${playAllIndex + 1}/${playAllQueue.length}] Playing ${voice.name} (${voice.accent || voice.style}) · ${data.durationMs ?? 0}ms`;
  statusTone = 'info';
  render();

  audio.onended = () => {
    if (!isPlayingAll || runId !== playbackRunId) return;
    playingVoice = null;
    activeAudio = null;
    playAllIndex += 1;
    render();

    queueTimer = setTimeout(() => {
      if (isPlayingAll && runId === playbackRunId) void playNextInQueue(runId);
    }, GAP_BETWEEN_VOICES_MS);
  };

  audio.onerror = () => {
    if (!isPlayingAll || runId !== playbackRunId) return;
    playingVoice = null;
    activeAudio = null;
    statusText = `Skipped ${voice.name} (Audio decode error)`;
    statusTone = 'warning';
    playAllIndex += 1;
    render();

    queueTimer = setTimeout(() => {
      if (isPlayingAll && runId === playbackRunId) void playNextInQueue(runId);
    }, GAP_BETWEEN_VOICES_MS);
  };

  try {
    await audio.play();
  } catch (playErr) {
    if (!isPlayingAll || runId !== playbackRunId) return;
    const detail = playErr instanceof Error ? playErr.message : String(playErr);
    const blocked = isAutoplayBlockedError(playErr);
    const message = blocked
      ? `Sequential playback stopped at ${voice.name}: browser blocked autoplay without a tap. Play voices individually to continue.`
      : `Sequential playback stopped at ${voice.name}: ${detail}`;
    stopAllPlayback(message, blocked ? 'warning' : 'error');
    notifyToast(
      'error',
      blocked
        ? `Autoplay blocked at ${voice.name}. Tap Play on a voice card to continue.`
        : `Playback failed for ${voice.name}: ${detail}`,
    );
  }
}

async function playSingleVoice(voiceItem: VoiceItem): Promise<void> {
  if (isPlayingAll) {
    isPlayingAll = false;
    playAllQueue = [];
    playAllIndex = 0;
  }

  if (playingVoice === voiceItem.id) {
    playbackRunId += 1;
    stopCurrentAudio();
    statusText = 'Playback stopped.';
    statusTone = 'neutral';
    render();
    return;
  }

  playbackRunId += 1;
  const runId = playbackRunId;
  stopCurrentAudio();
  loadingVoice = voiceItem.id;
  statusText = `Synthesizing ${voiceItem.name} via bridge...`;
  statusTone = 'info';
  render();

  let res: { status: number; body: string };
  try {
    res = await host.serviceRequest({
      method: 'POST',
      path: '/preview',
      body: JSON.stringify({
        voice: voiceItem.id,
        input: currentText.trim() || PRESETS[0],
        speed: currentSpeed,
      }),
    });
  } catch (err) {
    if (runId !== playbackRunId) return;
    const msg = err instanceof Error ? err.message : String(err);
    stopCurrentAudio();
    statusText = `Failed to contact bridge: ${msg}`;
    statusTone = 'error';
    render();
    return;
  }

  if (runId !== playbackRunId) return;

  if (res.status >= 400) {
    const errMsg = parseErrorBody(res.body, res.status);
    statusText = `Error previewing ${voiceItem.name}: ${errMsg}`;
    statusTone = 'error';
    loadingVoice = null;
    render();
    return;
  }

  let data: { audioBase64?: string; contentType?: string; durationMs?: number };
  try {
    data = JSON.parse(res.body) as { audioBase64?: string; contentType?: string; durationMs?: number };
  } catch (err) {
    console.warn('[gemini-tts-bridge] Invalid JSON preview response:', err);
    statusText = `Error: Invalid response for ${voiceItem.name}`;
    statusTone = 'error';
    loadingVoice = null;
    render();
    return;
  }

  if (!data.audioBase64) {
    statusText = `Error: No audio returned for ${voiceItem.name}`;
    statusTone = 'error';
    loadingVoice = null;
    render();
    return;
  }

  const audioUrl = `data:${data.contentType || 'audio/wav'};base64,${data.audioBase64}`;
  const audio = new Audio(audioUrl);
  activeAudio = audio;
  playingVoice = voiceItem.id;
  loadingVoice = null;
  statusText = `Playing ${voiceItem.name} (${currentSpeed}x) · ${data.durationMs ?? 0}ms roundtrip`;
  statusTone = 'info';
  render();

  audio.onended = () => {
    if (runId !== playbackRunId) return;
    if (playingVoice === voiceItem.id) {
      playingVoice = null;
      activeAudio = null;
      statusText = `Finished playing ${voiceItem.name}.`;
      statusTone = 'neutral';
      render();
    }
  };

  audio.onerror = () => {
    if (runId !== playbackRunId) return;
    statusText = `Playback failed for ${voiceItem.name}`;
    statusTone = 'error';
    playingVoice = null;
    activeAudio = null;
    render();
  };

  try {
    await audio.play();
  } catch (playErr) {
    if (runId !== playbackRunId) return;
    const detail = playErr instanceof Error ? playErr.message : String(playErr);
    const blocked = isAutoplayBlockedError(playErr);
    stopCurrentAudio();
    statusText = blocked
      ? `Playback blocked by browser autoplay for ${voiceItem.name}. Tap Play again to retry.`
      : `Playback failed for ${voiceItem.name}: ${detail}`;
    statusTone = blocked ? 'warning' : 'error';
    render();
    notifyToast('error', statusText);
  }
}

async function copyVoiceId(voiceId: string): Promise<void> {
  try {
    await host.writeClipboard(voiceId);
    statusText = `Copied "${voiceId}" to clipboard! Paste it into OpenChamber Voice settings.`;
    statusTone = 'success';
    renderStatus();
    notifyToast('success', `Copied "${voiceId}"`, voiceId);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    statusText = `Selected Voice: ${voiceId} (clipboard unavailable: ${detail})`;
    statusTone = 'warning';
    renderStatus();
    notifyToast('info', `Voice ID: ${voiceId}`, voiceId);
  }
}

function hasActiveLibraryFacets(): boolean {
  return (
    libraryLocale !== 'all' ||
    libraryContext !== 'all' ||
    libraryRole !== 'all' ||
    libraryGender !== 'all' ||
    libraryPitch !== 'all'
  );
}

function resetLibraryFacets(clearSearch = false): void {
  libraryLocale = 'all';
  libraryContext = 'all';
  libraryRole = 'all';
  libraryGender = 'all';
  libraryPitch = 'all';
  libraryVisibleLimit = LIBRARY_PAGE_SIZE;
  localeSelect.update({ value: 'all' });
  contextSelect.update({ value: 'all' });
  roleSelect.update({ value: 'all' });
  genderSelect.update({ value: 'all' });
  pitchSelect.update({ value: 'all' });
  if (clearSearch) {
    searchQuery = '';
    searchField.update({ value: '' });
  }
  render();
}

function updatePresetPressed(): void {
  for (const chip of presetChips) {
    chip.handle.update({
      variant: currentText === chip.preset ? 'default' : 'outline',
    });
  }
}

function renderStatus(visibleCount?: number, displayedCount?: number): void {
  if (!mounted) return;
  statusMsgEl.textContent = statusText;
  statusMsgEl.dataset.tone = statusTone;

  if (visibleCount !== undefined && displayedCount !== undefined) {
    countMsgEl.textContent =
      activeView === 'library' && visibleCount > displayedCount
        ? `Showing ${displayedCount.toLocaleString()} of ${visibleCount.toLocaleString()} voices`
        : `${visibleCount.toLocaleString()} ${visibleCount === 1 ? 'voice' : 'voices'}`;
  }
}

function buildFeaturedCard(v: VoiceItem): RenderedCard {
  const disposers: Array<() => void> = [];
  const cardEl = document.createElement('div');
  cardEl.id = `voice-card-${v.id}`;
  cardEl.className = 'gv-card-item gv-voice-card';

  const info = document.createElement('div');
  info.className = 'gv-voice-info';

  const nameRow = document.createElement('div');
  nameRow.className = 'gv-name-row';

  const name = document.createElement('span');
  name.className = 'gv-voice-name';
  name.textContent = v.name;

  const badgeSlot = document.createElement('span');
  const badgeHandle = mountBadge(badgeSlot, {
    label: v.gender === 'female' ? 'F' : v.gender === 'male' ? 'M' : 'N',
    tone: genderTone(v.gender),
  });
  disposers.push(() => badgeHandle.dispose());

  nameRow.append(name, badgeSlot);

  const style = document.createElement('span');
  style.className = 'gv-voice-style';
  style.textContent = v.style;

  info.append(nameRow, style);

  const playSlot = document.createElement('span');
  playSlot.className = 'gv-play-slot';
  const playBtn = mountButton(playSlot, {
    label: 'Play',
    variant: 'default',
    size: 'sm',
    onClick: () => void playSingleVoice(v),
  });
  disposers.push(() => playBtn.dispose());

  cardEl.append(info, playSlot);
  return { voiceId: v.id, cardEl, playBtn, disposers };
}

function buildLibraryCard(v: VoiceItem): RenderedCard {
  const disposers: Array<() => void> = [];
  const cardEl = document.createElement('div');
  cardEl.id = `voice-card-${v.id}`;
  cardEl.className = 'gv-card-item gv-ext-card';

  const header = document.createElement('div');
  header.className = 'gv-ext-header';

  const titleCol = document.createElement('div');
  titleCol.className = 'gv-voice-info';

  const nameRow = document.createElement('div');
  nameRow.className = 'gv-name-row';

  const name = document.createElement('span');
  name.className = 'gv-voice-name';
  name.textContent = v.name;

  const badgeSlot = document.createElement('span');
  const badgeHandle = mountBadge(badgeSlot, {
    label: v.gender,
    tone: genderTone(v.gender),
  });
  disposers.push(() => badgeHandle.dispose());

  nameRow.append(name, badgeSlot);

  const idSpan = document.createElement('span');
  idSpan.className = 'gv-ext-id';
  idSpan.textContent = `ID: ${v.id}`;

  titleCol.append(nameRow, idSpan);

  const playSlot = document.createElement('span');
  playSlot.className = 'gv-play-slot';
  const playBtn = mountButton(playSlot, {
    label: 'Play',
    variant: 'default',
    size: 'sm',
    onClick: () => void playSingleVoice(v),
  });
  disposers.push(() => playBtn.dispose());

  header.append(titleCol, playSlot);
  cardEl.append(header);

  const tags = document.createElement('div');
  tags.className = 'gv-ext-tags';

  const langTag = document.createElement('span');
  langTag.className = 'gv-tag';
  langTag.textContent = `${v.language} (${v.languageCode})`;
  tags.append(langTag);

  if (v.accent) {
    const accentTag = document.createElement('span');
    accentTag.className = 'gv-tag gv-tag-accent';
    accentTag.textContent = v.accent;
    tags.append(accentTag);
  }

  if (v.persona) {
    const personaTag = document.createElement('span');
    personaTag.className = 'gv-tag gv-tag-persona';
    personaTag.textContent = v.persona;
    tags.append(personaTag);
  }

  const pitchTag = document.createElement('span');
  pitchTag.className = 'gv-tag';
  pitchTag.textContent = `${v.pitch} pitch`;
  tags.append(pitchTag);

  cardEl.append(tags);

  const desc = document.createElement('p');
  desc.className = 'gv-ext-desc';
  desc.textContent = v.description;
  cardEl.append(desc);

  const footer = document.createElement('div');
  footer.className = 'gv-ext-footer';

  const copySlot = document.createElement('span');
  const copyBtn = mountButton(copySlot, {
    label: `Copy ID (${v.id})`,
    variant: 'outline',
    size: 'xs',
    onClick: () => void copyVoiceId(v.id),
  });
  disposers.push(() => copyBtn.dispose());

  footer.append(copySlot);
  cardEl.append(footer);

  return { voiceId: v.id, cardEl, playBtn, disposers };
}

function disposeRenderedCards(): void {
  for (const card of renderedCards.values()) {
    for (const dispose of card.disposers) dispose();
  }
  renderedCards.clear();
}

function syncCardsPlaybackState(): void {
  for (const [voiceId, card] of renderedCards) {
    const isPlaying = playingVoice === voiceId;
    const isLoading = loadingVoice === voiceId;
    card.cardEl.classList.toggle('active-playing', isPlaying);
    card.playBtn.update({
      label: isLoading ? 'Loading…' : isPlaying ? 'Stop' : 'Play',
      variant: isPlaying ? 'destructive' : 'default',
      loading: isLoading,
    });
  }
}

function render(): void {
  if (!mounted) return;

  viewTabs.update({ activeId: activeView });
  docsBannerWrap.hidden = activeView !== 'library';

  featuredFilterWrap.hidden = activeView !== 'featured';
  libraryFilterWrap.hidden = activeView !== 'library';

  if (activeView === 'featured') {
    featuredGenderTabs.update({ activeId: featuredGender });
  } else {
    resetFacetsWrap.hidden = !hasActiveLibraryFacets();
  }

  searchField.update({
    placeholder:
      activeView === 'featured'
        ? 'Filter by name, raw ID, or style (comma-separate IDs)...'
        : 'Filter by raw ID (e.g. en-ca-podcaster-7), accent, or comma-separated IDs...',
  });

  const visible = getVisibleVoices();
  const displayed = activeView === 'library' ? visible.slice(0, libraryVisibleLimit) : visible;

  playAllBtn.update({
    label: isPlayingAll
      ? '■ Stop Audition'
      : `▶ Play All (${visible.length.toLocaleString()})`,
    variant: isPlayingAll ? 'destructive' : 'default',
    disabled: !isPlayingAll && visible.length === 0,
  });

  announceSwitch.update({ checked: announceVoiceName });
  speedSelect.update({ value: String(currentSpeed) });

  renderStatus(visible.length, displayed.length);

  if (visible.length === 0) {
    gridEl.hidden = true;
    loadMoreWrapEl.hidden = true;
    emptyWrapEl.hidden = false;

    const trimmedQuery = searchQuery.trim();
    let emptyAction: { label: string; onClick: () => void } | undefined;

    if (activeView === 'featured' && trimmedQuery) {
      const extMatches = EXTENDED_VOICES.filter((v) => matchesSearchQuery(v, searchQuery)).length;
      if (extMatches > 0) {
        emptyAction = {
          label: `Search Extended Voice Library (${extMatches.toLocaleString()} ${extMatches === 1 ? 'match' : 'matches'})`,
          onClick: () => {
            activeView = 'library';
            libraryVisibleLimit = LIBRARY_PAGE_SIZE;
            render();
          },
        };
      }
    } else if (activeView === 'library' && trimmedQuery) {
      const featMatches = FEATURED_VOICES.filter((v) => matchesSearchQuery(v, searchQuery)).length;
      if (featMatches > 0) {
        emptyAction = {
          label: `Show in Featured Studio Voices (${featMatches} ${featMatches === 1 ? 'match' : 'matches'})`,
          onClick: () => {
            activeView = 'featured';
            render();
          },
        };
      }
    }

    if (!emptyAction && (trimmedQuery || (activeView === 'featured' ? featuredGender !== 'all' : hasActiveLibraryFacets()))) {
      emptyAction = {
        label: 'Clear filters',
        onClick: () => {
          if (activeView === 'featured') {
            featuredGender = 'all';
            searchQuery = '';
            searchField.update({ value: '' });
            render();
          } else {
            resetLibraryFacets(true);
          }
        },
      };
    }

    emptyHandle.update({
      title: 'No matching voices',
      body: 'No matching voices found for the selected filters.',
      action: emptyAction,
    });
    return;
  }

  emptyWrapEl.hidden = true;
  gridEl.hidden = false;
  gridEl.className = activeView === 'featured' ? 'gv-voice-grid' : 'gv-ext-grid';

  const nextListKey =
    activeView === 'featured'
      ? `featured|${featuredGender}|${searchQuery}`
      : `library|${libraryLocale}|${libraryContext}|${libraryRole}|${libraryGender}|${libraryPitch}|${searchQuery}|${libraryVisibleLimit}`;

  if (nextListKey !== renderedListKey) {
    disposeRenderedCards();
    gridEl.replaceChildren();

    const fragment = document.createDocumentFragment();
    for (const v of displayed) {
      const rendered = activeView === 'featured' ? buildFeaturedCard(v) : buildLibraryCard(v);
      renderedCards.set(v.id, rendered);
      fragment.append(rendered.cardEl);
    }
    gridEl.append(fragment);
    renderedListKey = nextListKey;
  }

  syncCardsPlaybackState();

  if (activeView === 'library' && visible.length > displayed.length) {
    const remaining = visible.length - displayed.length;
    const nextBatch = Math.min(LIBRARY_PAGE_SIZE, remaining);
    loadMoreWrapEl.hidden = false;
    loadMoreBtn.update({
      label: `Show ${nextBatch} more (${remaining.toLocaleString()} remaining)`,
    });
  } else {
    loadMoreWrapEl.hidden = true;
  }
}

function buildDomOnce(): void {
  // 1. Top View Tabs
  const topTabsWrap = document.createElement('div');
  topTabsWrap.className = 'gv-top-tabs';
  viewTabs = mountTabs(topTabsWrap, {
    activeId: activeView,
    trackBackground: true,
    items: [
      { id: 'featured', label: 'Featured Studio Voices', count: FEATURED_VOICES.length },
      { id: 'library', label: 'Extended Voice Library', count: EXTENDED_VOICES.length },
    ],
    onChange: (id) => {
      if (id === 'featured' || id === 'library') {
        activeView = id;
        if (id === 'library') libraryVisibleLimit = LIBRARY_PAGE_SIZE;
        render();
      }
    },
  });
  root.append(topTabsWrap);

  // 2. Extended Library Docs Banner (hidden on Featured view)
  docsBannerWrap = document.createElement('div');
  docsBannerWrap.hidden = activeView !== 'library';
  mountBanner(docsBannerWrap, {
    tone: 'info',
    title: 'Extended Voice Library',
    body: `Browsing ${EXTENDED_VOICES.length.toLocaleString()} Gemini voices across ${ALL_LOCALES.length} locales.`,
    action: {
      label: 'Official Docs ↗',
      onClick: () => {
        void host.openUrl(VOICE_LIBRARY_DOCS_URL).catch((err) => {
          const msg = err instanceof Error ? err.message : String(err);
          statusText = `Could not open documentation link: ${msg}`;
          statusTone = 'error';
          renderStatus();
          notifyToast('error', statusText);
        });
      },
    },
  });
  root.append(docsBannerWrap);

  // 3. Preview Phrase & Presets Card
  const promptCard = document.createElement('div');
  promptCard.className = 'gv-card';

  const phraseWrap = document.createElement('div');
  phraseField = mountTextField(phraseWrap, {
    label: 'Preview Phrase',
    multiline: true,
    rows: 3,
    value: currentText,
    placeholder: 'Type text to audition any voice...',
    onChange: (val) => {
      currentText = val;
      phraseField.update({ value: val });
      updatePresetPressed();
    },
  });

  const presetsRow = document.createElement('div');
  presetsRow.className = 'gv-presets';
  presetChips = PRESETS.map((preset, idx) => {
    const slot = document.createElement('span');
    slot.title = preset;
    const handle = mountButton(slot, {
      label: `Sample ${idx + 1}`,
      variant: currentText === preset ? 'default' : 'outline',
      size: 'xs',
      onClick: () => {
        currentText = preset;
        phraseField.update({ value: preset });
        updatePresetPressed();
      },
    });
    presetsRow.append(slot);
    return { preset, handle };
  });

  promptCard.append(phraseWrap, presetsRow);
  root.append(promptCard);

  // 4. Play All & Sequential Controls Card
  const queueCard = document.createElement('div');
  queueCard.className = 'gv-card';

  const queueRow = document.createElement('div');
  queueRow.className = 'gv-queue-row';

  const queueLeft = document.createElement('div');
  queueLeft.className = 'gv-queue-left';

  const playAllSlot = document.createElement('div');
  playAllSlot.className = 'gv-queue-play';
  playAllBtn = mountButton(playAllSlot, {
    label: `▶ Play All (${FEATURED_VOICES.length})`,
    variant: 'default',
    size: 'sm',
    onClick: () => {
      if (isPlayingAll) stopAllPlayback();
      else void startPlayAll();
    },
  });

  const announceSlot = document.createElement('div');
  announceSlot.className = 'gv-inline-switch';
  announceSwitch = mountSwitch(announceSlot, {
    label: 'Announce voice name',
    checked: announceVoiceName,
    onChange: (checked) => {
      announceVoiceName = checked;
      announceSwitch.update({ checked });
    },
  });

  queueLeft.append(playAllSlot, announceSlot);

  const speedSlot = document.createElement('div');
  speedSlot.className = 'gv-queue-speed';
  speedSelect = mountSelect(speedSlot, {
    label: 'Speed',
    value: String(currentSpeed),
    options: SPEED_OPTIONS,
    onChange: (val) => {
      const parsed = Number.parseFloat(val);
      if (Number.isFinite(parsed)) {
        currentSpeed = parsed;
        speedSelect.update({ value: val });
      }
    },
  });

  queueRow.append(queueLeft, speedSlot);
  queueCard.append(queueRow);
  root.append(queueCard);

  // 5. Filters & Search Toolbar
  const toolbar = document.createElement('div');
  toolbar.className = 'gv-toolbar';

  featuredFilterWrap = document.createElement('div');
  featuredFilterWrap.className = 'gv-featured-filter-row';
  featuredGenderTabs = mountTabs(featuredFilterWrap, {
    activeId: featuredGender,
    trackBackground: true,
    items: [
      { id: 'all', label: 'All', count: FEATURED_ALL_COUNT },
      { id: 'female', label: 'Female', count: FEATURED_FEMALE_COUNT },
      { id: 'male', label: 'Male', count: FEATURED_MALE_COUNT },
    ],
    onChange: (id) => {
      if (id === 'all' || id === 'female' || id === 'male') {
        featuredGender = id;
        render();
      }
    },
  });

  libraryFilterWrap = document.createElement('div');
  libraryFilterWrap.className = 'gv-card';
  libraryFilterWrap.hidden = activeView !== 'library';

  const facetGrid = document.createElement('div');
  facetGrid.className = 'gv-facet-grid';

  const localeSlot = document.createElement('div');
  localeSelect = mountSelect(localeSlot, {
    label: 'Locale',
    value: libraryLocale,
    options: LOCALE_OPTIONS,
    searchable: true,
    searchPlaceholder: 'Filter locales…',
    onChange: (val) => {
      libraryLocale = val;
      libraryVisibleLimit = LIBRARY_PAGE_SIZE;
      localeSelect.update({ value: val });
      render();
    },
  });

  const contextSlot = document.createElement('div');
  contextSelect = mountSelect(contextSlot, {
    label: 'Context',
    value: libraryContext,
    options: CONTEXT_OPTIONS,
    searchable: CONTEXT_OPTIONS.length > 6,
    searchPlaceholder: 'Filter contexts…',
    onChange: (val) => {
      libraryContext = val;
      libraryVisibleLimit = LIBRARY_PAGE_SIZE;
      contextSelect.update({ value: val });
      render();
    },
  });

  const roleSlot = document.createElement('div');
  roleSelect = mountSelect(roleSlot, {
    label: 'ID Role',
    value: libraryRole,
    options: ROLE_OPTIONS,
    searchable: ROLE_OPTIONS.length > 6,
    searchPlaceholder: 'Filter roles…',
    onChange: (val) => {
      libraryRole = val;
      libraryVisibleLimit = LIBRARY_PAGE_SIZE;
      roleSelect.update({ value: val });
      render();
    },
  });

  const genderSlot = document.createElement('div');
  genderSelect = mountSelect(genderSlot, {
    label: 'Gender',
    value: libraryGender,
    options: GENDER_OPTIONS,
    onChange: (val) => {
      if (val === 'all' || val === 'female' || val === 'male' || val === 'neutral') {
        libraryGender = val;
        libraryVisibleLimit = LIBRARY_PAGE_SIZE;
        genderSelect.update({ value: val });
        render();
      }
    },
  });

  const pitchSlot = document.createElement('div');
  pitchSelect = mountSelect(pitchSlot, {
    label: 'Pitch',
    value: libraryPitch,
    options: PITCH_OPTIONS,
    onChange: (val) => {
      if (val === 'all' || val === 'low' || val === 'medium' || val === 'high') {
        libraryPitch = val;
        libraryVisibleLimit = LIBRARY_PAGE_SIZE;
        pitchSelect.update({ value: val });
        render();
      }
    },
  });

  resetFacetsWrap = document.createElement('div');
  resetFacetsWrap.className = 'gv-facet-actions';
  resetFacetsWrap.hidden = true;
  resetFacetsBtn = mountButton(resetFacetsWrap, {
    label: 'Reset facets',
    variant: 'ghost',
    size: 'sm',
    onClick: () => resetLibraryFacets(false),
  });

  facetGrid.append(localeSlot, contextSlot, roleSlot, genderSlot, pitchSlot, resetFacetsWrap);
  libraryFilterWrap.append(facetGrid);

  const searchWrap = document.createElement('div');
  searchWrap.className = 'gv-search-wrap';
  searchField = mountSearchField(searchWrap, {
    value: searchQuery,
    label: 'Filter voices',
    placeholder: 'Filter by name, raw ID, or style (comma-separate IDs)...',
    onChange: (nextVal) => {
      searchQuery = nextVal;
      libraryVisibleLimit = LIBRARY_PAGE_SIZE;
      searchField.update({ value: nextVal });
      render();
    },
  });

  toolbar.append(featuredFilterWrap, libraryFilterWrap, searchWrap);
  root.append(toolbar);

  // 6. Status & Voice Count Bar
  const statusBar = document.createElement('div');
  statusBar.className = 'gv-status-bar';
  statusMsgEl = document.createElement('span');
  statusMsgEl.className = 'gv-status-msg';
  countMsgEl = document.createElement('span');
  countMsgEl.id = 'voice-count-summary';
  countMsgEl.className = 'gv-count-summary';
  statusBar.append(statusMsgEl, countMsgEl);
  root.append(statusBar);

  // 7. Empty State, Grid, and Load More Pagination
  emptyWrapEl = document.createElement('div');
  emptyWrapEl.hidden = true;
  emptyHandle = mountEmpty(emptyWrapEl, {
    title: 'No matching voices',
    body: 'No matching voices found for the selected filters.',
  });

  gridEl = document.createElement('div');
  gridEl.id = 'voice-grid-container';
  gridEl.className = 'gv-voice-grid';

  loadMoreWrapEl = document.createElement('div');
  loadMoreWrapEl.id = 'voice-load-more-row';
  loadMoreWrapEl.className = 'gv-load-more';
  loadMoreWrapEl.hidden = true;
  loadMoreBtn = mountButton(loadMoreWrapEl, {
    label: 'Show more',
    variant: 'outline',
    size: 'sm',
    onClick: () => {
      libraryVisibleLimit += LIBRARY_PAGE_SIZE;
      render();
    },
  });

  root.append(emptyWrapEl, gridEl, loadMoreWrapEl);
}

// OpenChamber Extension Host Connection
host.onReady((context) => {
  applyHostReady(context, document.documentElement);
  if (!mounted) {
    mounted = true;
    buildDomOnce();
  }
  render();
});

window.addEventListener('pagehide', () => {
  playbackRunId += 1;
  stopCurrentAudio();
  disposeRenderedCards();
});
