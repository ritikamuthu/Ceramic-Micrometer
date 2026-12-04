class GameUI {
  constructor(handlers = {}) {
    this.elements = {
      level: this.getElement("currentLevel"),
      score: this.getElement("score"),
      timer: this.getElement("timer"),
      calibration: this.getElement("calibration"),
      message: this.getElement("gameMessage"),
      startButton: this.getElement("startGameButton"),
      restartButton: this.getElement("restartButton"),
      nextLevelButton: this.getElement("nextLevelButton")
    };
    this.buttonListeners = {
      start: null,
      restart: null,
      nextLevel: null
    };

    this.connectButtons(handlers);
  }

  getElement(id) {
    if (typeof document === "undefined" || typeof document.getElementById !== "function") {
      return null;
    }

    return document.getElementById(id);
  }

  connectButtons(handlers = {}) {
    const buttons = [
      { key: "start", element: this.elements.startButton, callback: handlers.onStart },
      { key: "restart", element: this.elements.restartButton, callback: handlers.onRestart },
      { key: "nextLevel", element: this.elements.nextLevelButton, callback: handlers.onNextLevel }
    ];

    for (const button of buttons) {
      if (button.element && this.buttonListeners[button.key]) {
        button.element.removeEventListener("click", this.buttonListeners[button.key]);
      }

      this.buttonListeners[button.key] =
        button.element && typeof button.callback === "function" ? button.callback : null;

      if (button.element && this.buttonListeners[button.key]) {
        button.element.addEventListener("click", this.buttonListeners[button.key]);
      }
    }
  }

  updateLevel(levelNumber, levelName = "") {
    if (levelNumber && typeof levelNumber === "object") {
      levelName = levelNumber.name || "";
      levelNumber = levelNumber.number ?? levelNumber.levelNumber ?? "";
    }

    if (!this.elements.level) return;
    const number = levelNumber === "" ? "" : `Level ${levelNumber}`;
    this.elements.level.textContent = levelName ? `${number}: ${levelName}` : number;
    this.elements.level.setAttribute(
      "aria-label",
      levelName ? `Level ${levelNumber}: ${levelName}` : number
    );

    if (Number(levelNumber) >= 2 && this.elements.nextLevelButton) {
      this.elements.nextLevelButton.disabled = true;
    }
  }

  updateScore(score) {
    if (!this.elements.score) return;
    const value = Number.isFinite(Number(score)) ? Number(score) : 0;
    this.elements.score.textContent = Math.max(0, Math.floor(value)).toLocaleString();
  }

  updateTimer(secondsRemaining) {
    if (!this.elements.timer) return;
    const seconds = Number.isFinite(Number(secondsRemaining))
      ? Math.max(0, Math.ceil(Number(secondsRemaining)))
      : 0;
    const minutesPart = Math.floor(seconds / 60);
    const secondsPart = seconds % 60;

    this.elements.timer.textContent =
      `${String(minutesPart).padStart(2, "0")}:${String(secondsPart).padStart(2, "0")}`;
  }

  updateCalibration(percentage) {
    if (!this.elements.calibration) return;
    if (percentage && typeof percentage.calculateCalibrationPercentage === "function") {
      percentage = percentage.calculateCalibrationPercentage();
    }

    const value = Number.isFinite(Number(percentage)) ? Number(percentage) : 0;
    this.elements.calibration.textContent = String(Math.round(Math.max(0, Math.min(100, value))));
  }

  showMessage(message) {
    if (!this.elements.message) return;
    this.elements.message.textContent = String(message);
    this.elements.message.hidden = false;
  }

  hideMessage() {
    if (!this.elements.message) return;
    this.elements.message.hidden = true;
    this.elements.message.textContent = "";
  }

  showLevelComplete() {
    this.showMessage("Level complete! Both bridges are calibrated. Continue to the next level.");
    if (this.elements.nextLevelButton) {
      this.elements.nextLevelButton.disabled = false;
    }
  }

  showGameOver(message = "Game over! Restart to try again.") {
    this.showMessage(message);
    if (this.elements.nextLevelButton) {
      this.elements.nextLevelButton.disabled = true;
    }
  }

  showVictory() {
    this.showMessage("Victory! You mastered both kiln levels.");
    if (this.elements.nextLevelButton) {
      this.elements.nextLevelButton.disabled = true;
    }
  }

  updateInstructions() {
    this.showMessage(
      "Use the Left/Right Arrow keys or A/D to roll. Click the left or right side of each micrometer dial to adjust it, then cross the bridges."
    );
  }

  destroy() {
    const buttons = [
      { key: "start", element: this.elements.startButton },
      { key: "restart", element: this.elements.restartButton },
      { key: "nextLevel", element: this.elements.nextLevelButton }
    ];

    for (const button of buttons) {
      if (button.element && this.buttonListeners[button.key]) {
        button.element.removeEventListener("click", this.buttonListeners[button.key]);
      }
      this.buttonListeners[button.key] = null;
    }
  }
}

if (typeof window !== "undefined") {
  window.GameUI = GameUI;
}