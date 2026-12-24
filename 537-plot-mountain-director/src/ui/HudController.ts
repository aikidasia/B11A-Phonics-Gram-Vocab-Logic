import { STATIONS, STORIES } from '../data/stories';
import { StudioAudio } from '../audio/StudioAudio';
import { StoryboardScene } from '../scenes/StoryboardScene';
import { GameHandleState, StationMeta, StoryBeat, StoryData } from '../types';

export class HudController {
  private scene: StoryboardScene;
  private audio: StudioAudio;

  private titleOverlay: HTMLElement;
  private btnStart: HTMLButtonElement;
  private coverControlsNote: HTMLElement;

  private hudTop: HTMLElement;
  private storyTabsEl: HTMLElement;
  private storyTitleEl: HTMLElement;
  private storySubEl: HTMLElement;
  private tensionFillPath: SVGPathElement | null;
  private tensionCountEl: HTMLElement;
  private btnDcToggle: HTMLButtonElement;
  private btnMentor: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private muteIcon: HTMLElement;

  private hintPill: HTMLElement;
  private mentorBubble: HTMLElement;
  private mentorText: HTMLElement;
  private btnMentorSpot: HTMLButtonElement;
  private btnMentorClose: HTMLButtonElement;
  private continuityToast: HTMLElement;

  private cinemaOverlay: HTMLElement;
  private cinemaStationLabel: HTMLElement;
  private cinemaDcPill: HTMLElement;
  private cinemaBeatTitle: HTMLElement;
  private cinemaCaption: HTMLElement;
  private cinemaDots: HTMLElement;
  private btnCinemaNext: HTMLButtonElement;
  private btnCinemaSkip: HTMLButtonElement;

  private completeOverlay: HTMLElement;
  private completeKicker: HTMLElement;
  private completeTitle: HTMLElement;
  private completeStats: HTMLElement;
  private dcThumb: HTMLImageElement;
  private dcTitle: HTMLElement;
  private dcDesc: HTMLElement;
  private btnSwapDc: HTMLButtonElement;
  private btnReplayFilm: HTMLButtonElement;
  private btnNextStory: HTMLButtonElement;

  private toastTimer: number | null = null;
  private lastPlacedCount = 0;
  private sceneReady = false;

  constructor(scene: StoryboardScene, audio: StudioAudio) {
    this.scene = scene;
    this.audio = audio;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.coverControlsNote = document.getElementById('cover-controls-note')!;

    this.hudTop = document.getElementById('hud-top')!;
    this.storyTabsEl = document.getElementById('story-tabs')!;
    this.storyTitleEl = document.getElementById('hud-story-title')!;
    this.storySubEl = document.getElementById('hud-story-sub')!;
    this.tensionFillPath = document.getElementById('tension-fill-path') as SVGPathElement | null;
    this.tensionCountEl = document.getElementById('hud-tension-count')!;
    this.btnDcToggle = document.getElementById('btn-dc-toggle') as HTMLButtonElement;
    this.btnMentor = document.getElementById('btn-mentor') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.muteIcon = document.getElementById('mute-icon')!;

    this.hintPill = document.getElementById('hint-pill')!;
    this.mentorBubble = document.getElementById('mentor-bubble')!;
    this.mentorText = document.getElementById('mentor-text')!;
    this.btnMentorSpot = document.getElementById('btn-mentor-spot') as HTMLButtonElement;
    this.btnMentorClose = document.getElementById('btn-mentor-close') as HTMLButtonElement;
    this.continuityToast = document.getElementById('continuity-toast')!;

    this.cinemaOverlay = document.getElementById('cinema-overlay')!;
    this.cinemaStationLabel = document.getElementById('cinema-station-label')!;
    this.cinemaDcPill = document.getElementById('cinema-dc-pill')!;
    this.cinemaBeatTitle = document.getElementById('cinema-beat-title')!;
    this.cinemaCaption = document.getElementById('cinema-caption')!;
    this.cinemaDots = document.getElementById('cinema-dots')!;
    this.btnCinemaNext = document.getElementById('btn-cinema-next') as HTMLButtonElement;
    this.btnCinemaSkip = document.getElementById('btn-cinema-skip') as HTMLButtonElement;

    this.completeOverlay = document.getElementById('complete-overlay')!;
    this.completeKicker = document.getElementById('complete-kicker')!;
    this.completeTitle = document.getElementById('complete-title')!;
    this.completeStats = document.getElementById('complete-stats')!;
    this.dcThumb = document.getElementById('dc-thumb') as HTMLImageElement;
    this.dcTitle = document.getElementById('dc-title')!;
    this.dcDesc = document.getElementById('dc-desc')!;
    this.btnSwapDc = document.getElementById('btn-swap-dc') as HTMLButtonElement;
    this.btnReplayFilm = document.getElementById('btn-replay-film') as HTMLButtonElement;
    this.btnNextStory = document.getElementById('btn-next-story') as HTMLButtonElement;

    // Gate start button until scene create() completes
    this.btnStart.disabled = true;

    // Device-aware control copy
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.coverControlsNote.textContent = 'Drag or tap scene cards to plot all 3 original tales';
      this.storySubEl.textContent = 'Drag or tap cards onto the mountain';
    }

    this.bindDomEvents();
    this.bindSceneEvents();
    this.syncMuteIcon();
  }

  private bindDomEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (!this.sceneReady) return;
      this.scene.enterGameplayFromTitle();
    });

    this.btnMentor.addEventListener('click', () => {
      this.scene.triggerClue();
    });

    this.btnMentorSpot.addEventListener('click', () => {
      this.scene.highlightClueCard();
      this.mentorBubble.classList.add('hidden');
    });

    this.btnMentorClose.addEventListener('click', () => {
      this.mentorBubble.classList.add('hidden');
      this.scene.clearClueHighlight();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteIcon();
    });

    this.btnDcToggle.addEventListener('click', () => {
      this.scene.toggleDirectorsCut();
    });

    this.btnCinemaNext.addEventListener('click', () => {
      this.scene.advanceCinemaBeat();
    });

    this.btnCinemaSkip.addEventListener('click', () => {
      this.scene.skipCinema();
    });

    this.btnSwapDc.addEventListener('click', () => {
      this.completeOverlay.classList.add('hidden');
      this.scene.startMiniFilm(true);
    });

    this.btnReplayFilm.addEventListener('click', () => {
      this.completeOverlay.classList.add('hidden');
      this.scene.startMiniFilm(false);
    });

    this.btnNextStory.addEventListener('click', () => {
      this.completeOverlay.classList.add('hidden');
      const nextIdx = (this.scene.getState().storyIndex + 1) % STORIES.length;
      this.scene.startStory(nextIdx);
    });
  }

  private bindSceneEvents(): void {
    this.scene.bus.on('scene-ready', () => {
      this.sceneReady = true;
      this.btnStart.disabled = false;
      this.renderStoryTabs(this.scene.getState());
    });

    this.scene.bus.on('state-changed', (state: GameHandleState) => {
      this.syncUI(state);
    });

    this.scene.bus.on('card-selected', (beat: StoryBeat | null) => {
      if (beat) {
        this.hintPill.textContent = `Selected "${beat.title}" — tap a mountain station to place it`;
        this.hintPill.classList.remove('hidden');
      } else {
        this.hintPill.classList.add('hidden');
      }
    });

    this.scene.bus.on('mentor-clue', (msg: string) => {
      this.mentorText.textContent = msg;
      this.mentorBubble.classList.remove('hidden');
    });

    this.scene.bus.on('continuity-break', (msg: string) => {
      this.showToast(msg);
    });

    this.scene.bus.on(
      'cinema-beat',
      (payload: {
        beatIndex: number;
        beat: StoryBeat;
        station: StationMeta;
        story: StoryData;
      }) => {
        this.renderCinemaBeat(payload.beatIndex, payload.beat, payload.station);
      },
    );

    this.scene.bus.on(
      'story-complete',
      (payload: {
        story: StoryData;
        mistakes: number;
        score: number;
        directorsCutActive: boolean;
      }) => {
        this.renderCompleteModal(
          payload.story,
          payload.mistakes,
          payload.directorsCutActive,
        );
      },
    );

    this.scene.bus.on('toggle-mute-request', () => {
      this.audio.toggleMute();
      this.syncMuteIcon();
    });
  }

  private syncUI(state: GameHandleState): void {
    const story = STORIES[state.storyIndex];

    // Title overlay visibility
    this.titleOverlay.classList.toggle('hidden', state.screen !== 'title');
    this.hudTop.classList.toggle('hidden', state.screen !== 'playing');
    this.cinemaOverlay.classList.toggle('hidden', state.screen !== 'cinema');
    this.completeOverlay.classList.toggle('hidden', state.screen !== 'complete');

    if (state.screen !== 'playing') {
      this.mentorBubble.classList.add('hidden');
      this.hintPill.classList.add('hidden');
      this.hideToast();
    } else if (state.placedCount > this.lastPlacedCount) {
      this.hideToast();
    }
    this.lastPlacedCount = state.placedCount;

    // Top HUD info
    this.storyTitleEl.textContent = story.title;
    this.tensionCountEl.textContent = `${state.placedCount}/5`;

    // Tension SVG curve progress
    if (this.tensionFillPath) {
      const dashOffset = 80 * (1 - state.placedCount / 5);
      this.tensionFillPath.setAttribute('stroke-dashoffset', String(dashOffset));
    }
    for (let i = 0; i < 5; i++) {
      const dot = document.getElementById(`t-dot-${i}`);
      if (dot) {
        dot.setAttribute(
          'fill',
          i < state.placedCount ? (i === 2 ? '#b84a32' : '#d98c2b') : '#c8b391',
        );
      }
    }

    // Director's Cut toggle button in HUD when unlocked
    this.btnDcToggle.classList.toggle('hidden', !state.directorsCutUnlocked);
    this.btnDcToggle.textContent = state.directorsCutActive
      ? "★ Director's Cut: ON"
      : "★ Director's Cut";

    this.renderStoryTabs(state);
  }

  private renderStoryTabs(state: GameHandleState): void {
    const save = this.scene.getSaveData();
    this.storyTabsEl.innerHTML = '';

    STORIES.forEach((story, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `story-tab${idx === state.storyIndex ? ' active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === state.storyIndex));

      const done = save.completedStoryIds.includes(story.id);
      const label = document.createElement('span');
      label.textContent = story.shortName;
      btn.appendChild(label);

      if (done) {
        const star = document.createElement('span');
        star.className = 'badge-star';
        star.textContent = '★';
        star.title = "Completed · Director's Cut Unlocked";
        btn.appendChild(star);
      }

      btn.addEventListener('click', () => {
        if (idx !== state.storyIndex) {
          this.scene.startStory(idx);
        }
      });
      this.storyTabsEl.appendChild(btn);
    });
  }

  private renderCinemaBeat(
    beatIndex: number,
    beat: StoryBeat,
    station: StationMeta,
  ): void {
    this.cinemaStationLabel.textContent = `${station.shortLabel.toUpperCase()} · TENSION ${station.tensionPct}%`;
    this.cinemaDcPill.classList.toggle('hidden', !beat.isDirectorsCut);
    this.cinemaBeatTitle.textContent = beat.title;
    this.cinemaCaption.textContent = beat.filmCaption;
    this.btnCinemaNext.textContent =
      beatIndex === 4 ? 'Finish Film ▸' : 'Next Beat ▸';

    this.cinemaDots.innerHTML = '';
    STATIONS.forEach((st, idx) => {
      const el = document.createElement('span');
      el.className = `cinema-dot${idx === beatIndex ? ' active' : idx < beatIndex ? ' done' : ''}`;
      el.textContent = `${idx + 1}. ${st.label}`;
      this.cinemaDots.appendChild(el);
    });
  }

  private renderCompleteModal(
    story: StoryData,
    mistakes: number,
    directorsCutActive: boolean,
  ): void {
    this.completeKicker.textContent = directorsCutActive
      ? "Director's Cut Premiere Complete!"
      : "That's a Wrap!";
    this.completeTitle.textContent = story.title;
    this.completeStats.textContent =
      mistakes === 0
        ? 'Flawless continuity! All 5 plot elevations nailed on the first take.'
        : `All 5 story beats plotted cleanly with ${mistakes} continuity ${mistakes === 1 ? 'fix' : 'fixes'}.`;

    this.dcThumb.src = story.directorsCut.imagePath;
    this.dcTitle.textContent = `★ Director's Cut: ${story.directorsCut.title}`;
    this.dcDesc.textContent = story.directorsCut.unlockBlurb;

    this.btnSwapDc.textContent = directorsCutActive
      ? "★ Replay Director's Cut"
      : "★ Watch Director's Cut";
  }

  private showToast(msg: string): void {
    this.continuityToast.innerHTML = `<strong>Ink Blot!</strong> ${msg}`;
    this.continuityToast.classList.remove('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.hideToast();
    }, 3400);
  }

  private hideToast(): void {
    this.continuityToast.classList.add('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  }

  private syncMuteIcon(): void {
    const muted = this.audio.isMuted();
    this.muteIcon.textContent = muted ? '🔇' : '🔊';
    this.btnMute.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
  }
}
