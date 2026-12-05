(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const startButton = document.getElementById("startGameButton");
  const levelDisplay = document.getElementById("currentLevel");
  const scoreDisplay = document.getElementById("score");
  const timerDisplay = document.getElementById("timer");
  const messageDisplay = document.getElementById("gameMessage");

  if (!canvas || !startButton || !levelDisplay || !scoreDisplay ||
      !timerDisplay || !messageDisplay) {
    throw new Error("Ceramic Micrometer could not initialize: a required game element is missing.");
  }

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Ceramic Micrometer could not initialize a 2D canvas context.");
  }

  const state = {
    phase: "ready",
    elapsedSeconds: 0,
    lastFrameTime: null,
    width: 0,
    height: 0
  };

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, bounds.width);
    const height = Math.max(1, bounds.height);
    const pixelWidth = Math.round(width * pixelRatio);
    const pixelHeight = Math.round(height * pixelRatio);

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    state.width = width;
    state.height = height;
    context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    drawScene(0);
  }

  function drawScene(timestamp) {
    const { width, height } = state;
    if (!width || !height) return;

    const glow = 0.5 + Math.sin(timestamp / 900) * 0.08;
    const background = context.createLinearGradient(0, 0, 0, height);
    background.addColorStop(0, "#211d1a");
    background.addColorStop(0.68, "#302019");
    background.addColorStop(1, "#65351f");

    context.clearRect(0, 0, width, height);
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);

    context.save();
    context.strokeStyle = `rgba(237, 151, 87, ${glow * 0.24})`;
    context.lineWidth = Math.max(1, width / 300);
    context.beginPath();
    context.arc(width / 2, height + height * 0.2, width * 0.48, Math.PI, Math.PI * 2);
    context.stroke();
    context.strokeStyle = "rgba(244, 205, 135, 0.12)";
    context.lineWidth = 1;
    context.beginPath();
    context.arc(width / 2, height + height * 0.2, width * 0.39, Math.PI, Math.PI * 2);
    context.stroke();
    context.restore();

    const ember = context.createRadialGradient(
      width / 2,
      height * 0.84,
      1,
      width / 2,
      height * 0.84,
      width * 0.3
    );
    ember.addColorStop(0, `rgba(243, 145, 71, ${glow * 0.22})`);
    ember.addColorStop(1, "rgba(243, 145, 71, 0)");
    context.fillStyle = ember;
    context.fillRect(0, 0, width, height);

    context.fillStyle = "rgba(255, 232, 195, 0.82)";
    context.font = `600 ${Math.max(14, Math.min(20, width / 38))}px "Segoe UI", sans-serif`;
    context.textAlign = "center";
    context.fillText(
      state.phase === "running" ? "The kiln is warming..." : "Ready when you are",
      width / 2,
      height / 2
    );
  }

  function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = Math.floor(totalSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function animate(timestamp) {
    if (state.lastFrameTime !== null && state.phase === "running") {
      const deltaSeconds = Math.min((timestamp - state.lastFrameTime) / 1000, 0.1);
      state.elapsedSeconds += Math.max(0, deltaSeconds);
      timerDisplay.textContent = formatTime(state.elapsedSeconds);
    }

    state.lastFrameTime = timestamp;
    drawScene(timestamp);
    window.requestAnimationFrame(animate);
  }

  startButton.addEventListener("click", () => {
    if (state.phase !== "ready") return;

    state.phase = "running";
    startButton.disabled = true;
    startButton.textContent = "In Progress";
    document.body.classList.add("is-playing");
    messageDisplay.textContent = "The kiln is warming. The gameplay prototype is ready for its next stage.";
  });

  if ("ResizeObserver" in window) {
    const canvasResizeObserver = new ResizeObserver(resizeCanvas);
    canvasResizeObserver.observe(canvas);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  window.requestAnimationFrame(animate);
})();