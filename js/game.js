class Game {
  constructor(options = {}) {
    const canvas = options.canvas ||
      (typeof document !== "undefined" ? document.getElementById("gameCanvas") : null);
    if (!canvas) {
      throw new Error('Cannot start Ceramic Micrometer: canvas "#gameCanvas" was not found.');
    }

    const dependencies = ["Player", "Micrometer", "Bridges", "Obstacles", "Levels", "GameUI"];
    const missingDependency = dependencies.find((name) => typeof window[name] !== "function");
    if (missingDependency) {
      throw new Error(`Cannot start Ceramic Micrometer: ${missingDependency} is not available.`);
    }

    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    if (!this.context) {
      throw new Error("Cannot start Ceramic Micrometer: a 2D canvas context is unavailable.");
    }

    this.levels = new window.Levels();
    this.levelInfo = this.levels.getCurrentLevel();
    this.platforms = [];
    this.score = 0;
    this.remainingSeconds = 0;
    this.state = "ready";
    this.isPlaying = false;
    this.destroyed = false;
    this.lastFrameTime = null;
    this.animationFrameId = null;
    this.awardedCalibrationNodes = new Set();
    this.exitX = 0;

    this.ui = new window.GameUI({
      onStart: () => this.startGame(),
      onRestart: () => this.restartGame(),
      onNextLevel: () => this.nextLevel()
    });

    const start = this.levelInfo.startingPosition;
    this.player = new window.Player(start.x, start.y, {
      canvasWidth: this.canvas.width,
      canvasHeight: this.canvas.height
    });
    this.micrometer = new window.Micrometer({
      canvas: this.canvas,
      nodes: this.levelInfo.micrometerNodes
    });
    this.bridges = new window.Bridges(this.levelInfo.bridgeSettings);
    this.obstacles = new window.Obstacles({
      width: this.canvas.width,
      height: this.canvas.height
    });

    this.configureLevel(this.levelInfo);
    this.ui.updateInstructions();
    this.boundGameLoop = (timestamp) => this.gameLoop(timestamp);
    this.startLoop();
  }

  configureLevel(levelInfo) {
    this.levelInfo = levelInfo;
    this.platforms = levelInfo.platforms.map((platform) => ({ ...platform }));
    this.exitX = Math.max(...this.platforms.map((platform) => platform.x + platform.width)) - 40;
    this.remainingSeconds = levelInfo.timeLimitSeconds;
    this.awardedCalibrationNodes = new Set();

    const start = levelInfo.startingPosition;
    this.player.x = start.x;
    this.player.y = start.y;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.grounded = false;
    this.player.hasFallen = false;
    this.player.pressedKeys.clear();

    levelInfo.micrometerNodes.forEach((settings, index) => {
      const node = this.micrometer.nodes[index];
      node.x = settings.x;
      node.y = settings.y;
      node.value = settings.value;
      node.min = settings.min;
      node.max = settings.max;
      node.target = settings.target;
      node.calibrated = node.value === node.target;
    });

    this.bridges = new window.Bridges(levelInfo.bridgeSettings);
    this.obstacles.reset();
    this.obstacles.update(0, levelInfo.number, levelInfo.obstacleSettings);

    this.state = "ready";
    this.isPlaying = false;
    this.ui.updateLevel(levelInfo);
    this.ui.updateScore(this.score);
    this.ui.updateTimer(this.remainingSeconds);
    this.ui.updateCalibration(this.micrometer);
    if (this.ui.elements.nextLevelButton) {
      this.ui.elements.nextLevelButton.disabled = true;
    }
  }

  startGame() {
    if (this.state === "game-over") {
      this.restartGame();
      return true;
    }
    if (this.state !== "ready") return false;

    this.state = "playing";
    this.isPlaying = true;
    this.ui.updateInstructions();
    return true;
  }

  restartGame() {
    this.score = 0;
    const firstLevel = this.levels.loadLevel(1);
    this.configureLevel(firstLevel);
    this.state = "playing";
    this.isPlaying = true;
    this.ui.updateInstructions();
    return true;
  }

  nextLevel() {
    if (this.levelInfo.number >= 2) return false;

    const next = this.levels.nextLevel();
    if (!next) return false;

    this.configureLevel(next);
    this.state = "playing";
    this.isPlaying = true;
    this.ui.updateInstructions();
    return true;
  }

  startLoop() {
    if (this.destroyed || this.animationFrameId !== null) return;
    if (typeof window.requestAnimationFrame !== "function") {
      throw new Error("Ceramic Micrometer requires requestAnimationFrame support.");
    }

    this.animationFrameId = window.requestAnimationFrame(this.boundGameLoop);
  }

  gameLoop(timestamp) {
    this.animationFrameId = null;
    if (this.destroyed) return;

    const deltaSeconds = this.lastFrameTime === null
      ? 0
      : Math.min(Math.max((timestamp - this.lastFrameTime) / 1000, 0), 0.05);
    this.lastFrameTime = timestamp;

    this.update(deltaSeconds);
    this.draw();
    this.startLoop();
  }

  update(deltaSeconds) {
    this.bridges.update(this.micrometer);
    this.obstacles.update(
      deltaSeconds * 1000,
      this.levelInfo.number,
      this.levelInfo.obstacleSettings
    );

    if (!this.isPlaying) {
      this.updateHud();
      return;
    }

    this.remainingSeconds = Math.max(0, this.remainingSeconds - deltaSeconds);
    this.ui.updateTimer(this.remainingSeconds);
    if (this.remainingSeconds <= 0) {
      this.showGameOver("Time is up! Restart and try again.");
      return;
    }

    const hasFallen = this.player.update(
      this.platforms,
      this.bridges.getCollisionSurfaces(),
      this.canvas.width,
      this.canvas.height
    );

    if (hasFallen) {
      this.showGameOver("The marble fell out of the kiln. Restart and try again.");
      return;
    }

    if (this.obstacles.touchesCrack(this.player)) {
      this.showGameOver("The marble hit a thermal crack. Restart and try again.");
      return;
    }

    this.updateCalibrationScore();
    this.updateHud();
    this.checkLevelExit();
  }

  updateCalibrationScore() {
    this.micrometer.nodes.forEach((node, index) => {
      if (node.calibrated && !this.awardedCalibrationNodes.has(index)) {
        this.awardedCalibrationNodes.add(index);
        this.score += 100;
      }
    });
  }

  updateHud() {
    this.ui.updateScore(this.score);
    this.ui.updateCalibration(this.micrometer);
  }

  checkLevelExit() {
    if (this.player.x < this.exitX || !this.player.grounded ||
        !this.micrometer.areBothNodesCalibrated()) {
      return;
    }

    this.score += 250 + Math.ceil(this.remainingSeconds) * 5;
    this.ui.updateScore(this.score);
    this.isPlaying = false;

    if (this.levelInfo.number === 1) {
      this.state = "level-complete";
      this.ui.showLevelComplete();
    } else {
      this.state = "victory";
      this.ui.showVictory();
    }
  }

  showGameOver(message) {
    this.isPlaying = false;
    this.state = "game-over";
    this.ui.showGameOver(message);
  }

  draw() {
    const ctx = this.context;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawKilnBackground(ctx);
    this.drawPlatforms(ctx);
    this.drawExit(ctx);
    this.bridges.draw(ctx);
    this.micrometer.draw(ctx);

    // Fog is drawn over the dials so it can obscure target indicators in Level 2.
    this.obstacles.draw(ctx);
    this.player.draw(ctx);
  }

  drawKilnBackground(ctx) {
    const width = this.canvas.width;
    const height = this.canvas.height;
    const background = ctx.createLinearGradient(0, 0, 0, height);
    background.addColorStop(0, "#211d1a");
    background.addColorStop(0.7, "#2a1c17");
    background.addColorStop(1, "#48251a");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.strokeStyle = "rgba(224, 120, 67, 0.12)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(width / 2, height + 125, width * 0.47, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(243, 199, 106, 0.07)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(width / 2, height + 125, width * 0.39, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawPlatforms(ctx) {
    for (const platform of this.platforms) {
      const glaze = ctx.createLinearGradient(
        platform.x,
        platform.y,
        platform.x,
        platform.y + platform.height
      );
      glaze.addColorStop(0, "#d18b57");
      glaze.addColorStop(0.22, "#75412f");
      glaze.addColorStop(1, "#35251f");

      ctx.fillStyle = glaze;
      ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
      ctx.strokeStyle = "#e6af70";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(platform.x, platform.y + 1);
      ctx.lineTo(platform.x + platform.width, platform.y + 1);
      ctx.stroke();
    }
  }

  drawExit(ctx) {
    const platform = this.platforms[this.platforms.length - 1];
    if (!platform) return;

    const goalX = platform.x + platform.width - 22;
    const goalY = platform.y;
    ctx.save();
    ctx.strokeStyle = "#f3c76a";
    ctx.fillStyle = "rgba(243, 199, 106, 0.8)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(goalX, goalY);
    ctx.lineTo(goalX, goalY - 38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(goalX, goalY - 38);
    ctx.lineTo(goalX + 18, goalY - 31);
    ctx.lineTo(goalX, goalY - 24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.isPlaying = false;

    if (this.animationFrameId !== null &&
        typeof window.cancelAnimationFrame === "function") {
      window.cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    this.player.destroy();
    this.micrometer.destroy();
    this.ui.destroy();
  }
}

if (typeof window !== "undefined") {
  window.Game = Game;

  const initializeGame = () => {
    if (window.game) return;
    if (!document.getElementById("gameCanvas")) {
      console.error('Ceramic Micrometer could not start because "#gameCanvas" is missing.');
      return;
    }

    window.game = new Game();
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initializeGame, { once: true });
    } else {
      initializeGame();
    }
  }
}