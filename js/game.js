(() => {
  "use strict";

  const WORLD_WIDTH = 900;
  const WORLD_HEIGHT = 600;
  const CALIBRATION_MIN = 0;
  const CALIBRATION_MAX = 10;
  const CALIBRATION_STEP = 0.5;
  const HIGH_SCORE_STORAGE_KEY = "g0759CeramicMicrometerHighScore";
  const LEVEL_PROGRESS_STORAGE_KEY = "g0759CeramicMicrometerUnlockedLevel";
  const THERMAL_CRACK_PENALTY = 50;
  const TIME_BONUS_POINTS_PER_SECOND = 2;
  const MAX_PHYSICS_STEP_SECONDS = 1 / 60;
  const LEVEL_CONFIGS = {
    1: {
      number: 1,
      theme: "BEGINNER POTTERY KILN CHAMBER",
      startPlatform: { x: 78, y: 450, width: 236, height: 24 },
      destinationPlatform: { x: 586, y: 386, width: 236, height: 24 },
      initialCalibration: 2,
      calibrationTarget: 7.5,
      calibrationTolerance: 0.25,
      bridgeOffsetPerUnit: 8,
      timeLimit: 120,
      crackPaths: []
    },
    2: {
      number: 2,
      theme: "ADVANCED POTTERY KILN CHAMBER",
      startPlatform: { x: 50, y: 454, width: 205, height: 24 },
      destinationPlatform: { x: 680, y: 384, width: 170, height: 24 },
      initialCalibration: 3.5,
      calibrationTarget: 9,
      calibrationTolerance: 0.1,
      bridgeOffsetPerUnit: 10,
      timeLimit: 90,
      crackPaths: [
        {
          fromX: 280,
          toX: 600,
          travelSeconds: 16,
          phaseSeconds: 0,
          warningDistance: 130,
          activationPeriodSeconds: 12,
          warningSeconds: 3,
          activeSeconds: 4.5,
          activationOffsetSeconds: 0
        },
        {
          fromX: 280,
          toX: 600,
          travelSeconds: 16,
          phaseSeconds: 16,
          warningDistance: 130,
          activationPeriodSeconds: 12,
          warningSeconds: 3,
          activeSeconds: 4.5,
          activationOffsetSeconds: 9
        }
      ]
    }
  };
  let activeLevel = LEVEL_CONFIGS[1];
  let START_PLATFORM = activeLevel.startPlatform;
  let DESTINATION_PLATFORM = activeLevel.destinationPlatform;
  let BRIDGE_START_X = START_PLATFORM.x + START_PLATFORM.width;
  let BRIDGE_END_X = DESTINATION_PLATFORM.x;
  let INITIAL_CALIBRATION = activeLevel.initialCalibration;
  let CALIBRATION_TARGET = activeLevel.calibrationTarget;
  let CALIBRATION_TOLERANCE = activeLevel.calibrationTolerance;
  let BRIDGE_OFFSET_PER_UNIT = activeLevel.bridgeOffsetPerUnit;
  const DIAL_CENTER = { x: 450, y: 250 };
  const DIAL_RADIUS = 58;
  const MAX_CALIBRATION_PARTICLES = 24;
  const CALIBRATION_PARTICLES_PER_ADJUSTMENT = 4;
  const SPARK_COLORS = ["#ffa456", "#ffb65e", "#ffd286"];
  const canvas = document.getElementById("gameCanvas");
  const gameBoard = document.getElementById("gameBoard");
  const gamePanel = document.getElementById("gamePanel");
  const gameContent = document.getElementById("gameContent");
  const mainMenuScreen = document.getElementById("mainMenuScreen");
  const levelSelectionScreen = document.getElementById("levelSelectionScreen");
  const instructionsScreen = document.getElementById("instructionsScreen");
  const soundSettingsScreen = document.getElementById("soundSettingsScreen");
  const audioSettingsControls = document.getElementById("audioSettingsControls");
  const audioControls = document.getElementById("audioControls");
  const menuBestScoreDisplay = document.getElementById("menuBestScore");
  const selectLevelOneButton = document.getElementById("selectLevelOneButton");
  const selectLevelTwoButton = document.getElementById("selectLevelTwoButton");
  const levelTwoStatusDisplay = document.getElementById("levelTwoStatus");
  const menuPlayButton = document.getElementById("menuPlayButton");
  const menuLevelSelectionButton =
    document.getElementById("menuLevelSelectionButton");
  const menuInstructionsButton = document.getElementById("menuInstructionsButton");
  const menuSoundSettingsButton =
    document.getElementById("menuSoundSettingsButton");
  const startButton = document.getElementById("startGameButton");
  const levelDisplay = document.getElementById("currentLevel");
  const scoreDisplay = document.getElementById("score");
  const scoreNotificationDisplay = document.getElementById("scoreNotification");
  const highScoreDisplay = document.getElementById("highScore");
  const soundToggleButton = document.getElementById("soundToggleButton");
  const musicToggleButton = document.getElementById("musicToggleButton");
  const musicVolumeSlider = document.getElementById("musicVolumeSlider");
  const musicVolumeValue = document.getElementById("musicVolumeValue");
  const timerDisplay = document.getElementById("timer");
  const timerHudItem = document.getElementById("timerHudItem");
  const timerWarningDisplay = document.getElementById("timerWarning");
  const messageDisplay = document.getElementById("gameMessage");
  const levelTutorial = document.getElementById("levelTutorial");
  const tutorialTitle = document.getElementById("tutorialTitle");
  const tutorialLevelOne = document.getElementById("tutorialLevelOne");
  const tutorialLevelTwo = document.getElementById("tutorialLevelTwo");
  const tutorialDismissButton =
    document.getElementById("tutorialDismissButton");
  const tutorialReplayButton = document.getElementById("tutorialReplayButton");
  const hazardWarningDisplay = document.getElementById("hazardWarning");
  const leftControl = document.getElementById("moveLeftButton");
  const rightControl = document.getElementById("moveRightButton");
  const mobileJumpButton = document.getElementById("mobileJumpButton");
  const mobileCalibrationMinusButton =
    document.getElementById("mobileCalibrationMinusButton");
  const mobileCalibrationPlusButton =
    document.getElementById("mobileCalibrationPlusButton");
  const mobilePauseGameButton = document.getElementById("mobilePauseGameButton");
  const calibrationValueDisplay = document.getElementById("calibrationValue");
  const calibrationTargetDisplay = document.getElementById("calibrationTargetValue");
  const calibrationIndicator = document.getElementById("calibrationIndicator");
  const calibrationStatusDisplay = document.getElementById("calibrationStatus");
  const calibrationMinusButton = document.getElementById("calibrationMinusButton");
  const calibrationPlusButton = document.getElementById("calibrationPlusButton");
  const levelProgressDisplay = document.getElementById("levelProgress");
  const levelProgressValueDisplay = document.getElementById("levelProgressValue");
  const completionScreen = document.getElementById("completionScreen");
  const completionEyebrow = document.getElementById("completionEyebrow");
  const completionTitle = document.getElementById("completionTitle");
  const completionDescription = document.getElementById("completionDescription");
  const completionTimeDisplay = document.getElementById("completionTime");
  const completionScoreLabel = document.getElementById("completionScoreLabel");
  const completionScoreDisplay = document.getElementById("completionScore");
  const completionPointsEarnedDisplay =
    document.getElementById("completionPointsEarned");
  const completionHighScoreDisplay = document.getElementById("completionHighScore");
  const completionCalibrationBonusDisplay =
    document.getElementById("completionCalibrationBonus");
  const completionCrossingBonusDisplay =
    document.getElementById("completionCrossingBonus");
  const completionLevelBonusDisplay = document.getElementById("completionLevelBonus");
  const completionTimeBonusDisplay = document.getElementById("completionTimeBonus");
  const completionPenaltyDisplay = document.getElementById("completionPenalty");
  const continueLevelButton = document.getElementById("continueLevelButton");
  const playAgainButton = document.getElementById("playAgainButton");
  const restartLevelButton = document.getElementById("restartLevelButton");
  const mainMenuButton = document.getElementById("mainMenuButton");
  const pauseGameButton = document.getElementById("pauseGameButton");
  const pauseMainMenuButton =
    document.getElementById("pauseMainMenuButton");
  const restartGameButton = document.getElementById("restartGameButton");
  const mobileRestartGameButton = document.getElementById("mobileRestartGameButton");

  if (!canvas || !gameBoard || !gamePanel || !gameContent ||
      !mainMenuScreen || !levelSelectionScreen || !instructionsScreen ||
      !soundSettingsScreen || !audioSettingsControls || !audioControls ||
      !menuBestScoreDisplay || !selectLevelOneButton || !selectLevelTwoButton ||
      !levelTwoStatusDisplay || !menuPlayButton || !menuLevelSelectionButton ||
      !menuInstructionsButton || !menuSoundSettingsButton ||
      !startButton || !levelDisplay || !scoreDisplay ||
      !soundToggleButton || !musicToggleButton ||
      !musicVolumeSlider || !musicVolumeValue ||
      !scoreNotificationDisplay ||
      !highScoreDisplay ||
      !timerDisplay || !timerHudItem || !timerWarningDisplay ||
      !pauseGameButton || !pauseMainMenuButton ||
      !messageDisplay || !levelTutorial || !tutorialTitle ||
      !tutorialLevelOne || !tutorialLevelTwo || !tutorialDismissButton ||
      !tutorialReplayButton || !hazardWarningDisplay ||
      !leftControl || !rightControl || !mobileJumpButton ||
      !mobileCalibrationMinusButton || !mobileCalibrationPlusButton ||
      !mobilePauseGameButton ||
      !calibrationValueDisplay || !calibrationTargetDisplay ||
      !calibrationIndicator || !calibrationStatusDisplay ||
      !calibrationMinusButton ||
      !calibrationPlusButton || !levelProgressDisplay ||
      !levelProgressValueDisplay || !completionScreen ||
      !completionEyebrow || !completionTitle || !completionDescription ||
      !completionTimeDisplay || !completionScoreLabel || !completionScoreDisplay ||
      !completionPointsEarnedDisplay ||
      !completionHighScoreDisplay || !completionCalibrationBonusDisplay ||
      !completionCrossingBonusDisplay || !completionLevelBonusDisplay ||
      !completionTimeBonusDisplay || !completionPenaltyDisplay ||
      !continueLevelButton || !playAgainButton || !restartLevelButton ||
      !mainMenuButton || !restartGameButton || !mobileRestartGameButton) {
    throw new Error("Ceramic Micrometer could not initialize: a required game element is missing.");
  }

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Ceramic Micrometer could not initialize a 2D canvas context.");
  }
  let reducedEnvironmentalEffects = false;
  let environmentSparkCount = 14;

  const fogSpriteCanvas = document.createElement("canvas");
  fogSpriteCanvas.width = 256;
  fogSpriteCanvas.height = 256;
  const fogSpriteContext = fogSpriteCanvas.getContext("2d");
  if (fogSpriteContext) {
    const fogGradient = fogSpriteContext.createRadialGradient(128, 128, 6, 128, 128, 128);
    fogGradient.addColorStop(0, "rgba(207, 214, 218, 0.62)");
    fogGradient.addColorStop(0.38, "rgba(194, 203, 208, 0.34)");
    fogGradient.addColorStop(0.76, "rgba(183, 194, 201, 0.1)");
    fogGradient.addColorStop(1, "rgba(183, 194, 201, 0)");
    fogSpriteContext.fillStyle = fogGradient;
    fogSpriteContext.fillRect(0, 0, fogSpriteCanvas.width, fogSpriteCanvas.height);
  }

  class SoundEffects {
    constructor(button) {
      this.button = button;
      this.enabled = true;
      this.context = null;
      this.masterGain = null;
      this.voices = new Set();
      this.rollingBuffer = null;
      this.rollingSource = null;
      this.rollingGain = null;
      this.rollingFilter = null;
      this.rollingVolume = 0;
      this.lastCalibrationSoundAt = Number.NEGATIVE_INFINITY;

      this.updateButton();
      this.button.addEventListener("click", () => this.toggle());
    }

    updateButton() {
      this.button.textContent = this.enabled ? "SOUND ON" : "SOUND OFF";
      this.button.setAttribute("aria-pressed", String(this.enabled));
      this.button.setAttribute(
        "aria-label",
        this.enabled ? "Turn sound effects off" : "Turn sound effects on"
      );
      this.button.title = this.enabled
        ? "Turn sound effects off"
        : "Turn sound effects on";
    }

    createContext() {
      if (this.context) return this.context;

      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) {
        this.enabled = false;
        this.button.disabled = true;
        this.button.textContent = "SOUND N/A";
        this.button.setAttribute("aria-pressed", "false");
        this.button.setAttribute("aria-label", "Sound effects are unavailable");
        this.button.title = "This browser does not support Web Audio.";
        console.warn("Ceramic Micrometer sound effects require Web Audio support.");
        return null;
      }

      try {
        this.context = new AudioContextConstructor();
      } catch (error) {
        this.enabled = false;
        this.button.disabled = true;
        this.button.textContent = "SOUND N/A";
        this.button.setAttribute("aria-pressed", "false");
        this.button.setAttribute("aria-label", "Sound effects are unavailable");
        this.button.title = "Web Audio could not be initialized.";
        console.error("Ceramic Micrometer could not initialize Web Audio.", error);
        return null;
      }

      this.masterGain = this.context.createGain();
      this.masterGain.gain.value = this.enabled ? 0.28 : 0;
      this.masterGain.connect(this.context.destination);
      return this.context;
    }

    unlock() {
      const audioContext = this.createContext();
      if (!audioContext || audioContext.state !== "suspended") return audioContext;

      const resumeRequest = audioContext.resume();
      if (resumeRequest && typeof resumeRequest.catch === "function") {
        resumeRequest.catch((error) => {
          this.button.title = "Interact with the game to enable sound.";
          console.warn("Ceramic Micrometer audio could not be resumed.", error);
        });
      }
      return audioContext;
    }

    setMasterGain(value) {
      if (!this.context || !this.masterGain) return;
      const now = this.context.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(value, now);
    }

    toggle() {
      this.enabled = !this.enabled;
      this.updateButton();
      if (!this.enabled) {
        this.setMasterGain(0);
        this.stopAll();
        return;
      }

      this.unlock();
      this.setMasterGain(0.28);
    }

    stopAll() {
      this.stopRolling(true);
      Array.from(this.voices).forEach((voice) => voice.stop());
    }

    stopRolling(immediate) {
      if (!this.rollingSource || !this.context || !this.rollingGain) return;

      const source = this.rollingSource;
      const gain = this.rollingGain;
      const now = this.context.currentTime;
      this.rollingSource = null;
      this.rollingGain = null;
      this.rollingFilter = null;
      this.rollingVolume = 0;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      if (immediate) {
        gain.gain.setValueAtTime(0, now);
        source.stop();
      } else {
        gain.gain.linearRampToValueAtTime(0, now + 0.04);
        source.stop(now + 0.05);
      }
    }

    startRolling() {
      if (!this.context || !this.masterGain || this.rollingSource) return;
      if (!this.rollingBuffer) {
        const sampleCount = Math.floor(this.context.sampleRate * 0.32);
        this.rollingBuffer = this.context.createBuffer(
          1,
          sampleCount,
          this.context.sampleRate
        );
        const samples = this.rollingBuffer.getChannelData(0);
        for (let index = 0; index < samples.length; index += 1) {
          samples[index] = (Math.random() * 2 - 1) * 0.55;
        }
      }

      const source = this.context.createBufferSource();
      const filter = this.context.createBiquadFilter();
      const gain = this.context.createGain();
      source.buffer = this.rollingBuffer;
      source.loop = true;
      filter.type = "lowpass";
      filter.frequency.value = 360;
      gain.gain.value = 0;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      source.onended = () => {
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
      source.start();
      this.rollingSource = source;
      this.rollingFilter = filter;
      this.rollingGain = gain;
      this.rollingVolume = 0;
    }

    updateRolling(horizontalVelocity, grounded) {
      const speed = Math.abs(horizontalVelocity);
      if (!this.enabled || !this.context || this.context.state !== "running" ||
          !grounded || speed < 28) {
        this.stopRolling(false);
        return;
      }

      this.startRolling();
      if (!this.rollingGain) return;
      const targetVolume = 0.025 + Math.min(1, speed / 210) * 0.055;
      if (Math.abs(targetVolume - this.rollingVolume) < 0.012) return;
      this.rollingGain.gain.setTargetAtTime(
        targetVolume,
        this.context.currentTime,
        0.045
      );
      this.rollingVolume = targetVolume;
    }

    playTone(frequency, duration, options = {}) {
      if (!this.enabled) return;
      if (!this.context || this.context.state !== "running") {
        this.unlock();
        return;
      }

      while (this.voices.size >= 5) {
        this.voices.values().next().value.stop();
      }

      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const startAt = this.context.currentTime + (options.delay || 0);
      const endFrequency = options.endFrequency;
      oscillator.type = options.type || "sine";
      oscillator.frequency.setValueAtTime(frequency, startAt);
      if (endFrequency) {
        oscillator.frequency.exponentialRampToValueAtTime(
          endFrequency,
          startAt + duration
        );
      }
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(options.volume || 0.07, startAt + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
      oscillator.connect(gain);
      gain.connect(this.masterGain);

      let stopped = false;
      const voice = {
        stop: () => {
          if (stopped) return;
          stopped = true;
          oscillator.stop();
          oscillator.disconnect();
          gain.disconnect();
          this.voices.delete(voice);
        }
      };
      oscillator.onended = () => {
        if (stopped) return;
        stopped = true;
        oscillator.disconnect();
        gain.disconnect();
        this.voices.delete(voice);
      };
      this.voices.add(voice);
      oscillator.start(startAt);
      oscillator.stop(startAt + duration + 0.01);
    }

    playCalibration(amount, isDialDrag) {
      if (isDialDrag) {
        const now = performance.now();
        if (now - this.lastCalibrationSoundAt < 65) return;
        this.lastCalibrationSoundAt = now;
      }
      this.playTone(amount > 0 ? 620 : 390, 0.045, {
        type: "square",
        endFrequency: amount > 0 ? 460 : 300,
        volume: 0.035
      });
    }

    playCalibrated() {
      this.playTone(520, 0.18, { endFrequency: 690, volume: 0.08 });
      this.playTone(660, 0.2, { delay: 0.08, endFrequency: 880, volume: 0.075 });
    }

    playCrossing() {
      this.playTone(250, 0.1, { endFrequency: 340, volume: 0.07 });
      this.playTone(390, 0.13, { delay: 0.055, volume: 0.065 });
    }

    playPoints(category) {
      const pitch = category === "time" ? 920 : category === "completion" ? 760 : 680;
      this.playTone(pitch, 0.11, { endFrequency: pitch * 1.16, volume: 0.055 });
    }

    playJump() {
      this.playTone(250, 0.13, {
        type: "triangle",
        endFrequency: 115,
        volume: 0.09
      });
    }

    playCrack() {
      this.playTone(145, 0.22, {
        type: "sawtooth",
        endFrequency: 52,
        volume: 0.12
      });
      this.playTone(220, 0.08, {
        type: "square",
        delay: 0.025,
        endFrequency: 95,
        volume: 0.06
      });
    }

    playLevelComplete() {
      [523, 659, 784].forEach((pitch, index) => {
        this.playTone(pitch, 0.19, {
          delay: index * 0.105,
          volume: 0.075
        });
      });
    }

    playGameOver() {
      this.playTone(240, 0.18, {
        type: "triangle",
        endFrequency: 155,
        volume: 0.09
      });
      this.playTone(150, 0.28, {
        delay: 0.12,
        type: "triangle",
        endFrequency: 72,
        volume: 0.085
      });
    }
  }

  const soundEffects = new SoundEffects(soundToggleButton);

  class BackgroundMusic {
    constructor(effects, toggleButton, volumeSlider, volumeOutput, isGameplayActive) {
      this.effects = effects;
      this.button = toggleButton;
      this.volumeSlider = volumeSlider;
      this.volumeOutput = volumeOutput;
      this.isGameplayActive = isGameplayActive;
      this.enabled = true;
      this.volume = Number(volumeSlider.value) / 100;
      this.context = null;
      this.gain = null;
      this.source = null;
      this.buffers = new Map();
      this.levelNumber = null;
      this.offset = 0;
      this.sourceStartedAt = 0;
      this.available = true;

      this.updateControls();
      this.button.addEventListener("click", () => this.toggle());
      this.volumeSlider.addEventListener("input", () => {
        this.setVolume(Number(this.volumeSlider.value) / 100);
      });
    }

    updateControls() {
      const percent = Math.round(this.volume * 100);
      this.button.textContent = this.enabled ? "MUSIC ON" : "MUSIC OFF";
      this.button.setAttribute("aria-pressed", String(this.enabled));
      this.button.setAttribute(
        "aria-label",
        this.enabled ? "Turn background music off" : "Turn background music on"
      );
      this.button.title = this.enabled
        ? "Turn background music off"
        : "Turn background music on";
      this.volumeOutput.value = `${percent}%`;
      this.volumeOutput.textContent = `${percent}%`;
      this.volumeSlider.setAttribute("aria-valuetext", `${percent} percent`);
    }

    disable(error) {
      this.available = false;
      this.stop(true);
      if (this.gain) {
        this.gain.disconnect();
        this.gain = null;
      }
      this.buffers.clear();
      this.button.disabled = true;
      this.button.textContent = "MUSIC N/A";
      this.button.setAttribute("aria-pressed", "false");
      this.button.setAttribute("aria-label", "Background music is unavailable");
      this.button.title = "Background music could not be initialized.";
      this.volumeSlider.disabled = true;
      console.error("Ceramic Micrometer background music could not be initialized.", error);
    }

    getContext() {
      if (!this.available) return null;
      const audioContext = this.effects.createContext();
      if (!audioContext) {
        this.available = false;
        this.button.disabled = true;
        this.button.textContent = "MUSIC N/A";
        this.button.setAttribute("aria-pressed", "false");
        this.button.setAttribute("aria-label", "Background music is unavailable");
        this.button.title = "This browser does not support Web Audio.";
        this.volumeSlider.disabled = true;
        return null;
      }

      if (!this.gain) {
        try {
          this.context = audioContext;
          this.gain = audioContext.createGain();
          this.gain.gain.value = this.volume * 0.55;
          this.gain.connect(audioContext.destination);
        } catch (error) {
          this.disable(error);
          return null;
        }
      }
      return audioContext;
    }

    createTrack(levelNumber) {
      const audioContext = this.context;
      const track = levelNumber === 1
        ? {
            beatSeconds: 0.82,
            notes: [
              [392, 196], [440, 220], [523.25, 261.63], [440, 220],
              [392, 196], [329.63, 164.81], [349.23, 174.61], [392, 196]
            ]
          }
        : {
            beatSeconds: 0.49,
            notes: [
              [392, 196], [493.88, 246.94], [523.25, 261.63], [587.33, 293.66],
              [523.25, 261.63], [493.88, 246.94], [440, 220], [493.88, 246.94]
            ]
          };
      const duration = track.notes.length * track.beatSeconds;
      const buffer = audioContext.createBuffer(
        1,
        Math.ceil(audioContext.sampleRate * duration),
        audioContext.sampleRate
      );
      const samples = buffer.getChannelData(0);

      track.notes.forEach(([leadFrequency, harmonyFrequency], noteIndex) => {
        const startSample = Math.floor(
          noteIndex * track.beatSeconds * audioContext.sampleRate
        );
        const noteSamples = Math.floor(
          track.beatSeconds * 0.78 * audioContext.sampleRate
        );
        for (let index = 0; index < noteSamples; index += 1) {
          const sampleIndex = startSample + index;
          if (sampleIndex >= samples.length) break;
          const progress = index / noteSamples;
          const attack = Math.min(1, progress / 0.08);
          const release = Math.min(1, (1 - progress) / 0.3);
          const envelope = Math.min(attack, release);
          const time = index / audioContext.sampleRate;
          samples[sampleIndex] += envelope * (
            Math.sin(2 * Math.PI * leadFrequency * time) * 0.34 +
            Math.sin(2 * Math.PI * harmonyFrequency * time) * 0.13
          );
        }
      });
      this.buffers.set(levelNumber, buffer);
      return buffer;
    }

    start(levelNumber, resetPosition) {
      if (!this.enabled || !this.available) return;
      const audioContext = this.getContext();
      if (!audioContext) return;
      this.effects.unlock();

      if (this.source && this.levelNumber === levelNumber && !resetPosition) return;
      this.stop(Boolean(resetPosition));
      this.levelNumber = levelNumber;
      const buffer = this.buffers.get(levelNumber) || this.createTrack(levelNumber);
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(this.gain);
      source.onended = () => {
        source.disconnect();
        if (this.source === source) this.source = null;
      };
      try {
        source.start(0, this.offset % buffer.duration);
      } catch (error) {
        source.disconnect();
        this.disable(error);
        return;
      }
      this.source = source;
      this.sourceStartedAt = audioContext.currentTime;
    }

    stop(resetPosition) {
      if (this.source) {
        const source = this.source;
        this.source = null;
        source.stop();
      }
      if (resetPosition) this.offset = 0;
    }

    pause() {
      if (!this.source || !this.context) return;
      const buffer = this.source.buffer;
      this.offset = (
        this.offset + this.context.currentTime - this.sourceStartedAt
      ) % buffer.duration;
      this.stop(false);
    }

    resume() {
      if (this.enabled && this.isGameplayActive()) {
        this.start(this.levelNumber || state.levelNumber, false);
      }
    }

    setVolume(volume) {
      this.volume = Math.max(0, Math.min(1, volume));
      this.updateControls();
      if (!this.context || !this.gain) return;
      this.gain.gain.setTargetAtTime(
        this.volume * 0.55,
        this.context.currentTime,
        0.025
      );
    }

    toggle() {
      if (!this.available) return;
      this.enabled = !this.enabled;
      this.updateControls();
      if (this.enabled) {
        this.resume();
      } else {
        this.pause();
      }
    }
  }

  function loadHighScore() {
    const savedScore = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
    const parsedScore = Number(savedScore);
    return savedScore !== null && Number.isFinite(parsedScore) && parsedScore >= 0
      ? Math.floor(parsedScore)
      : 0;
  }

  function loadUnlockedLevel() {
    const savedLevel = Number(window.localStorage.getItem(LEVEL_PROGRESS_STORAGE_KEY));
    return Number.isFinite(savedLevel) && savedLevel >= 2 ? 2 : 1;
  }

  let unlockedLevel = loadUnlockedLevel();

  function createLevelAwards() {
    return {
      calibration: null,
      crossing: null,
      completion: null,
      time: null,
      penalty: 0
    };
  }

  const state = {
    phase: "ready",
    levelNumber: activeLevel.number,
    elapsedSeconds: 0,
    timeRemaining: activeLevel.timeLimit,
    timerWarning: null,
    score: 0,
    highScore: loadHighScore(),
    levelAwards: createLevelAwards(),
    tutorialStep: -1,
    tutorialVisible: true,
    lastFrameTime: null,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    calibration: INITIAL_CALIBRATION,
    bridgeOffset: (INITIAL_CALIBRATION - CALIBRATION_TARGET) * BRIDGE_OFFSET_PER_UNIT,
    dialAngle: -Math.PI / 2 +
      ((INITIAL_CALIBRATION - CALIBRATION_MIN) /
        (CALIBRATION_MAX - CALIBRATION_MIN)) * Math.PI * 2,
    dialPointerId: null,
    dialLastAngle: null,
    thermalCracks: [],
    destinationReached: false,
    bridgeCrossingSoundPlayed: false,
    lastPauseToggleAt: Number.NEGATIVE_INFINITY,
    lastRestartAt: Number.NEGATIVE_INFINITY
  };
  const calibrationParticles = [];

  const backgroundMusic = new BackgroundMusic(
    soundEffects,
    musicToggleButton,
    musicVolumeSlider,
    musicVolumeValue,
    () => state.phase === "running"
  );

  const menuScreens = {
    main: mainMenuScreen,
    levels: levelSelectionScreen,
    instructions: instructionsScreen,
    settings: soundSettingsScreen
  };
  const menuScreenLabels = {
    main: "Main menu",
    levels: "Level selection",
    instructions: "Instructions",
    settings: "Sound settings"
  };
  let activeMenuScreen = "main";
  let animationFrameId = null;

  function stopAnimationLoop() {
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    state.lastFrameTime = null;
  }

  function scheduleAnimationFrame() {
    if (animationFrameId === null && !gameContent.hidden) {
      animationFrameId = window.requestAnimationFrame(animate);
    }
  }

  function updateMenuStats() {
    menuBestScoreDisplay.textContent = String(state.highScore);
    const isLevelTwoUnlocked = unlockedLevel >= 2;
    selectLevelTwoButton.disabled = !isLevelTwoUnlocked;
    selectLevelTwoButton.classList.toggle("is-locked", !isLevelTwoUnlocked);
    selectLevelTwoButton.setAttribute(
      "aria-label",
      isLevelTwoUnlocked
        ? "Select Level 2: Thermal Challenge, unlocked"
        : "Level 2: Thermal Challenge, locked. Complete Level 1 to unlock."
    );
    levelTwoStatusDisplay.textContent = isLevelTwoUnlocked
      ? "UNLOCKED"
      : "Complete Beginner Kiln to unlock";
  }

  function unlockLevel(levelNumber) {
    if (levelNumber <= unlockedLevel) return;
    unlockedLevel = Math.min(2, levelNumber);
    window.localStorage.setItem(
      LEVEL_PROGRESS_STORAGE_KEY,
      String(unlockedLevel)
    );
    updateMenuStats();
  }

  function showMenuScreen(screenName, shouldFocus = true) {
    const screen = menuScreens[screenName];
    if (!screen) {
      throw new RangeError(`Unknown ceramic micrometer menu screen: ${screenName}`);
    }

    stopAnimationLoop();
    activeMenuScreen = screenName;
    Object.keys(menuScreens).forEach((name) => {
      menuScreens[name].hidden = name !== screenName;
    });
    gameContent.hidden = true;
    audioSettingsControls.appendChild(audioControls);
    document.body.classList.remove("is-playing", "is-paused");
    gamePanel.setAttribute("aria-label", menuScreenLabels[screenName]);
    if (shouldFocus) {
      const firstControl = screen.querySelector(
        "button:not(:disabled), input:not(:disabled)"
      );
      if (firstControl) firstControl.focus();
    }
  }

  function showGameContent() {
    Object.keys(menuScreens).forEach((name) => {
      menuScreens[name].hidden = true;
    });
    activeMenuScreen = null;
    gamePanel.setAttribute("aria-label", "Game");
    gameContent.hidden = false;
    gameBoard.appendChild(audioControls);
    resizeCanvas();
  }

  function animateScoreChange(isPenalty) {
    scoreDisplay.classList.remove("score-pop", "score-loss");
    void scoreDisplay.offsetWidth;
    scoreDisplay.classList.add(isPenalty ? "score-loss" : "score-pop");
  }

  function showScoreNotification(points, category) {
    if (points === 0) return;

    const categoryLabels = {
      calibration: "CALIBRATION",
      crossing: "CROSSING",
      completion: "LEVEL BONUS",
      time: "TIME BONUS",
      penalty: "THERMAL CRACK"
    };
    const pointsLabel = points > 0 ? `+${points}` : String(points);
    scoreNotificationDisplay.textContent =
      `${pointsLabel} ${categoryLabels[category] || "POINTS"}`;
    scoreNotificationDisplay.hidden = false;
    scoreNotificationDisplay.classList.remove("is-visible", "is-penalty");
    void scoreNotificationDisplay.offsetWidth;
    scoreNotificationDisplay.classList.add("is-visible");
    if (points < 0) scoreNotificationDisplay.classList.add("is-penalty");
  }

  function applyScoreChange(points, category) {
    const previousScore = state.score;
    state.score = Math.max(0, state.score + points);
    if (state.score === previousScore) return;

    scoreDisplay.textContent = String(state.score);
    showScoreNotification(state.score - previousScore, category);
    if (state.score > state.highScore) {
      state.highScore = state.score;
      window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(state.highScore));
      highScoreDisplay.textContent = String(state.highScore);
      updateMenuStats();
    }
    animateScoreChange(points < 0);
  }

  function awardLevelPoints(category, points) {
    if (state.levelAwards[category] !== null) return false;

    state.levelAwards[category] = points;
    if (points > 0) {
      applyScoreChange(points, category);
      soundEffects.playPoints(category);
    }
    return true;
  }

  function penalizeScore(points) {
    state.levelAwards.penalty += points;
    applyScoreChange(-points, "penalty");
  }

  function bridgeSurfaceY(x, offset = state.bridgeOffset) {
    const clampedX = Math.max(BRIDGE_START_X, Math.min(BRIDGE_END_X, x));
    const progress = (clampedX - BRIDGE_START_X) / (BRIDGE_END_X - BRIDGE_START_X);
    return START_PLATFORM.y +
      (DESTINATION_PLATFORM.y - START_PLATFORM.y) * progress +
      offset;
  }

  function overlapsPlayerSweep(previousX, currentX, radius, left, right) {
    return Math.max(previousX, currentX) + radius > left &&
      Math.min(previousX, currentX) - radius < right;
  }

  function overlapsPlayerAtX(x, radius, left, right) {
    return x + radius > left && x - radius < right;
  }

  function crossesSurface(previousBottom, currentBottom, verticalVelocity, surfaceY) {
    return verticalVelocity >= 0 &&
      previousBottom <= surfaceY &&
      currentBottom >= surfaceY;
  }

  function isBridgeCalibrated() {
    return Math.abs(state.calibration - CALIBRATION_TARGET) <= CALIBRATION_TOLERANCE &&
      Math.abs(state.bridgeOffset) <= CALIBRATION_TOLERANCE * BRIDGE_OFFSET_PER_UNIT + 0.25;
  }

  class Player {
    constructor(platform) {
      this.radius = 19;
      this.gravity = 900;
      this.platform = platform;
      this.destinationPlatform = DESTINATION_PLATFORM;
      this.acceleration = 900;
      this.friction = 1250;
      this.maxSpeed = 210;
      this.jumpSpeed = 420;
      this.reset();
    }

    reset(platform = this.platform, destinationPlatform = this.destinationPlatform) {
      this.platform = platform;
      this.destinationPlatform = destinationPlatform;
      this.x = this.platform.x + this.platform.width * 0.62;
      this.y = this.platform.y - this.radius;
      this.horizontalVelocity = 0;
      this.verticalVelocity = 0;
      this.rollingAngle = 0;
      this.grounded = true;
      this.inputDirection = 0;
      this.jumpEnabled = false;
      this.fell = false;
      this.idleTime = 0;
      this.landingAnimationTime = null;
      this.landingParticles = [];
    }

    setMovement(left, right) {
      this.inputDirection = Number(right) - Number(left);
    }

    jump() {
      if (!this.jumpEnabled || !this.grounded) return;

      this.verticalVelocity = -this.jumpSpeed;
      this.grounded = false;
      soundEffects.playJump();
    }

    update(deltaSeconds, bridgeCalibrated) {
      if (deltaSeconds <= 0) return;

      this.fell = false;
      const wasGrounded = this.grounded;
      const physicsStepCount = Math.max(
        1,
        Math.ceil(deltaSeconds / MAX_PHYSICS_STEP_SECONDS)
      );
      const physicsStep = deltaSeconds / physicsStepCount;
      let landingSpeed = 0;

      for (let step = 0; step < physicsStepCount; step += 1) {
        const wasGroundedAtStepStart = this.grounded;
        if (this.inputDirection !== 0) {
          this.horizontalVelocity +=
            this.inputDirection * this.acceleration * physicsStep;
          this.horizontalVelocity = Math.max(
            -this.maxSpeed,
            Math.min(this.maxSpeed, this.horizontalVelocity)
          );
        } else {
          const frictionStep = this.friction * physicsStep;
          this.horizontalVelocity = Math.sign(this.horizontalVelocity) *
            Math.max(0, Math.abs(this.horizontalVelocity) - frictionStep);
        }

        const previousX = this.x;
        const previousBottom = this.y + this.radius;
        this.verticalVelocity += this.gravity * physicsStep;
        this.x += this.horizontalVelocity * physicsStep;
        const minimumX = this.platform.x + this.radius;
        const maximumX = bridgeCalibrated
          ? this.destinationPlatform.x + this.destinationPlatform.width - this.radius
          : this.platform.x + this.platform.width - this.radius;
        if (this.x < minimumX || this.x > maximumX) {
          this.x = Math.max(minimumX, Math.min(maximumX, this.x));
          this.horizontalVelocity = 0;
        }
        this.y += this.verticalVelocity * physicsStep;

        let supportY = null;
        const currentBottom = this.y + this.radius;

        const platformRight = this.platform.x + this.platform.width;
        const wasOnStartPlatform = wasGroundedAtStepStart &&
          overlapsPlayerAtX(
            previousX,
            this.radius,
            this.platform.x,
            platformRight
          ) &&
          Math.abs(previousBottom - this.platform.y) <= 2;
        if (overlapsPlayerSweep(
              previousX,
              this.x,
              this.radius,
              this.platform.x,
              platformRight
            ) &&
            (wasOnStartPlatform || crossesSurface(
              previousBottom,
              currentBottom,
              this.verticalVelocity,
              this.platform.y
            ))) {
          supportY = this.platform.y;
        }

        if (bridgeCalibrated &&
            overlapsPlayerSweep(
              previousX,
              this.x,
              this.radius,
              BRIDGE_START_X,
              BRIDGE_END_X
            )) {
          const previousBridgeY = bridgeSurfaceY(previousX);
          const wasOnBridge = wasGroundedAtStepStart &&
            overlapsPlayerAtX(
              previousX,
              this.radius,
              BRIDGE_START_X,
              BRIDGE_END_X
            ) &&
            Math.abs(previousBottom - previousBridgeY) <= 2;
          const currentBridgeY = bridgeSurfaceY(this.x);
          if (wasOnBridge || crossesSurface(
            previousBottom,
            currentBottom,
            this.verticalVelocity,
            currentBridgeY
          )) {
            supportY = supportY === null
              ? currentBridgeY
              : Math.min(supportY, currentBridgeY);
          }
        }

        const destinationRight =
          this.destinationPlatform.x + this.destinationPlatform.width;
        const wasOnDestination = wasGroundedAtStepStart &&
          overlapsPlayerAtX(
            previousX,
            this.radius,
            this.destinationPlatform.x,
            destinationRight
          ) &&
          Math.abs(previousBottom - this.destinationPlatform.y) <= 2;
        const wasOnBridgeSurface = bridgeCalibrated &&
          wasGroundedAtStepStart &&
          overlapsPlayerAtX(
            previousX,
            this.radius,
            BRIDGE_START_X,
            BRIDGE_END_X
          ) &&
          Math.abs(previousBottom - bridgeSurfaceY(previousX)) <= 2;
        const canStepOntoDestination = wasOnBridgeSurface &&
          this.horizontalVelocity > 0 &&
          previousX < this.destinationPlatform.x &&
          currentBottom >= this.destinationPlatform.y &&
          currentBottom - this.destinationPlatform.y <= this.radius;
        if (overlapsPlayerSweep(
              previousX,
              this.x,
              this.radius,
              this.destinationPlatform.x,
              destinationRight
            ) &&
            (wasOnDestination || canStepOntoDestination || crossesSurface(
              previousBottom,
              currentBottom,
              this.verticalVelocity,
              this.destinationPlatform.y
            ))) {
          supportY = supportY === null
            ? this.destinationPlatform.y
            : Math.min(supportY, this.destinationPlatform.y);
        }

        if (supportY !== null) {
          if (!wasGroundedAtStepStart) {
            landingSpeed = Math.max(landingSpeed, this.verticalVelocity);
          }
          this.y = supportY - this.radius;
          this.verticalVelocity = 0;
          this.grounded = true;
        } else {
          this.grounded = false;
        }
      }

      this.fell = this.y >= WORLD_HEIGHT - 60;

      if (!wasGrounded && this.grounded) {
        this.landingAnimationTime = 0;
        const particleCount = Math.min(
          Math.max(0, 8 - this.landingParticles.length),
          Math.max(4, 3 + Math.floor(landingSpeed / 55))
        );
        for (let index = 0; index < particleCount; index += 1) {
          this.landingParticles.push({
            x: this.x + (Math.random() - 0.5) * this.radius * 1.5,
            y: this.y + this.radius * 0.82,
            velocityX: (Math.random() - 0.5) * 100,
            velocityY: -28 - Math.random() * 78,
            age: 0,
            lifetime: 0.24 + Math.random() * 0.18,
            radius: 1.1 + Math.random() * 1.6
          });
        }
      }

      this.idleTime += deltaSeconds;
      if (this.landingAnimationTime !== null) {
        this.landingAnimationTime += deltaSeconds;
        if (this.landingAnimationTime >= 0.46) this.landingAnimationTime = null;
      }
      for (let index = this.landingParticles.length - 1; index >= 0; index -= 1) {
        const particle = this.landingParticles[index];
        particle.age += deltaSeconds;
        particle.velocityY += 260 * deltaSeconds;
        particle.x += particle.velocityX * deltaSeconds;
        particle.y += particle.velocityY * deltaSeconds;
        if (particle.age >= particle.lifetime) {
          this.landingParticles.splice(index, 1);
        }
      }

      this.rollingAngle += (this.horizontalVelocity / this.radius) * deltaSeconds;
    }

    draw(ctx) {
      const landingTime = this.landingAnimationTime;
      const landingCompression = landingTime === null
        ? 0
        : Math.exp(-landingTime * 22);
      const bounceWave = landingTime === null
        ? 0
        : Math.sin(landingTime * 28) * Math.exp(-landingTime * 7);
      const isIdle = this.grounded &&
        Math.abs(this.horizontalVelocity) < 5 &&
        landingTime === null;
      const idleWave = isIdle ? Math.sin(this.idleTime * 2.6) : 0;
      const visualY = this.y -
        Math.abs(bounceWave) * this.radius * 0.16 +
        (isIdle ? idleWave * 0.45 : 0);
      const scaleX = 1 + landingCompression * 0.11 -
        Math.abs(bounceWave) * 0.035 + (isIdle ? idleWave * 0.004 : 0);
      const scaleY = 1 - landingCompression * 0.14 +
        Math.abs(bounceWave) * 0.04 - (isIdle ? idleWave * 0.004 : 0);
      const shadowY = visualY + this.radius + 2;
      const shadow = ctx.createRadialGradient(
        this.x,
        shadowY,
        1,
        this.x,
        shadowY,
        this.radius * 1.7
      );
      shadow.addColorStop(0, "rgba(14, 8, 6, 0.6)");
      shadow.addColorStop(1, "rgba(14, 8, 6, 0)");
      ctx.fillStyle = shadow;
      ellipsePath(
        ctx,
        this.x,
        shadowY,
        this.radius * (1.7 + landingCompression * 0.16),
        this.radius * (0.65 - landingCompression * 0.08),
        0,
        Math.PI * 2
      );
      ctx.fill();

      for (const particle of this.landingParticles) {
        const progress = particle.age / particle.lifetime;
        const alpha = Math.max(0, 1 - progress);
        ctx.globalAlpha = alpha * 0.72;
        ctx.fillStyle = progress < 0.45 ? "#ffd28a" : "#df9660";
        ctx.beginPath();
        ctx.arc(
          particle.x,
          particle.y,
          particle.radius * (1 - progress * 0.35),
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(this.x, visualY);
      ctx.rotate(this.rollingAngle);
      ctx.scale(scaleX, scaleY);

      const ambientGlow = ctx.createRadialGradient(
        0,
        0,
        this.radius * 0.65,
        0,
        0,
        this.radius * 1.35
      );
      ambientGlow.addColorStop(0, "rgba(255, 190, 92, 0.15)");
      ambientGlow.addColorStop(1, "rgba(255, 152, 62, 0)");
      ctx.fillStyle = ambientGlow;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.35, 0, Math.PI * 2);
      ctx.fill();

      const glaze = ctx.createRadialGradient(
        -this.radius * 0.4,
        -this.radius * 0.43,
        this.radius * 0.04,
        this.radius * 0.08,
        this.radius * 0.1,
        this.radius * 1.25
      );
      glaze.addColorStop(0, "#fff5c9");
      glaze.addColorStop(0.13, "#ffd878");
      glaze.addColorStop(0.4, "#f7a43d");
      glaze.addColorStop(0.72, "#dc6827");
      glaze.addColorStop(0.92, "#9d3e1f");
      glaze.addColorStop(1, "#54251a");
      ctx.fillStyle = glaze;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, this.radius - 0.5, 0, Math.PI * 2);
      ctx.clip();

      const reflection = ctx.createRadialGradient(
        -this.radius * 0.36,
        -this.radius * 0.42,
        0,
        -this.radius * 0.28,
        -this.radius * 0.35,
        this.radius * 0.62
      );
      reflection.addColorStop(0, "rgba(255, 255, 235, 0.92)");
      reflection.addColorStop(0.2, "rgba(255, 244, 205, 0.68)");
      reflection.addColorStop(1, "rgba(255, 232, 183, 0)");
      ctx.fillStyle = reflection;
      ctx.beginPath();
      ctx.arc(-this.radius * 0.28, -this.radius * 0.34, this.radius * 0.62, 0, Math.PI * 2);
      ctx.fill();

      const glintX = -this.radius * 0.32 +
        Math.sin(this.rollingAngle * 0.18 + this.idleTime * 0.7) * this.radius * 0.08;
      const glintY = -this.radius * 0.42;
      const specular = ctx.createRadialGradient(
        glintX,
        glintY,
        0,
        glintX,
        glintY,
        this.radius * 0.2
      );
      specular.addColorStop(0, "rgba(255, 255, 252, 0.96)");
      specular.addColorStop(0.24, "rgba(255, 250, 225, 0.78)");
      specular.addColorStop(1, "rgba(255, 245, 220, 0)");
      ctx.fillStyle = specular;
      ctx.beginPath();
      ctx.ellipse(
        glintX,
        glintY,
        this.radius * 0.2,
        this.radius * 0.11,
        -0.5,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 235, 186, 0.45)";
      ctx.lineWidth = Math.max(1, this.radius * 0.08);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-this.radius * 0.58, -this.radius * 0.12);
      ctx.bezierCurveTo(
        -this.radius * 0.36,
        -this.radius * 0.54,
        this.radius * 0.05,
        -this.radius * 0.56,
        this.radius * 0.36,
        -this.radius * 0.32
      );
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 218, 147, 0.24)";
      ctx.lineWidth = Math.max(1, this.radius * 0.055);
      ctx.beginPath();
      ctx.moveTo(-this.radius * 0.5, this.radius * 0.42);
      ctx.quadraticCurveTo(0, this.radius * 0.68, this.radius * 0.48, this.radius * 0.17);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 245, 0.95)";
      ctx.beginPath();
      ctx.arc(-this.radius * 0.42, -this.radius * 0.46, this.radius * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 238, 0.58)";
      ctx.lineWidth = Math.max(0.8, this.radius * 0.035);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius - 1, -2.72, -1.72);
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = "rgba(83, 35, 21, 0.72)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius - 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  const player = new Player(START_PLATFORM);
  const inputs = {
    left: new Set(),
    right: new Set()
  };
  const mobileTouchReleasers = [];
  const keyboardDirections = new Map([
    ["arrowleft", "left"],
    ["a", "left"],
    ["arrowright", "right"],
    ["d", "right"]
  ]);
  const calibrationKeys = new Map([
    ["q", -CALIBRATION_STEP],
    ["[", -CALIBRATION_STEP],
    ["-", -CALIBRATION_STEP],
    ["_", -CALIBRATION_STEP],
    ["e", CALIBRATION_STEP],
    ["]", CALIBRATION_STEP],
    ["=", CALIBRATION_STEP],
    ["+", CALIBRATION_STEP]
  ]);

  function refreshMovementInput() {
    player.setMovement(inputs.left.size > 0, inputs.right.size > 0);
  }

  function updateCalibrationDisplay() {
    calibrationValueDisplay.textContent = state.calibration.toFixed(1);
    calibrationTargetDisplay.textContent = CALIBRATION_TARGET.toFixed(1);
    const calibrated = isBridgeCalibrated();
    calibrationIndicator.classList.toggle("is-safe", calibrated);
    calibrationIndicator.classList.toggle(
      "is-warning",
      activeLevel.number === 2 && !calibrated
    );
    calibrationStatusDisplay.textContent = calibrated
      ? "BRIDGE CALIBRATED!"
      : "BRIDGE MISALIGNED";
    calibrationStatusDisplay.classList.toggle("is-safe", calibrated);
    calibrationIndicator.setAttribute(
      "aria-label",
      calibrated ? "Bridge safely aligned" : "Bridge misaligned"
    );
    updateLevelProgress();
  }

  function updateLevelProgress() {
    let progress;
    if (state.destinationReached) {
      progress = 100;
    } else if (isBridgeCalibrated()) {
      const crossingStart = START_PLATFORM.x + START_PLATFORM.width - player.radius;
      const crossingEnd = DESTINATION_PLATFORM.x + DESTINATION_PLATFORM.width * 0.58;
      const crossingProgress = Math.max(
        0,
        Math.min(1, (player.x - crossingStart) / (crossingEnd - crossingStart))
      );
      progress = 50 + crossingProgress * 50;
    } else {
      const startingDistance = Math.abs(INITIAL_CALIBRATION - CALIBRATION_TARGET);
      const calibrationProgress = 1 -
        Math.abs(state.calibration - CALIBRATION_TARGET) / startingDistance;
      progress = Math.max(0, Math.min(1, calibrationProgress)) * 50;
    }

    const displayedProgress = Math.round(progress);
    levelProgressDisplay.value = progress;
    levelProgressDisplay.textContent = `${displayedProgress}%`;
    levelProgressValueDisplay.textContent = `${displayedProgress}%`;
    levelProgressDisplay.setAttribute("aria-valuetext", `${displayedProgress}% complete`);
  }

  function adjustCalibration(amount, isDialDrag = false) {
    if (state.phase !== "running") return;

    const lastSafeX = START_PLATFORM.x + START_PLATFORM.width - player.radius;
    if (player.x > lastSafeX + 1) {
      messageDisplay.textContent = "Return to the starting shelf before adjusting the micrometer.";
      return;
    }

    const nextValue = Math.max(
      CALIBRATION_MIN,
      Math.min(CALIBRATION_MAX, state.calibration + amount)
    );
    if (nextValue === state.calibration) return;
    state.calibration = nextValue;
    emitCalibrationParticles(amount);
    soundEffects.playCalibration(amount, isDialDrag);
    updateCalibrationDisplay();
    messageDisplay.textContent = `Calibration ${state.calibration.toFixed(1)} mm. Target: ${CALIBRATION_TARGET.toFixed(1)} mm.`;
  }

  function updateBridge(deltaSeconds) {
    const wasCalibrated = isBridgeCalibrated();
    const targetOffset = (state.calibration - CALIBRATION_TARGET) * BRIDGE_OFFSET_PER_UNIT;
    const blend = 1 - Math.exp(-10 * deltaSeconds);
    state.bridgeOffset += (targetOffset - state.bridgeOffset) * blend;
    const dialTargetAngle = -Math.PI / 2 +
      ((state.calibration - CALIBRATION_MIN) /
        (CALIBRATION_MAX - CALIBRATION_MIN)) * Math.PI * 2;
    let dialAngleDelta = dialTargetAngle - state.dialAngle;
    if (dialAngleDelta > Math.PI) dialAngleDelta -= Math.PI * 2;
    if (dialAngleDelta < -Math.PI) dialAngleDelta += Math.PI * 2;
    state.dialAngle += dialAngleDelta * (1 - Math.exp(-16 * deltaSeconds));
    updateCalibrationParticles(deltaSeconds);
    updateCalibrationDisplay();

    const calibrated = isBridgeCalibrated();
    if (calibrated !== wasCalibrated) {
      if (calibrated) {
        soundEffects.playCalibrated();
        awardLevelPoints("calibration", 100);
      }
      messageDisplay.textContent = calibrated
        ? "BRIDGE CALIBRATED! Roll right to cross to the destination."
        : "Bridge alignment lost. Recalibrate before crossing.";
    }
  }

  function emitCalibrationParticles(amount) {
    const direction = Math.sign(amount);
    for (let index = 0; index < CALIBRATION_PARTICLES_PER_ADJUSTMENT; index += 1) {
      if (calibrationParticles.length >= MAX_CALIBRATION_PARTICLES) {
        calibrationParticles.shift();
      }

      const spread = Math.random() - 0.5;
      const lifetime = 0.28 + Math.random() * 0.22;
      calibrationParticles.push({
        x: DIAL_CENTER.x + spread * 26,
        y: bridgeSurfaceY(DIAL_CENTER.x) - 5,
        vx: direction * (18 + Math.random() * 22) + spread * 24,
        vy: -35 - Math.random() * 35,
        age: 0,
        lifetime,
        size: 1.2 + Math.random() * 1.5
      });
    }
  }

  function updateCalibrationParticles(deltaSeconds) {
    for (let index = calibrationParticles.length - 1; index >= 0; index -= 1) {
      const particle = calibrationParticles[index];
      particle.age += deltaSeconds;
      if (particle.age >= particle.lifetime) {
        calibrationParticles.splice(index, 1);
        continue;
      }

      particle.x += particle.vx * deltaSeconds;
      particle.y += particle.vy * deltaSeconds;
      particle.vy += 70 * deltaSeconds;
    }
  }

  function drawCalibrationParticles() {
    if (calibrationParticles.length === 0) return;

    context.save();
    context.globalCompositeOperation = "lighter";
    for (const particle of calibrationParticles) {
      const progress = particle.age / particle.lifetime;
      context.globalAlpha = 1 - progress;
      context.fillStyle = progress < 0.45 ? "#ffe7a4" : "#f8a65b";
      context.beginPath();
      context.arc(
        particle.x,
        particle.y,
        particle.size * (1 - progress * 0.35),
        0,
        Math.PI * 2
      );
      context.fill();
    }
    context.restore();
  }

  function resetThermalCracks() {
    state.thermalCracks.length = 0;
    for (const path of activeLevel.crackPaths) {
      state.thermalCracks.push({
        path,
        x: path.fromX,
        previousX: path.fromX,
        velocityX: 0,
        warningX: path.fromX,
        directionSecondsRemaining: 0,
        activationSecondsRemaining: 0,
        activationState: "warning"
      });
    }
    updateThermalCracks(true);
  }

  function updateThermalCracks(resetPrevious = false) {
    for (const crack of state.thermalCracks) {
      const path = crack.path;
      const cycleDuration = path.travelSeconds * 2;
      const cycleTime = (state.elapsedSeconds + path.phaseSeconds) % cycleDuration;
      const movingForward = cycleTime < path.travelSeconds;
      const progress = movingForward
        ? cycleTime / path.travelSeconds
        : 1 - (cycleTime - path.travelSeconds) / path.travelSeconds;
      const direction = movingForward ? 1 : -1;
      crack.previousX = resetPrevious
        ? path.fromX + (path.toX - path.fromX) * progress
        : crack.x;
      crack.x = path.fromX + (path.toX - path.fromX) * progress;
      crack.velocityX = direction * (path.toX - path.fromX) / path.travelSeconds;
      crack.directionSecondsRemaining = movingForward
        ? path.travelSeconds - cycleTime
        : cycleDuration - cycleTime;
      crack.warningX = Math.max(
        path.fromX,
        Math.min(path.toX, crack.x + direction * path.warningDistance)
      );

      const activationPhase =
        (state.elapsedSeconds + path.activationOffsetSeconds) %
        path.activationPeriodSeconds;
      const activePhaseEnd = path.warningSeconds + path.activeSeconds;
      if (activationPhase < path.warningSeconds) {
        crack.activationState = "warning";
        crack.activationSecondsRemaining = path.warningSeconds - activationPhase;
      } else if (activationPhase < activePhaseEnd) {
        crack.activationState = "active";
        crack.activationSecondsRemaining = activePhaseEnd - activationPhase;
      } else {
        crack.activationState = "cooling";
        crack.activationSecondsRemaining =
          path.activationPeriodSeconds - activationPhase;
      }
    }
  }

  function touchesThermalCrack(previousPlayerX) {
    const safelyOnDestination =
      player.x - player.radius >= DESTINATION_PLATFORM.x;
    if (!player.grounded || safelyOnDestination) return false;

    const playerTop = player.y - player.radius;
    const playerBottom = player.y + player.radius;
    for (const crack of state.thermalCracks) {
      if (crack.activationState !== "active") continue;

      const startDistance = previousPlayerX - crack.previousX;
      const endDistance = player.x - crack.x;
      const crossedPath = startDistance * endDistance <= 0;
      const remainedNearPath = Math.min(
        Math.abs(startDistance),
        Math.abs(endDistance)
      ) <= player.radius + 5;
      if (!crossedPath && !remainedNearPath) continue;

      const crackTop = bridgeSurfaceY(crack.x) - 9;
      const crackBottom = WORLD_HEIGHT - 78;
      if (playerBottom >= crackTop && playerTop <= crackBottom) return true;
    }
    return false;
  }

  function clearThermalWarning() {
    hazardWarningDisplay.hidden = true;
    hazardWarningDisplay.classList.remove("is-imminent");
    hazardWarningDisplay.textContent = "";
  }

  function updateThermalWarning() {
    if (state.phase !== "running" || activeLevel.number !== 2) {
      clearThermalWarning();
      return;
    }

    let nearestTime = Number.POSITIVE_INFINITY;
    let chargingCrackNearby = false;
    for (const crack of state.thermalCracks) {
      if (crack.activationState === "warning" &&
          Math.abs(crack.x - player.x) <= 380) {
        chargingCrackNearby = true;
      }

      if (crack.activationState !== "active") continue;
      const closingSpeed = player.horizontalVelocity - crack.velocityX;
      const timeToMeet = (crack.x - player.x) / closingSpeed;
      const safePredictionHorizon = Math.min(
        crack.activationSecondsRemaining,
        crack.directionSecondsRemaining
      );
      if (closingSpeed !== 0 && timeToMeet >= 0 &&
          timeToMeet <= safePredictionHorizon && timeToMeet < nearestTime) {
        nearestTime = timeToMeet;
      }
    }

    const isImminent = nearestTime <= 0.9;
    let warning = "";
    if (nearestTime <= 2.4) {
      warning = isImminent
        ? player.grounded
          ? "THERMAL CRACK CLOSE — JUMP NOW"
          : "CRACK AHEAD — STAY AIRBORNE"
        : "THERMAL CRACK APPROACHING — GET READY TO JUMP";
    } else if (chargingCrackNearby) {
      warning = "THERMAL CRACK CHARGING — KEEP CLEAR";
    }
    if (!warning) {
      clearThermalWarning();
      return;
    }

    if (hazardWarningDisplay.textContent !== warning) {
      hazardWarningDisplay.textContent = warning;
    }
    hazardWarningDisplay.classList.toggle("is-imminent", isImminent);
    hazardWarningDisplay.hidden = false;
  }

  function updateTutorialVisibility() {
    levelTutorial.hidden = !state.tutorialVisible;
    tutorialReplayButton.hidden = state.tutorialVisible;
    tutorialDismissButton.setAttribute(
      "aria-expanded",
      String(state.tutorialVisible)
    );
    tutorialReplayButton.setAttribute(
      "aria-expanded",
      String(state.tutorialVisible)
    );
  }

  function updateLevelTutorial(force = false) {
    const isBeginnerLevel = activeLevel.number === 1;
    let step = 0;
    if (isBeginnerLevel && isBridgeCalibrated()) {
      step = player.x < BRIDGE_START_X ? 1 : 2;
    }
    if (!force && step === state.tutorialStep) return;

    state.tutorialStep = step;
    tutorialLevelOne.hidden = !isBeginnerLevel;
    tutorialLevelTwo.hidden = isBeginnerLevel;
    if (isBeginnerLevel) {
      const messages = [
        `Adjust to ${CALIBRATION_TARGET.toFixed(1)} mm with PLUS / MINUS, Q / E, or the dial. Stay on the starting shelf while you calibrate.`,
        "Green means aligned and safe. Hold RIGHT / D, or touch RIGHT, to cross.",
        "Keep rolling across the bridge and onto the destination shelf to finish."
      ];
      tutorialLevelOne.textContent = messages[step];
    } else {
      tutorialLevelTwo.textContent =
        `Calibrate to ${CALIBRATION_TARGET.toFixed(1)} mm. Amber crack warnings give you time to move clear or jump with Space / JUMP. Fog dims the target, but the HUD reading stays clear.`;
    }
  }

  function dismissLevelTutorial() {
    state.tutorialVisible = false;
    updateTutorialVisibility();
  }

  function replayLevelTutorial() {
    state.tutorialVisible = true;
    state.tutorialStep = -1;
    updateLevelTutorial(true);
    updateTutorialVisibility();
  }

  function setGameplayControlsEnabled(enabled) {
    leftControl.disabled = !enabled;
    rightControl.disabled = !enabled;
    mobileJumpButton.disabled = !enabled;
    calibrationMinusButton.disabled = !enabled;
    calibrationPlusButton.disabled = !enabled;
    mobileCalibrationMinusButton.disabled = !enabled;
    mobileCalibrationPlusButton.disabled = !enabled;
  }

  function setRestartButtonState(enabled) {
    [restartGameButton, mobileRestartGameButton].forEach((button) => {
      button.disabled = !enabled;
      button.hidden = !enabled;
    });
  }

  function setPauseButtonState(enabled) {
    const paused = state.phase === "paused";
    [pauseGameButton, mobilePauseGameButton].forEach((button) => {
      button.disabled = !enabled;
      button.textContent = paused ? "Resume" : "Pause";
      button.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
      button.setAttribute("aria-pressed", String(paused));
    });
    pauseMainMenuButton.hidden = !paused;
  }

  function togglePause() {
    if (state.phase !== "running" && state.phase !== "paused") return;
    const now = performance.now();
    if (now - state.lastPauseToggleAt < 250) return;
    state.lastPauseToggleAt = now;

    if (state.phase === "running") {
      state.phase = "paused";
      clearThermalWarning();
      releaseAllInputs();
      state.dialPointerId = null;
      state.dialLastAngle = null;
      soundEffects.stopRolling(true);
      backgroundMusic.pause();
      setGameplayControlsEnabled(false);
      setPauseButtonState(true);
      setRestartButtonState(true);
      document.body.classList.add("is-paused");
      messageDisplay.textContent = "Game paused. Press P or Escape, or choose Resume to continue.";
    } else if (state.phase === "paused") {
      state.phase = "running";
      setGameplayControlsEnabled(true);
      setPauseButtonState(true);
      setRestartButtonState(true);
      document.body.classList.remove("is-paused");
      backgroundMusic.resume();
      messageDisplay.textContent = "Game resumed.";
    }
  }

  function showLevelEndScreen(title, description, options) {
    completionEyebrow.textContent = activeLevel.theme;
    completionTitle.textContent = title;
    completionDescription.textContent = description;
    completionTimeDisplay.textContent = formatTime(state.elapsedSeconds);
    completionScoreLabel.textContent = state.phase === "failed" ? "Final score:" : "Score:";
    completionScoreDisplay.textContent = String(state.score);
    completionHighScoreDisplay.textContent = String(state.highScore);
    const levelPointsEarned = ["calibration", "crossing", "completion", "time"]
      .reduce((total, category) => total + (state.levelAwards[category] || 0), 0);
    completionPointsEarnedDisplay.textContent =
      `+${levelPointsEarned} points earned this level`;
    completionPointsEarnedDisplay.hidden = state.phase !== "completed";
    completionCalibrationBonusDisplay.textContent =
      String(state.levelAwards.calibration || 0);
    completionCrossingBonusDisplay.textContent =
      String(state.levelAwards.crossing || 0);
    completionLevelBonusDisplay.textContent =
      String(state.levelAwards.completion || 0);
    completionTimeBonusDisplay.textContent = String(state.levelAwards.time || 0);
    completionPenaltyDisplay.textContent = String(state.levelAwards.penalty);
    continueLevelButton.hidden = !options.showContinue;
    playAgainButton.hidden = !options.showPlayAgain;
    restartLevelButton.hidden = !options.showRetry;
    mainMenuButton.hidden = !options.showMainMenu;
    completionScreen.classList.toggle("is-failed", state.phase === "failed");
    completionScreen.classList.toggle("is-success", state.phase === "completed");
    completionScreen.classList.toggle(
      "is-final-victory",
      state.phase === "completed" && activeLevel.number === 2
    );
    completionScreen.hidden = false;
    messageDisplay.textContent = title;
    updateLevelProgress();

    const firstAction = options.showContinue
      ? continueLevelButton
      : options.showPlayAgain
        ? playAgainButton
        : options.showRetry
          ? restartLevelButton
          : mainMenuButton;
    firstAction.focus();
  }

  function completeLevel() {
    if (state.phase !== "running" || state.destinationReached) return;

    state.destinationReached = true;
    state.phase = "completed";
    clearThermalWarning();
    if (activeLevel.number === 1) unlockLevel(2);
    awardLevelPoints("crossing", 200);
    awardLevelPoints("completion", activeLevel.number === 1 ? 50 : 150);
    awardLevelPoints(
      "time",
      Math.floor(Math.max(0, state.timeRemaining)) *
        TIME_BONUS_POINTS_PER_SECOND
    );
    document.body.classList.remove("is-paused");
    releaseAllInputs();
    player.horizontalVelocity = 0;
    player.verticalVelocity = 0;
    player.jumpEnabled = false;
    state.dialPointerId = null;
    state.dialLastAngle = null;
    soundEffects.stopRolling(true);
    backgroundMusic.stop(true);
    setGameplayControlsEnabled(false);
    setPauseButtonState(false);
    setRestartButtonState(false);
    updateTimerDisplay();

    const isBeginnerLevel = activeLevel.number === 1;
    soundEffects.playLevelComplete();
    showLevelEndScreen(
      isBeginnerLevel ? "LEVEL 1 COMPLETED" : "FINAL VICTORY",
      isBeginnerLevel
        ? "The bridge held. You made it safely to the destination."
        : "You mastered both kiln chambers and completed the challenge.",
      {
        showContinue: isBeginnerLevel,
        showPlayAgain: true,
        showRetry: false,
        showMainMenu: true
      }
    );
  }

  function failLevel(description) {
    if (state.phase !== "running") return;

    state.phase = "failed";
    clearThermalWarning();
    document.body.classList.remove("is-paused");
    releaseAllInputs();
    player.horizontalVelocity = 0;
    player.verticalVelocity = 0;
    player.jumpEnabled = false;
    state.dialPointerId = null;
    state.dialLastAngle = null;
    soundEffects.stopRolling(true);
    backgroundMusic.stop(true);
    setGameplayControlsEnabled(false);
    setPauseButtonState(false);
    setRestartButtonState(false);
    soundEffects.playGameOver();
    showLevelEndScreen(
      "GAME OVER",
      description,
      {
        showContinue: false,
        showPlayAgain: false,
        showRetry: true,
        showMainMenu: true
      }
    );
  }

  function resetLevel(levelNumber = state.levelNumber, options = {}) {
    const {
      focusStartButton = true,
      resetScore = false,
      preserveAwards = false
    } = options;
    const nextLevel = LEVEL_CONFIGS[levelNumber];
    if (!nextLevel) {
      throw new RangeError(`Unknown ceramic micrometer level: ${levelNumber}`);
    }

    const previousLevelNumber = state.levelNumber;
    activeLevel = nextLevel;
    START_PLATFORM = activeLevel.startPlatform;
    DESTINATION_PLATFORM = activeLevel.destinationPlatform;
    BRIDGE_START_X = START_PLATFORM.x + START_PLATFORM.width;
    BRIDGE_END_X = DESTINATION_PLATFORM.x;
    INITIAL_CALIBRATION = activeLevel.initialCalibration;
    CALIBRATION_TARGET = activeLevel.calibrationTarget;
    CALIBRATION_TOLERANCE = activeLevel.calibrationTolerance;
    BRIDGE_OFFSET_PER_UNIT = activeLevel.bridgeOffsetPerUnit;
    state.phase = "ready";
    state.levelNumber = activeLevel.number;
    document.body.classList.toggle("is-level-two", activeLevel.number === 2);
    state.elapsedSeconds = 0;
    resetThermalCracks();
    state.timeRemaining = activeLevel.timeLimit;
    state.timerWarning = null;
    if (resetScore) {
      state.score = 0;
      state.levelAwards = createLevelAwards();
    } else if (!preserveAwards || previousLevelNumber !== activeLevel.number) {
      state.levelAwards = createLevelAwards();
    }
    state.lastFrameTime = null;
    state.lastPauseToggleAt = Number.NEGATIVE_INFINITY;
    state.calibration = INITIAL_CALIBRATION;
    state.bridgeOffset = (INITIAL_CALIBRATION - CALIBRATION_TARGET) *
      BRIDGE_OFFSET_PER_UNIT;
    state.dialAngle = -Math.PI / 2 +
      ((INITIAL_CALIBRATION - CALIBRATION_MIN) /
        (CALIBRATION_MAX - CALIBRATION_MIN)) * Math.PI * 2;
    calibrationParticles.length = 0;
    state.dialPointerId = null;
    state.dialLastAngle = null;
    state.destinationReached = false;
    state.bridgeCrossingSoundPlayed = false;
    clearThermalWarning();
    soundEffects.stopAll();
    backgroundMusic.stop(true);
    player.reset(START_PLATFORM, DESTINATION_PLATFORM);
    releaseAllInputs();
    levelDisplay.textContent = `LEVEL ${activeLevel.number}`;
    scoreDisplay.textContent = String(state.score);
    scoreNotificationDisplay.hidden = true;
    scoreNotificationDisplay.classList.remove("is-visible", "is-penalty");
    updateTimerDisplay();
    startButton.disabled = false;
    startButton.textContent = "Start Game";
    setGameplayControlsEnabled(false);
    setPauseButtonState(false);
    setRestartButtonState(false);
    completionScreen.hidden = true;
    completionScreen.classList.remove("is-failed", "is-success", "is-final-victory");
    completionPointsEarnedDisplay.hidden = true;
    continueLevelButton.hidden = true;
    playAgainButton.hidden = true;
    restartLevelButton.hidden = true;
    mainMenuButton.hidden = true;
    completionTimeDisplay.textContent = "00:00";
    completionScoreDisplay.textContent = "0";
    levelProgressDisplay.setAttribute(
      "aria-label",
      `Level ${activeLevel.number} progress`
    );
    tutorialTitle.textContent = activeLevel.number === 1
      ? "Level 1 · Quick guide"
      : "Level 2 · Advanced challenge";
    state.tutorialStep = -1;
    state.tutorialVisible = true;
    updateLevelTutorial(true);
    updateTutorialVisibility();
    document.body.classList.remove("is-playing", "is-paused");
    gameBoard.classList.remove("is-level-entering");
    messageDisplay.textContent = activeLevel.number === 1
      ? "Welcome! Press Start Game to begin Level 1."
      : "Level 2 ready. Press Start Game when you are ready.";
    updateCalibrationDisplay();
    if (focusStartButton) startButton.focus();
  }

  function startLevel(levelNumber, options = {}) {
    const { newGame = false, preserveAwards = false } = options;
    showGameContent();
    resetLevel(levelNumber, {
      focusStartButton: false,
      resetScore: newGame,
      preserveAwards
    });
    state.phase = "running";
    player.jumpEnabled = true;
    startButton.disabled = true;
    startButton.textContent = "In Progress";
    setGameplayControlsEnabled(true);
    setPauseButtonState(true);
    setRestartButtonState(true);
    document.body.classList.add("is-playing");
    gameBoard.classList.remove("is-level-entering");
    void gameBoard.offsetWidth;
    gameBoard.classList.add("is-level-entering");
    window.scrollTo(0, 0);
    updateCalibrationDisplay();
    messageDisplay.textContent = activeLevel.number === 1
      ? `Adjust in 0.5 mm steps to ${CALIBRATION_TARGET.toFixed(1)} mm. When the bridge turns green, roll right to the goal.`
      : `Calibrate to ${CALIBRATION_TARGET.toFixed(1)} mm, then watch for crack warnings and jump with Space or JUMP.`;
    soundEffects.unlock();
    backgroundMusic.start(activeLevel.number, true);
    scheduleAnimationFrame();
  }

  function restartCurrentLevel() {
    if (state.phase !== "running" && state.phase !== "paused") return;
    const now = performance.now();
    if (now - state.lastRestartAt < 350) return;
    state.lastRestartAt = now;
    startLevel(state.levelNumber, { preserveAwards: true });
  }

  function returnToMainMenu() {
    if (state.phase !== "completed" && state.phase !== "failed" &&
        state.phase !== "paused") return;
    resetLevel(1, { resetScore: true });
    showMenuScreen("main");
  }

  function canvasPoint(event) {
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(bounds.width / WORLD_WIDTH, bounds.height / WORLD_HEIGHT);
    const offsetX = (bounds.width - WORLD_WIDTH * scale) / 2;
    const offsetY = (bounds.height - WORLD_HEIGHT * scale) / 2;

    return {
      x: (event.clientX - bounds.left - offsetX) / scale,
      y: (event.clientY - bounds.top - offsetY) / scale
    };
  }

  function dialAngleAt(event) {
    const point = canvasPoint(event);
    return Math.atan2(point.y - DIAL_CENTER.y, point.x - DIAL_CENTER.x);
  }

  function setInput(direction, source, pressed) {
    if (pressed) {
      inputs[direction].add(source);
    } else {
      inputs[direction].delete(source);
    }
    const control = direction === "left" ? leftControl : rightControl;
    control.classList.toggle("is-pressed", inputs[direction].size > 0);
    refreshMovementInput();
  }

  function releaseAllInputs() {
    inputs.left.clear();
    inputs.right.clear();
    leftControl.classList.remove("is-pressed");
    rightControl.classList.remove("is-pressed");
    mobileTouchReleasers.forEach((release) => release());
    refreshMovementInput();
  }

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if (key === "escape" && state.phase === "ready" &&
        activeMenuScreen && activeMenuScreen !== "main") {
      event.preventDefault();
      showMenuScreen("main");
      return;
    }

    if (key === "p" || key === "escape") {
      if (state.phase === "running" || state.phase === "paused") {
        event.preventDefault();
        if (!event.repeat) togglePause();
      }
      return;
    }

    if (state.phase !== "running") return;

    if (key === " " || key === "spacebar") {
      event.preventDefault();
      if (!event.repeat) player.jump();
      return;
    }

    const calibrationAmount = calibrationKeys.get(key);
    if (calibrationAmount !== undefined) {
      event.preventDefault();
      if (!event.repeat) adjustCalibration(calibrationAmount);
      return;
    }

    const direction = keyboardDirections.get(key);
    if (!direction) return;

    event.preventDefault();
    if (!event.repeat) setInput(direction, `key:${key}`, true);
  }

  function handleKeyUp(event) {
    const key = event.key.toLowerCase();
    const direction = keyboardDirections.get(key);
    if (!direction) return;

    if (state.phase === "running") event.preventDefault();
    setInput(direction, `key:${key}`, false);
  }

  function bindTouchControl(button, direction) {
    button.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" || state.phase !== "running") return;

      event.preventDefault();
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
      setInput(direction, `pointer:${event.pointerId}`, true);
    });

    const releasePointer = (event) => {
      if (event.pointerType === "touch") return;
      event.preventDefault();
      setInput(direction, `pointer:${event.pointerId}`, false);
    };

    button.addEventListener("pointerup", releasePointer);
    button.addEventListener("pointercancel", releasePointer);
    button.addEventListener("lostpointercapture", releasePointer);

    button.addEventListener("touchstart", (event) => {
      event.preventDefault();
      if (state.phase !== "running") return;

      for (const touch of event.changedTouches) {
        setInput(direction, `touch:${touch.identifier}`, true);
      }
    }, { passive: false });

    const releaseTouches = (event) => {
      event.preventDefault();
      for (const touch of event.changedTouches) {
        setInput(direction, `touch:${touch.identifier}`, false);
      }
    };

    button.addEventListener("touchend", releaseTouches, { passive: false });
    button.addEventListener("touchcancel", releaseTouches, { passive: false });
    button.addEventListener("touchmove", (event) => event.preventDefault(), { passive: false });
  }

  bindTouchControl(leftControl, "left");
  bindTouchControl(rightControl, "right");
  bindMobileTapControl(
    mobileJumpButton,
    () => player.jump(),
    () => state.phase === "running"
  );

  function bindMobileTapControl(button, action, isAvailable) {
    const activeTouchIds = new Set();
    let lastTouchStart = Number.NEGATIVE_INFINITY;

    button.addEventListener("touchstart", (event) => {
      event.preventDefault();
      lastTouchStart = performance.now();
      for (const touch of event.changedTouches) {
        if (!isAvailable()) break;
        if (activeTouchIds.has(touch.identifier)) continue;
        activeTouchIds.add(touch.identifier);
        action();
        button.classList.add("is-pressed");
      }
    }, { passive: false });

    const finishTouches = (event) => {
      event.preventDefault();
      for (const touch of event.changedTouches) {
        activeTouchIds.delete(touch.identifier);
      }
      button.classList.toggle("is-pressed", activeTouchIds.size > 0);
    };

    button.addEventListener("touchend", finishTouches, { passive: false });
    button.addEventListener("touchcancel", finishTouches, { passive: false });
    button.addEventListener("touchmove", (event) => event.preventDefault(), {
      passive: false
    });
    button.addEventListener("click", (event) => {
      if (event.detail !== 0 && performance.now() - lastTouchStart < 800) return;
      if (!isAvailable()) return;
      action();
    });

    mobileTouchReleasers.push(() => {
      activeTouchIds.clear();
      button.classList.remove("is-pressed");
    });
  }

  bindMobileTapControl(
    mobileCalibrationMinusButton,
    () => adjustCalibration(-CALIBRATION_STEP),
    () => state.phase === "running"
  );
  bindMobileTapControl(
    mobileCalibrationPlusButton,
    () => adjustCalibration(CALIBRATION_STEP),
    () => state.phase === "running"
  );
  bindMobileTapControl(
    mobilePauseGameButton,
    togglePause,
    () => state.phase === "running" || state.phase === "paused"
  );
  bindMobileTapControl(
    mobileRestartGameButton,
    restartCurrentLevel,
    () => state.phase === "running" || state.phase === "paused"
  );

  calibrationMinusButton.addEventListener("click", () => {
    adjustCalibration(-CALIBRATION_STEP);
  });
  calibrationPlusButton.addEventListener("click", () => {
    adjustCalibration(CALIBRATION_STEP);
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (state.phase !== "running") return;

    const point = canvasPoint(event);
    const distanceX = point.x - DIAL_CENTER.x;
    const distanceY = point.y - DIAL_CENTER.y;
    if (distanceX * distanceX + distanceY * distanceY > DIAL_RADIUS * DIAL_RADIUS) return;

    event.preventDefault();
    state.dialPointerId = event.pointerId;
    state.dialLastAngle = dialAngleAt(event);
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== state.dialPointerId) return;

    event.preventDefault();
    const angle = dialAngleAt(event);
    let angleDelta = angle - state.dialLastAngle;
    if (angleDelta > Math.PI) angleDelta -= Math.PI * 2;
    if (angleDelta < -Math.PI) angleDelta += Math.PI * 2;
    state.dialLastAngle = angle;
    adjustCalibration(
      angleDelta * (CALIBRATION_MAX - CALIBRATION_MIN) / (Math.PI * 2),
      true
    );
  });

  const stopDialDrag = (event) => {
    if (event.pointerId !== state.dialPointerId) return;
    state.dialPointerId = null;
    state.dialLastAngle = null;
  };
  canvas.addEventListener("pointerup", stopDialDrag);
  canvas.addEventListener("pointercancel", stopDialDrag);
  canvas.addEventListener("lostpointercapture", stopDialDrag);

  window.addEventListener("keydown", handleKeyDown, { passive: false });
  window.addEventListener("keyup", handleKeyUp, { passive: false });
  window.addEventListener("blur", () => {
    releaseAllInputs();
    state.dialPointerId = null;
    state.dialLastAngle = null;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) releaseAllInputs();
  });

  function roundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function ellipsePath(ctx, x, y, radiusX, radiusY, startAngle, endAngle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radiusX, radiusY);
    ctx.beginPath();
    ctx.arc(0, 0, 1, startAngle, endAngle);
    ctx.restore();
  }

  function drawChamber(time) {
    const advanced = activeLevel.number === 2;
    const heatGlow = 0.15 +
      (Math.sin(state.elapsedSeconds * 0.68) + 1) * 0.012;
    const wall = context.createLinearGradient(0, 25, 0, 510);
    wall.addColorStop(0, advanced ? "#352634" : "#43291f");
    wall.addColorStop(0.55, advanced ? "#302128" : "#38221b");
    wall.addColorStop(1, advanced ? "#21191f" : "#261a16");

    roundedRect(context, 22, 20, 856, 555, 34);
    context.fillStyle = "#170f0d";
    context.fill();
    roundedRect(context, 30, 27, 840, 540, 28);
    context.fillStyle = wall;
    context.fill();

    context.save();
    roundedRect(context, 30, 27, 840, 540, 28);
    context.clip();

    const archShade = context.createRadialGradient(450, 138, 30, 450, 240, 520);
    archShade.addColorStop(
      0,
      advanced
        ? `rgba(227, 95, 78, ${heatGlow})`
        : "rgba(228, 143, 82, 0.13)"
    );
    archShade.addColorStop(1, "rgba(14, 9, 8, 0.3)");
    context.fillStyle = archShade;
    context.fillRect(30, 27, 840, 475);

    drawBrickwork();
    drawArchBands();
    drawPotteryDecorations();
    drawKilnLights(time);
    drawTiledFloor();
    if (advanced) {
      if (!reducedEnvironmentalEffects) drawThermalHaze();
      drawDriftingFog();
    }
    drawFloatingSparks(time);
    drawPlatforms();
    drawMicrometerBridge(time);
    if (advanced) drawThermalCracks();
    drawMicrometerAssembly();
    drawTargetIndicator(isBridgeCalibrated(), time);
    drawCalibrationParticles();

    const vignette = context.createRadialGradient(450, 300, 180, 450, 300, 525);
    vignette.addColorStop(0, "rgba(12, 8, 7, 0)");
    vignette.addColorStop(1, "rgba(12, 8, 7, 0.46)");
    context.fillStyle = vignette;
    context.fillRect(30, 27, 840, 540);
    context.restore();

    roundedRect(context, 30, 27, 840, 540, 28);
    context.strokeStyle = "rgba(235, 163, 99, 0.42)";
    context.lineWidth = 3;
    context.stroke();
    roundedRect(context, 37, 34, 826, 526, 23);
    context.strokeStyle = "rgba(255, 215, 159, 0.08)";
    context.lineWidth = 1;
    context.stroke();

    drawSceneLabel();
  }

  function drawBrickwork() {
    context.save();
    context.strokeStyle = "rgba(218, 137, 83, 0.14)";
    context.lineWidth = 2;

    for (let row = 0; row < 8; row += 1) {
      const y = 74 + row * 48;
      context.beginPath();
      context.moveTo(36, y);
      context.lineTo(112, y);
      context.moveTo(788, y);
      context.lineTo(864, y);
      context.stroke();

      const offset = row % 2 === 0 ? 0 : 25;
      for (let x = 42 + offset; x < 112; x += 50) {
        context.beginPath();
        context.moveTo(x, y - 46);
        context.lineTo(x, y);
        context.stroke();
      }
      for (let x = 792 + offset; x < 864; x += 50) {
        context.beginPath();
        context.moveTo(x, y - 46);
        context.lineTo(x, y);
        context.stroke();
      }
    }

    const pilaster = context.createLinearGradient(100, 0, 126, 0);
    pilaster.addColorStop(0, "rgba(15, 10, 9, 0.4)");
    pilaster.addColorStop(0.5, "rgba(230, 151, 92, 0.12)");
    pilaster.addColorStop(1, "rgba(15, 10, 9, 0.2)");
    context.fillStyle = pilaster;
    context.fillRect(104, 49, 18, 431);
    context.fillRect(778, 49, 18, 431);
    context.restore();
  }

  function drawArchBands() {
    context.save();
    context.lineWidth = 9;
    context.strokeStyle = "rgba(19, 12, 10, 0.3)";
    context.beginPath();
    ellipsePath(context, 450, 277, 335, 275, Math.PI, Math.PI * 2);
    context.stroke();
    context.lineWidth = 2;
    context.strokeStyle = "rgba(234, 151, 91, 0.2)";
    context.beginPath();
    ellipsePath(context, 450, 280, 318, 256, Math.PI, Math.PI * 2);
    context.stroke();
    context.strokeStyle = "rgba(234, 151, 91, 0.1)";
    context.beginPath();
    ellipsePath(context, 450, 282, 286, 224, Math.PI, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  function drawPot(ctx, x, y, scale, color, highlight) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const glaze = ctx.createLinearGradient(-24, 0, 24, 0);
    glaze.addColorStop(0, "#542b20");
    glaze.addColorStop(0.23, color);
    glaze.addColorStop(0.58, highlight);
    glaze.addColorStop(1, "#48251c");
    ctx.fillStyle = glaze;
    ctx.beginPath();
    ctx.moveTo(-12, -42);
    ctx.lineTo(-11, -30);
    ctx.bezierCurveTo(-15, -20, -27, -10, -27, 7);
    ctx.bezierCurveTo(-27, 31, -15, 39, 0, 39);
    ctx.bezierCurveTo(16, 39, 28, 29, 27, 7);
    ctx.bezierCurveTo(27, -10, 15, -21, 11, -30);
    ctx.lineTo(12, -42);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 215, 157, 0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ellipsePath(ctx, 0, -41, 13, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 219, 170, 0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-17, 7);
    ctx.quadraticCurveTo(0, 15, 18, 6);
    ctx.stroke();
    ctx.restore();
  }

  function drawPotteryDecorations() {
    context.save();
    context.fillStyle = "#69402d";
    context.fillRect(48, 302, 82, 9);
    context.fillStyle = "#d08b52";
    context.fillRect(48, 301, 82, 3);
    drawPot(context, 74, 300, 0.76, "#a55234", "#d27a49");
    drawPot(context, 111, 301, 0.57, "#bd7144", "#e4a568");

    context.fillStyle = "#69402d";
    context.fillRect(770, 287, 82, 9);
    context.fillStyle = "#d08b52";
    context.fillRect(770, 286, 82, 3);
    drawPot(context, 801, 285, 0.68, "#a74b32", "#d6844d");
    drawPot(context, 837, 286, 0.48, "#bb6840", "#e2a261");

    context.fillStyle = "rgba(255, 207, 135, 0.24)";
    context.fillRect(54, 310, 68, 2);
    context.fillRect(776, 295, 68, 2);
    context.restore();
  }

  function drawKilnLight(x, y, time, phase, intensity) {
    const pulse = 0.78 + (Math.sin(time / 650 + phase) + 1) * 0.11;
    const halo = context.createRadialGradient(x, y + 22, 2, x, y + 22, 82);
    halo.addColorStop(0, `rgba(255, 172, 81, ${0.25 * pulse * intensity})`);
    halo.addColorStop(1, "rgba(255, 122, 48, 0)");
    context.fillStyle = halo;
    context.fillRect(x - 86, y - 54, 172, 175);

    context.save();
    context.fillStyle = "#17100e";
    context.fillRect(x - 26, y - 17, 52, 10);
    context.fillStyle = "#96603a";
    context.fillRect(x - 20, y - 14, 40, 4);
    context.shadowColor = "#ff9b43";
    context.shadowBlur = 22 * pulse * intensity;
    context.fillStyle =
      `rgba(255, ${177 + Math.round(28 * pulse)}, 91, ${Math.min(1, pulse * intensity)})`;
    context.beginPath();
    context.arc(x, y + 7, 8, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "rgba(255, 244, 194, 0.9)";
    context.beginPath();
    context.arc(x - 2, y + 5, 2.5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawKilnLights(time) {
    const intensity = activeLevel.number === 2 ? 1.32 : 1;
    drawKilnLight(177, 115, time, 0, intensity);
    drawKilnLight(723, 115, time, 1.8, intensity);
  }

  function drawTiledFloor() {
    const advanced = activeLevel.number === 2;
    const floor = context.createLinearGradient(0, 485, 0, 570);
    floor.addColorStop(0, advanced ? "#57302f" : "#6a3926");
    floor.addColorStop(0.16, advanced ? "#40262b" : "#4e2c20");
    floor.addColorStop(1, advanced ? "#251b20" : "#2a1b16");
    context.fillStyle = floor;
    context.fillRect(31, 485, 838, 83);

    context.strokeStyle = advanced
      ? "rgba(242, 132, 105, 0.28)"
      : "rgba(239, 177, 117, 0.25)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(31, 488);
    context.lineTo(869, 488);
    context.stroke();

    for (let row = 0; row < 3; row += 1) {
      const y = 510 + row * 25;
      context.strokeStyle = advanced
        ? `rgba(217, 134, 122, ${0.19 - row * 0.03})`
        : `rgba(228, 161, 104, ${0.2 - row * 0.035})`;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(31, y);
      context.lineTo(869, y);
      context.stroke();

      const tileWidth = 84 + row * 25;
      const offset = row % 2 === 0 ? 0 : tileWidth / 2;
      for (let x = 31 + offset; x < 869; x += tileWidth) {
        context.beginPath();
        context.moveTo(x, y - 22);
        context.lineTo(x, y + 25);
        context.stroke();
      }
    }
  }

  function drawPlatform(x, y, width, label, height = 24) {
    context.save();
    context.shadowColor = "rgba(12, 7, 5, 0.7)";
    context.shadowBlur = 12;
    context.shadowOffsetY = 7;
    roundedRect(context, x, y, width, height, 5);
    const clay = context.createLinearGradient(x, y, x, y + height);
    clay.addColorStop(0, "#df9a61");
    clay.addColorStop(0.24, "#a85c3a");
    clay.addColorStop(1, "#683622");
    context.fillStyle = clay;
    context.fill();
    context.restore();

    context.fillStyle = "#f4c18a";
    roundedRect(context, x + 2, y + 1, width - 4, 4, 2);
    context.fill();
    context.fillStyle = "rgba(44, 21, 15, 0.68)";
    context.font = "700 10px 'Segoe UI', sans-serif";
    context.textAlign = "left";
    context.fillText(label, x + 11, y + 18);

    context.strokeStyle = "rgba(244, 181, 115, 0.35)";
    context.lineWidth = 2;
    for (let mark = x + 16; mark < x + width - 8; mark += 27) {
      context.beginPath();
      context.moveTo(mark, y + 25);
      context.lineTo(mark - 5, y + height + 10);
      context.stroke();
    }
  }

  function drawPlatforms() {
    drawPlatform(
      START_PLATFORM.x,
      START_PLATFORM.y,
      START_PLATFORM.width,
      "STARTING SHELF",
      START_PLATFORM.height
    );
    drawPlatform(
      DESTINATION_PLATFORM.x,
      DESTINATION_PLATFORM.y,
      DESTINATION_PLATFORM.width,
      "DESTINATION",
      DESTINATION_PLATFORM.height
    );

    context.fillStyle = "rgba(255, 190, 118, 0.16)";
    context.beginPath();
    ellipsePath(
      context,
      START_PLATFORM.x + START_PLATFORM.width / 2,
      START_PLATFORM.y + START_PLATFORM.height + 10,
      START_PLATFORM.width * 0.62,
      10,
      0,
      Math.PI * 2
    );
    ellipsePath(
      context,
      DESTINATION_PLATFORM.x + DESTINATION_PLATFORM.width / 2,
      DESTINATION_PLATFORM.y + DESTINATION_PLATFORM.height + 10,
      DESTINATION_PLATFORM.width * 0.62,
      10,
      0,
      Math.PI * 2
    );
    context.fill();
  }

  function drawMicrometerNode(x, y, number, time) {
    const pulse = 0.5 + (Math.sin(time / 520 + number) + 1) * 0.18;
    context.save();
    context.shadowColor = "rgba(255, 177, 92, 0.55)";
    context.shadowBlur = 12 + pulse * 8;
    const metal = context.createRadialGradient(x - 5, y - 7, 2, x, y, 27);
    metal.addColorStop(0, "#fff0c1");
    metal.addColorStop(0.25, "#d99558");
    metal.addColorStop(0.72, "#81442d");
    metal.addColorStop(1, "#352018");
    context.fillStyle = metal;
    context.beginPath();
    context.arc(x, y, 23, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.strokeStyle = "rgba(255, 217, 158, 0.85)";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, y, 17, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = "rgba(255, 226, 173, 0.75)";
    context.lineWidth = 2;
    for (let tick = 0; tick < 12; tick += 1) {
      const angle = (tick / 12) * Math.PI * 2;
      const innerRadius = tick % 3 === 0 ? 10 : 13;
      context.beginPath();
      context.moveTo(x + Math.cos(angle) * innerRadius, y + Math.sin(angle) * innerRadius);
      context.lineTo(x + Math.cos(angle) * 16, y + Math.sin(angle) * 16);
      context.stroke();
    }

    context.fillStyle = "#ffe4a8";
    context.beginPath();
    context.arc(x, y, 4, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f8dab0";
    context.font = "700 11px 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.fillText(String(number), x, y - 31);
  }

  function drawMicrometerBridge(time) {
    const start = { x: BRIDGE_START_X, y: bridgeSurfaceY(BRIDGE_START_X) };
    const end = { x: BRIDGE_END_X, y: bridgeSurfaceY(BRIDGE_END_X) };
    const calibrated = isBridgeCalibrated();

    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";
    context.shadowColor = "rgba(12, 6, 4, 0.7)";
    context.shadowBlur = 12;
    context.shadowOffsetY = 7;
    context.strokeStyle = "#422219";
    context.lineWidth = 19;
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
    const bridgePulse = (Math.sin(time / (calibrated ? 260 : 190)) + 1) / 2;
    const bridgeGlow = calibrated ? "#70f19a" : "#f45c50";
    context.save();
    context.globalAlpha = calibrated ? 0.62 + bridgePulse * 0.18 : 0.24 + bridgePulse * 0.1;
    context.shadowColor = bridgeGlow;
    context.shadowBlur = calibrated ? (activeLevel.number === 2 ? 28 : 20) : 14;
    context.strokeStyle = bridgeGlow;
    context.lineWidth = calibrated ? 27 : 23;
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
    context.shadowBlur = 0;
    context.globalAlpha = calibrated ? 0.72 : 0.4 + bridgePulse * 0.12;
    context.lineWidth = calibrated ? 17 : 14;
    context.stroke();
    context.restore();
    context.shadowBlur = 0;
    context.shadowOffsetY = 0;

    const glaze = context.createLinearGradient(start.x, start.y, end.x, end.y);
    glaze.addColorStop(0, "#a85d3b");
    glaze.addColorStop(0.48, "#e4a365");
    glaze.addColorStop(1, "#a65334");
    context.strokeStyle = glaze;
    context.lineWidth = 13;
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();

    context.strokeStyle = "rgba(255, 229, 187, 0.9)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(start.x + 8, start.y - 3);
    context.lineTo(end.x - 8, end.y - 3);
    context.stroke();
    if (calibrated) {
      context.strokeStyle = "rgba(224, 255, 225, 0.9)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(start.x + 10, start.y - 2);
      context.lineTo(end.x - 10, end.y - 2);
      context.stroke();
    } else {
      context.strokeStyle = `rgba(255, 111, 91, ${0.48 + bridgePulse * 0.24})`;
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(start.x + 10, start.y - 2);
      context.lineTo(end.x - 10, end.y - 2);
      context.stroke();
    }

    for (let index = 1; index <= 5; index += 1) {
      const progress = index / 6;
      const x = start.x + (end.x - start.x) * progress;
      const y = bridgeSurfaceY(x);
      context.strokeStyle = "rgba(93, 43, 26, 0.58)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x, y - 5);
      context.lineTo(x - 3, y + 6);
      context.stroke();
    }

    const shimmerProgress = (time / 1800) % 1;
    const shimmerX = start.x + (end.x - start.x) * shimmerProgress;
    const shimmerY = bridgeSurfaceY(shimmerX);
    context.fillStyle = "#fff0bc";
    context.shadowColor = "#ffb94e";
    context.shadowBlur = 12;
    context.beginPath();
    context.arc(shimmerX, shimmerY - 2, 3, 0, Math.PI * 2);
    context.fill();
    context.restore();

    const firstNodeX = start.x + (end.x - start.x) * 0.24;
    const secondNodeX = start.x + (end.x - start.x) * 0.76;
    drawMicrometerNode(firstNodeX, bridgeSurfaceY(firstNodeX), 1, time);
    drawMicrometerNode(secondNodeX, bridgeSurfaceY(secondNodeX), 2, time);
  }

  function drawMicrometerAssembly() {
    const x = DIAL_CENTER.x;
    const y = DIAL_CENTER.y;

    const stemY = bridgeSurfaceY(x) - 13;
    const stem = context.createLinearGradient(x - 12, 0, x + 12, 0);
    stem.addColorStop(0, "#593326");
    stem.addColorStop(0.48, "#e5aa68");
    stem.addColorStop(1, "#613727");
    context.fillStyle = stem;
    context.fillRect(x - 8, y + 45, 16, Math.max(0, stemY - (y + 45)));
    context.fillStyle = "rgba(255, 224, 173, 0.72)";
    context.fillRect(x - 2, y + 47, 3, Math.max(0, stemY - (y + 47)));

    roundedRect(context, x - 70, y - 72, 140, 142, 17);
    const housing = context.createLinearGradient(x - 70, y - 72, x + 70, y + 70);
    housing.addColorStop(0, "#75503a");
    housing.addColorStop(0.25, "#38261f");
    housing.addColorStop(0.75, "#241914");
    housing.addColorStop(1, "#936140");
    context.fillStyle = housing;
    context.fill();
    context.strokeStyle = "rgba(255, 207, 142, 0.72)";
    context.lineWidth = 2;
    context.stroke();

    context.font = "700 9px 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.fillStyle = "#f4ca8e";
    context.fillText("MICROMETER", x, y - 59);

    context.save();
    context.shadowColor = "rgba(0, 0, 0, 0.65)";
    context.shadowBlur = 9;
    const face = context.createRadialGradient(x - 14, y - 17, 3, x, y, DIAL_RADIUS);
    face.addColorStop(0, "#583d2d");
    face.addColorStop(0.72, "#30231d");
    face.addColorStop(1, "#17110f");
    context.fillStyle = face;
    context.beginPath();
    context.arc(x, y, DIAL_RADIUS, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.strokeStyle = "#e9b86f";
    context.lineWidth = 3;
    context.beginPath();
    context.arc(x, y, DIAL_RADIUS - 1, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = "rgba(255, 226, 175, 0.72)";
    context.lineWidth = 1;
    context.beginPath();
    context.arc(x, y, DIAL_RADIUS - 6, 0, Math.PI * 2);
    context.stroke();

    context.save();
    context.translate(x, y);
    context.rotate(state.dialAngle * 0.16);
    context.strokeStyle = "rgba(255, 215, 148, 0.75)";
    context.lineWidth = 1.5;
    for (let tooth = 0; tooth < 32; tooth += 1) {
      const angle = (tooth / 32) * Math.PI * 2;
      context.beginPath();
      context.moveTo(Math.cos(angle) * 54, Math.sin(angle) * 54);
      context.lineTo(Math.cos(angle) * 59, Math.sin(angle) * 59);
      context.stroke();
    }
    context.restore();

    for (let tick = 0; tick < 40; tick += 1) {
      const angle = -Math.PI / 2 + (tick / 40) * Math.PI * 2;
      const majorTick = tick % 5 === 0;
      const innerRadius = majorTick ? 42 : 47;
      context.strokeStyle = majorTick ? "#f5cc84" : "rgba(255, 230, 188, 0.68)";
      context.lineWidth = majorTick ? 2 : 1;
      context.beginPath();
      context.moveTo(
        x + Math.cos(angle) * innerRadius,
        y + Math.sin(angle) * innerRadius
      );
      context.lineTo(
        x + Math.cos(angle) * 51,
        y + Math.sin(angle) * 51
      );
      context.stroke();
    }

    context.save();
    context.translate(x, y);
    context.rotate(state.dialAngle);
    context.strokeStyle = "#ffcf71";
    context.shadowColor = "#ffb34e";
    context.shadowBlur = 8;
    context.lineWidth = 3;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(0, 4);
    context.lineTo(0, -35);
    context.stroke();
    context.restore();

    context.fillStyle = "#f8d68e";
    context.beginPath();
    context.arc(x, y, 6, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#35241c";
    context.beginPath();
    context.arc(x, y, 2, 0, Math.PI * 2);
    context.fill();

    roundedRect(context, x - 29, y + 13, 58, 24, 5);
    context.fillStyle = "#1a1310";
    context.fill();
    context.strokeStyle = "rgba(237, 191, 121, 0.7)";
    context.lineWidth = 1;
    context.stroke();
    context.font = "700 13px 'Segoe UI', sans-serif";
    context.fillStyle = "#fff0c1";
    context.textAlign = "center";
    context.fillText(`${state.calibration.toFixed(1)} mm`, x, y + 29);

    context.font = "700 8px 'Segoe UI', sans-serif";
    context.fillStyle = "#e9bd7a";
    context.fillText(`TARGET ${CALIBRATION_TARGET.toFixed(1)}`, x, y + 56);
  }

  function drawTargetIndicator(calibrated, time) {
    const x = DESTINATION_PLATFORM.x + DESTINATION_PLATFORM.width * 0.83;
    const y = DESTINATION_PLATFORM.y;
    const signalColor = calibrated ? "#78e39a" : "#f16a5d";
    const signalLabel = calibrated ? "BRIDGE ALIGNED" : "ALIGN BRIDGE";
    const pulse = 0.82 + (Math.sin(time / 240) + 1) * 0.09;
    const indicatorRadius = calibrated ? 23 + (Math.sin(time / 240) + 1) * 1.5 : 23;
    const targetVisibility = 1 - getFogOpacity() * 0.2;

    context.save();
    context.globalAlpha = targetVisibility;
    context.fillStyle = "rgba(31, 18, 15, 0.78)";
    context.strokeStyle = "rgba(255, 213, 135, 0.88)";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, y, 34, 0, Math.PI * 2);
    context.fill();
    context.stroke();

    context.save();
    context.globalAlpha = calibrated ? pulse : 0.85 + (pulse - 0.82) * 0.7;
    context.shadowColor = signalColor;
    context.shadowBlur = calibrated ? (activeLevel.number === 2 ? 31 : 24) : 20;
    context.strokeStyle = signalColor;
    context.lineWidth = 4;
    context.beginPath();
    context.arc(x, y, indicatorRadius, 0, Math.PI * 2);
    context.stroke();
    context.lineWidth = 2;
    context.strokeStyle = "#ffd679";
    context.beginPath();
    context.arc(x, y, 8, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = calibrated ? signalColor : "#fff0bd";
    context.beginPath();
    context.arc(x, y, calibrated ? 5 : 4, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.strokeStyle = "rgba(255, 224, 162, 0.95)";
    context.lineWidth = 2;
    for (let tick = 0; tick < 4; tick += 1) {
      const angle = tick * Math.PI / 2;
      context.beginPath();
      context.moveTo(
        x + Math.cos(angle) * (indicatorRadius + 5),
        y + Math.sin(angle) * (indicatorRadius + 5)
      );
      context.lineTo(
        x + Math.cos(angle) * (indicatorRadius + 10),
        y + Math.sin(angle) * (indicatorRadius + 10)
      );
      context.stroke();
    }

    context.strokeStyle = "rgba(255, 219, 126, 0.9)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x, y - indicatorRadius - 2);
    context.lineTo(x, y - 61);
    context.stroke();
    context.fillStyle = "#ffd16c";
    context.beginPath();
    context.moveTo(x + 2, y - 59);
    context.lineTo(x + 27, y - 51);
    context.lineTo(x + 2, y - 43);
    context.closePath();
    context.fill();

    const labelWidth = 128;
    const labelY = y - 92;
    roundedRect(context, x - labelWidth / 2, labelY, labelWidth, 24, 7);
    context.fillStyle = "rgba(31, 18, 15, 0.92)";
    context.fill();
    context.strokeStyle = signalColor;
    context.lineWidth = 1.5;
    context.stroke();
    context.font = "800 11px 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.fillStyle = "#fff3d3";
    context.fillText(signalLabel, x, labelY + 16);
    context.restore();
  }

  function drawThermalCracks() {
    for (let index = 0; index < state.thermalCracks.length; index += 1) {
      const crack = state.thermalCracks[index];
      const surfaceY = bridgeSurfaceY(crack.x);
      const floorY = 500;
      const crackPhase = state.elapsedSeconds * 3.2 + index * 2.4;
      const isActive = crack.activationState === "active";
      const isWarning = crack.activationState === "warning";
      const crackColor = isActive ? "#ff5b38" : isWarning ? "#ffc56d" : "#b96e4b";

      context.save();
      context.lineCap = "round";
      context.lineJoin = "round";
      context.beginPath();
      for (let step = 0; step <= 7; step += 1) {
        const progress = step / 7;
        const y = surfaceY - 5 + (floorY - surfaceY + 5) * progress;
        const jitter = Math.sin(step * 2.9 + crackPhase) * (step === 0 ? 1 : 5);
        const pointX = crack.x + jitter;
        if (step === 0) context.moveTo(pointX, y);
        else context.lineTo(pointX, y);
      }
      context.globalAlpha = isActive ? 1 : isWarning ? 0.88 : 0.52;
      context.shadowColor = crackColor;
      context.shadowBlur = (isActive ? 20 : isWarning ? 13 : 4) *
        (reducedEnvironmentalEffects ? 0.55 : 1);
      context.strokeStyle = crackColor;
      context.lineWidth = isActive ? 8 : isWarning ? 7 : 5;
      context.stroke();
      context.shadowBlur = 0;
      context.strokeStyle = isActive ? "#ffd083" : isWarning ? "#fff0be" : "#d59a70";
      context.lineWidth = isActive ? 2 : 1.5;
      context.stroke();

      const branchY = surfaceY - 3;
      context.beginPath();
      context.moveTo(crack.x, branchY);
      context.lineTo(crack.x - 13, branchY - 7);
      context.lineTo(crack.x - 21, branchY - 6);
      context.moveTo(crack.x, branchY + 2);
      context.lineTo(crack.x + 12, branchY + 8);
      context.lineTo(crack.x + 20, branchY + 5);
      context.strokeStyle = crackColor;
      context.lineWidth = isActive ? 3 : 2;
      context.stroke();
      context.restore();

      if (crack.activationState !== "cooling") {
        const warningX = crack.warningX;
        const warningY = bridgeSurfaceY(warningX) - 33;
        const warningPulse = 0.72 +
          (Math.sin(state.elapsedSeconds * 6 + index) + 1) * 0.14;
        context.save();
        context.globalAlpha = warningPulse;
        context.fillStyle = isActive ? "#ff7952" : "#ffc46e";
        context.shadowColor = isActive ? "#ff492b" : "#ffad4b";
        context.shadowBlur = (isActive ? 16 : 12) *
          (reducedEnvironmentalEffects ? 0.6 : 1);
        context.beginPath();
        context.moveTo(warningX, warningY + 13);
        context.lineTo(warningX - 10, warningY - 6);
        context.lineTo(warningX + 10, warningY - 6);
        context.closePath();
        context.fill();
        context.shadowBlur = 0;
        context.fillStyle = "#572a1d";
        context.font = "800 12px 'Segoe UI', sans-serif";
        context.textAlign = "center";
        context.fillText("!", warningX, warningY + 7);
        context.restore();
      }
    }
  }

  function getFogOpacity() {
    if (activeLevel.number !== 2) return 0;
    const densityRamp = 1 - Math.exp(-state.elapsedSeconds / 22);
    const densityBreath = (Math.sin(state.elapsedSeconds * 0.24 + 0.5) + 1) / 2;
    return 0.065 + densityRamp * 0.105 + densityBreath * 0.025;
  }

  function drawThermalHaze() {
    context.save();
    context.globalCompositeOperation = "screen";
    for (let band = 0; band < 3; band += 1) {
      const baseY = 326 + band * 58 +
        Math.sin(state.elapsedSeconds * 0.7 + band * 1.8) * 3;
      context.globalAlpha = 0.045 + (Math.sin(state.elapsedSeconds * 1.1 + band) + 1) * 0.012;
      context.strokeStyle = "#ffb67e";
      context.lineWidth = 5;
      context.beginPath();
      for (let point = 0; point <= 15; point += 1) {
        const x = 35 + point * 55;
        const y = baseY + Math.sin(x * 0.035 + state.elapsedSeconds * 1.4 + band) * 2.5;
        if (point === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }
    context.restore();
  }

  function drawDriftingFog() {
    const opacity = getFogOpacity();
    if (opacity <= 0) return;

    context.save();
    const layerCount = reducedEnvironmentalEffects ? 3 : 4;
    for (let layer = 0; layer < layerCount; layer += 1) {
      const baseRadius = (reducedEnvironmentalEffects ? 158 : 172) + layer * 9;
      const radius = baseRadius *
        (1 + Math.sin(state.elapsedSeconds * 0.14 + layer * 1.7) * 0.035);
      const span = WORLD_WIDTH + baseRadius * 2;
      const drift = (
        state.elapsedSeconds * (8 + layer * 1.6) + layer * span / layerCount
      ) % span;
      const x = 30 - baseRadius + drift;
      const y = 250 + layer * 55 +
        Math.sin(state.elapsedSeconds * 0.17 + layer * 1.5) * 25;

      context.globalAlpha = opacity * (0.82 + layer * 0.06);
      if (fogSpriteContext) {
        context.drawImage(
          fogSpriteCanvas,
          x - radius,
          y - radius,
          radius * 2,
          radius * 2
        );
      } else {
        const fog = context.createRadialGradient(x, y, 5, x, y, radius);
        fog.addColorStop(0, `rgba(207, 214, 218, ${opacity * 0.62})`);
        fog.addColorStop(0.38, `rgba(194, 203, 208, ${opacity * 0.34})`);
        fog.addColorStop(1, "rgba(183, 194, 201, 0)");
        context.fillStyle = fog;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
    }
    context.restore();
  }

  function drawFloatingSparks(time) {
    const advanced = activeLevel.number === 2;
    const motionTime = advanced ? state.elapsedSeconds * 1000 : time;
    context.save();
    for (let index = 0; index < environmentSparkCount; index += 1) {
      const seed = index * 73.7;
      const ember = advanced && index % (reducedEnvironmentalEffects ? 8 : 6) === 0;
      const x = 145 + ((seed * 1.73) % 610) +
        (advanced ? Math.sin(state.elapsedSeconds * 0.42 + index) * 11 : 0);
      const travel = (motionTime * (0.012 + (index % 4) * 0.004) + seed * 2.1) % 430;
      const y = 477 - travel;
      const flicker = (0.2 + (Math.sin(motionTime / 290 + seed) + 1) * 0.3) *
        (advanced ? 1 : 0.68);
      const radius = (1 + (index % 3) * 0.45) * (advanced ? 1.1 : 0.9);
      context.globalAlpha = flicker;
      context.shadowColor = ember ? "#ff7338" : "transparent";
      context.shadowBlur = ember ? (reducedEnvironmentalEffects ? 5 : 9) : 0;
      context.fillStyle = SPARK_COLORS[index % SPARK_COLORS.length];
      context.beginPath();
      context.ellipse(
        x,
        y,
        radius * (ember ? 1.15 : 1),
        radius * (ember ? 1.8 : 1),
        0,
        0,
        Math.PI * 2
      );
      context.fill();
      context.shadowBlur = 0;
      if (ember) {
        context.globalAlpha = flicker * 0.7;
        context.strokeStyle = "#ffa457";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(x, y + radius * 2);
        context.lineTo(x - Math.sin(motionTime / 180 + seed) * 2, y + radius * 4);
        context.stroke();
      }
    }
    context.restore();
  }

  function drawSceneLabel() {
    context.save();
    context.textAlign = "left";
    context.fillStyle = "rgba(255, 223, 176, 0.62)";
    context.font = "700 11px 'Segoe UI', sans-serif";
    context.letterSpacing = "2px";
    context.fillText(
      activeLevel.number === 2
        ? "G0759  /  THE CRACKED KILN"
        : "G0759  /  THE FIRING CHAMBER",
      57,
      57
    );
    context.textAlign = "right";
    context.fillStyle = "rgba(255, 201, 135, 0.62)";
    context.fillText(state.phase === "running" ? "KILN ACTIVE" : "KILN READY", 843, 57);
    context.restore();
  }

  function render(time) {
    context.setTransform(state.scale, 0, 0, state.scale, state.offsetX, state.offsetY);
    context.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    const exterior = context.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
    exterior.addColorStop(0, "#211714");
    exterior.addColorStop(1, "#4b281b");
    context.fillStyle = exterior;
    context.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    drawChamber(time);
    player.draw(context);
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const mobileDisplay = window.matchMedia(
      "(max-width: 760px), (pointer: coarse) and (hover: none)"
    ).matches;
    reducedEnvironmentalEffects = mobileDisplay;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, mobileDisplay ? 1.5 : 2);
    const requestedPixelWidth = Math.max(1, Math.round(bounds.width * pixelRatio));
    const pixelWidth = Math.max(3, Math.round(requestedPixelWidth / 3) * 3);
    const pixelHeight = pixelWidth * WORLD_HEIGHT / WORLD_WIDTH;
    environmentSparkCount = reducedEnvironmentalEffects
      ? Math.min(16, Math.max(10, Math.floor(pixelWidth / 70)))
      : Math.min(24, Math.max(12, Math.floor(pixelWidth / 40)));

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    const scaleX = pixelWidth / WORLD_WIDTH;
    const scaleY = pixelHeight / WORLD_HEIGHT;
    state.scale = Math.min(scaleX, scaleY);
    state.offsetX = (pixelWidth - WORLD_WIDTH * state.scale) / 2;
    state.offsetY = (pixelHeight - WORLD_HEIGHT * state.scale) / 2;
    // Fit a fixed 3:2 world into the CSS canvas without distorting any scene objects.
  }

  function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = Math.floor(totalSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function updateTimerWarning() {
    if (activeLevel.timeLimit === null) return;

    if (state.timeRemaining <= 0 && state.timerWarning !== 0) {
      state.timerWarning = 0;
      timerWarningDisplay.textContent = "Time expired";
    } else if (state.timeRemaining <= 10 && state.timerWarning !== 10) {
      state.timerWarning = 10;
      timerWarningDisplay.textContent = "10 seconds left!";
    } else if (state.timeRemaining <= 20 && state.timerWarning === null) {
      state.timerWarning = 20;
      timerWarningDisplay.textContent = "20 seconds left";
    }

    timerWarningDisplay.hidden = state.timerWarning === null;
  }

  function updateTimerDisplay() {
    const isCountdown = activeLevel.timeLimit !== null;
    const seconds = isCountdown ? state.timeRemaining : state.elapsedSeconds;
    const totalSeconds = Math.max(0, seconds || 0);
    const formattedTime = formatTime(
      isCountdown ? Math.ceil(totalSeconds) : totalSeconds
    );
    if (timerDisplay.textContent !== formattedTime) {
      timerDisplay.textContent = formattedTime;
    }

    const isWarning = isCountdown && state.timeRemaining <= 20 &&
      state.timeRemaining > 10;
    const isCritical = isCountdown && state.timeRemaining <= 10;
    timerHudItem.classList.toggle("is-warning", isWarning);
    timerHudItem.classList.toggle("is-critical", isCritical);
    timerDisplay.classList.toggle("is-warning", isWarning);
    timerDisplay.classList.toggle("is-critical", isCritical);
    timerWarningDisplay.hidden = !isCountdown || state.timerWarning === null;
  }

  function animate(timestamp) {
    animationFrameId = null;
    if (gameContent.hidden) {
      state.lastFrameTime = null;
      return;
    }

    const deltaSeconds = state.lastFrameTime === null
      ? 0
      : Math.min(Math.max((timestamp - state.lastFrameTime) / 1000, 0), 0.1);

    if (state.phase === "running") {
      state.elapsedSeconds += Math.max(0, deltaSeconds);
      updateThermalCracks();
      if (activeLevel.timeLimit !== null) {
        state.timeRemaining = Math.max(0, activeLevel.timeLimit - state.elapsedSeconds);
        updateTimerWarning();
      }
      updateTimerDisplay();
      if (activeLevel.timeLimit !== null && state.timeRemaining <= 0) {
        failLevel("The kiln timer ran out. Recalibrate quickly and keep moving.");
      }

      if (state.phase === "running") {
        updateBridge(deltaSeconds);
        const previousPlayerX = player.x;
        const bridgeCalibrated = isBridgeCalibrated();
        player.update(deltaSeconds, isBridgeCalibrated());
        if (player.fell) {
          failLevel("The marble fell into the kiln gap. Restart and cross only when the bridge is safely aligned.");
        }
        if (state.phase === "running" && !state.bridgeCrossingSoundPlayed && bridgeCalibrated &&
            previousPlayerX < BRIDGE_START_X && player.x >= BRIDGE_START_X) {
          state.bridgeCrossingSoundPlayed = true;
          soundEffects.playCrossing();
          if (activeLevel.number === 1) {
            messageDisplay.textContent = "The bridge is holding. Keep rolling right to the destination.";
          }
        }
        updateLevelProgress();
        if (state.phase === "running") updateLevelTutorial();
        updateThermalWarning();
        if (state.phase === "running" && activeLevel.crackPaths.length > 0 &&
            touchesThermalCrack(previousPlayerX)) {
          soundEffects.playCrack();
          penalizeScore(THERMAL_CRACK_PENALTY);
          failLevel("A moving thermal crack struck the marble. Restart and jump over the glowing fissures.");
        }
        if (state.phase === "running" && player.grounded &&
            player.x >= DESTINATION_PLATFORM.x + DESTINATION_PLATFORM.width * 0.58) {
          completeLevel();
        }
      }
    }

    soundEffects.updateRolling(
      state.phase === "running" ? player.horizontalVelocity : 0,
      state.phase === "running" && player.grounded
    );
    state.lastFrameTime = timestamp;
    render(timestamp);
    scheduleAnimationFrame();
  }

  startButton.addEventListener("click", () => {
    if (state.phase === "ready") {
      startLevel(state.levelNumber, { newGame: true });
    }
  });

  menuPlayButton.addEventListener("click", () => {
    startLevel(1, { newGame: true });
  });
  menuLevelSelectionButton.addEventListener("click", () => {
    showMenuScreen("levels");
  });
  menuInstructionsButton.addEventListener("click", () => {
    showMenuScreen("instructions");
  });
  menuSoundSettingsButton.addEventListener("click", () => {
    showMenuScreen("settings");
  });
  tutorialDismissButton.addEventListener("click", dismissLevelTutorial);
  tutorialReplayButton.addEventListener("click", replayLevelTutorial);
  selectLevelOneButton.addEventListener("click", () => {
    startLevel(1, { newGame: true });
  });
  selectLevelTwoButton.addEventListener("click", () => {
    if (unlockedLevel >= 2) startLevel(2, { newGame: true });
  });
  document.querySelectorAll(".menu-back-button").forEach((button) => {
    button.addEventListener("click", () => showMenuScreen("main"));
  });
  document.querySelectorAll(".menu-home-button").forEach((button) => {
    button.addEventListener("click", () => showMenuScreen("main"));
  });

  gameBoard.addEventListener("animationend", (event) => {
    if (event.target === gameBoard && event.animationName === "kiln-level-enter") {
      gameBoard.classList.remove("is-level-entering");
    }
  });
  scoreNotificationDisplay.addEventListener("animationend", (event) => {
    if (event.animationName !== "score-notification") return;
    scoreNotificationDisplay.hidden = true;
    scoreNotificationDisplay.classList.remove("is-visible", "is-penalty");
  });

  pauseGameButton.addEventListener("click", togglePause);
  pauseMainMenuButton.addEventListener("click", returnToMainMenu);
  restartGameButton.addEventListener("click", restartCurrentLevel);
  continueLevelButton.addEventListener("click", () => {
    if (state.phase === "completed" && state.levelNumber === 1) startLevel(2);
  });
  playAgainButton.addEventListener("click", () => {
    if (state.phase === "completed") {
      startLevel(state.levelNumber, { preserveAwards: true });
    }
  });
  restartLevelButton.addEventListener("click", () => {
    if (state.phase === "failed") {
      startLevel(state.levelNumber, { preserveAwards: true });
    }
  });
  mainMenuButton.addEventListener("click", returnToMainMenu);

  levelDisplay.textContent = `LEVEL ${activeLevel.number}`;
  updateMenuStats();
  showMenuScreen("main", false);
  updateTimerDisplay();
  setPauseButtonState(false);
  scoreDisplay.textContent = String(state.score);
  highScoreDisplay.textContent = String(state.highScore);
  updateCalibrationDisplay();
  if ("ResizeObserver" in window) {
    const canvasResizeObserver = new ResizeObserver(resizeCanvas);
    canvasResizeObserver.observe(canvas);
  } else {
    window.addEventListener("resize", resizeCanvas);
  }
  resizeCanvas();
})();
