(() => {
  "use strict";

  const WORLD_WIDTH = 900;
  const WORLD_HEIGHT = 600;
  const START_PLATFORM = { x: 78, y: 450, width: 236, height: 24 };
  const canvas = document.getElementById("gameCanvas");
  const startButton = document.getElementById("startGameButton");
  const levelDisplay = document.getElementById("currentLevel");
  const scoreDisplay = document.getElementById("score");
  const timerDisplay = document.getElementById("timer");
  const messageDisplay = document.getElementById("gameMessage");
  const leftControl = document.getElementById("moveLeftButton");
  const rightControl = document.getElementById("moveRightButton");

  if (!canvas || !startButton || !levelDisplay || !scoreDisplay ||
      !timerDisplay || !messageDisplay || !leftControl || !rightControl) {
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
    scale: 1,
    offsetX: 0,
    offsetY: 0
  };

  class Player {
    constructor(platform) {
      this.radius = 19;
      this.x = platform.x + platform.width * 0.62;
      this.y = platform.y - this.radius;
      this.horizontalVelocity = 0;
      this.verticalVelocity = 0;
      this.gravity = 900;
      this.rollingAngle = 0;
      this.grounded = true;
      this.platform = platform;
      this.inputDirection = 0;
      this.acceleration = 900;
      this.friction = 1250;
      this.maxSpeed = 210;
      this.jumpSpeed = 350;
      this.jumpEnabled = false;
    }

    setMovement(left, right) {
      this.inputDirection = Number(right) - Number(left);
    }

    jump() {
      if (!this.jumpEnabled || !this.grounded) return;

      this.verticalVelocity = -this.jumpSpeed;
      this.grounded = false;
    }

    update(deltaSeconds) {
      if (deltaSeconds <= 0) return;

      if (this.inputDirection !== 0) {
        this.horizontalVelocity += this.inputDirection * this.acceleration * deltaSeconds;
        this.horizontalVelocity = Math.max(
          -this.maxSpeed,
          Math.min(this.maxSpeed, this.horizontalVelocity)
        );
      } else {
        const frictionStep = this.friction * deltaSeconds;
        this.horizontalVelocity = Math.sign(this.horizontalVelocity) *
          Math.max(0, Math.abs(this.horizontalVelocity) - frictionStep);
      }

      const previousBottom = this.y + this.radius;
      this.verticalVelocity += this.gravity * deltaSeconds;
      this.x += this.horizontalVelocity * deltaSeconds;
      const minimumX = this.platform.x + this.radius;
      const maximumX = this.platform.x + this.platform.width - this.radius;
      if (this.x < minimumX || this.x > maximumX) {
        this.x = Math.max(minimumX, Math.min(maximumX, this.x));
        this.horizontalVelocity = 0;
      }
      this.y += this.verticalVelocity * deltaSeconds;

      const platformRight = this.platform.x + this.platform.width;
      const overlapsPlatform = this.x + this.radius > this.platform.x &&
        this.x - this.radius < platformRight;
      const landedOnPlatform = this.verticalVelocity >= 0 &&
        previousBottom <= this.platform.y &&
        this.y + this.radius >= this.platform.y &&
        overlapsPlatform;

      if (landedOnPlatform) {
        this.y = this.platform.y - this.radius;
        this.verticalVelocity = 0;
        this.grounded = true;
      } else {
        this.grounded = false;
      }

      if (this.y + this.radius >= WORLD_HEIGHT) {
        this.y = WORLD_HEIGHT - this.radius;
        this.verticalVelocity = 0;
        this.grounded = true;
      }

      const spinRate = this.horizontalVelocity === 0
        ? 0.22
        : this.horizontalVelocity / this.radius;
      this.rollingAngle += spinRate * deltaSeconds;
    }

    draw(ctx) {
      const shadowY = this.platform.y + 2;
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
      ellipsePath(ctx, this.x, shadowY, this.radius * 1.7, this.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rollingAngle);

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
  const keyboardDirections = new Map([
    ["arrowleft", "left"],
    ["a", "left"],
    ["arrowright", "right"],
    ["d", "right"]
  ]);

  function refreshMovementInput() {
    player.setMovement(inputs.left.size > 0, inputs.right.size > 0);
  }

  function setInput(direction, source, pressed) {
    if (pressed) {
      inputs[direction].add(source);
    } else {
      inputs[direction].delete(source);
    }
    refreshMovementInput();
  }

  function releaseAllInputs() {
    inputs.left.clear();
    inputs.right.clear();
    refreshMovementInput();
  }

  function handleKeyDown(event) {
    if (state.phase !== "running") return;

    const key = event.key.toLowerCase();
    if (key === " " || key === "spacebar") {
      event.preventDefault();
      if (!event.repeat) player.jump();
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

  window.addEventListener("keydown", handleKeyDown, { passive: false });
  window.addEventListener("keyup", handleKeyUp, { passive: false });
  window.addEventListener("blur", releaseAllInputs);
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
    const wall = context.createLinearGradient(0, 25, 0, 510);
    wall.addColorStop(0, "#43291f");
    wall.addColorStop(0.55, "#38221b");
    wall.addColorStop(1, "#261a16");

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
    archShade.addColorStop(0, "rgba(228, 143, 82, 0.13)");
    archShade.addColorStop(1, "rgba(14, 9, 8, 0.3)");
    context.fillStyle = archShade;
    context.fillRect(30, 27, 840, 475);

    drawBrickwork();
    drawArchBands();
    drawPotteryDecorations();
    drawKilnLights(time);
    drawTiledFloor();
    drawPlatforms();
    drawMicrometerBridge();
    drawTargetIndicator();
    drawFloatingSparks();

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

  function drawKilnLight(x, y, time, phase) {
    const pulse = 0.78 + (Math.sin(time / 650 + phase) + 1) * 0.11;
    const halo = context.createRadialGradient(x, y + 22, 2, x, y + 22, 82);
    halo.addColorStop(0, `rgba(255, 172, 81, ${0.25 * pulse})`);
    halo.addColorStop(1, "rgba(255, 122, 48, 0)");
    context.fillStyle = halo;
    context.fillRect(x - 86, y - 54, 172, 175);

    context.save();
    context.fillStyle = "#17100e";
    context.fillRect(x - 26, y - 17, 52, 10);
    context.fillStyle = "#96603a";
    context.fillRect(x - 20, y - 14, 40, 4);
    context.shadowColor = "#ff9b43";
    context.shadowBlur = 22 * pulse;
    context.fillStyle = `rgba(255, ${177 + Math.round(28 * pulse)}, 91, ${pulse})`;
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
    drawKilnLight(177, 115, time, 0);
    drawKilnLight(723, 115, time, 1.8);
  }

  function drawTiledFloor() {
    const floor = context.createLinearGradient(0, 485, 0, 570);
    floor.addColorStop(0, "#6a3926");
    floor.addColorStop(0.16, "#4e2c20");
    floor.addColorStop(1, "#2a1b16");
    context.fillStyle = floor;
    context.fillRect(31, 485, 838, 83);

    context.strokeStyle = "rgba(239, 177, 117, 0.25)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(31, 488);
    context.lineTo(869, 488);
    context.stroke();

    for (let row = 0; row < 3; row += 1) {
      const y = 510 + row * 25;
      context.strokeStyle = `rgba(228, 161, 104, ${0.2 - row * 0.035})`;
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
    drawPlatform(586, 386, 236, "DESTINATION");

    context.fillStyle = "rgba(255, 190, 118, 0.16)";
    context.beginPath();
    ellipsePath(context, 195, 484, 140, 10, 0, Math.PI * 2);
    ellipsePath(context, 704, 420, 140, 10, 0, Math.PI * 2);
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
    const left = { x: 353, y: 430 };
    const right = { x: 558, y: 399 };

    context.save();
    context.lineCap = "round";
    context.strokeStyle = "rgba(255, 157, 79, 0.18)";
    context.lineWidth = 21;
    context.beginPath();
    context.moveTo(left.x, left.y);
    context.lineTo(right.x, right.y);
    context.stroke();
    const bridge = context.createLinearGradient(left.x, left.y, right.x, right.y);
    bridge.addColorStop(0, "#54291e");
    bridge.addColorStop(0.5, "#e29a58");
    bridge.addColorStop(1, "#633020");
    context.strokeStyle = bridge;
    context.lineWidth = 12;
    context.beginPath();
    context.moveTo(left.x, left.y);
    context.lineTo(right.x, right.y);
    context.stroke();
    context.strokeStyle = "rgba(255, 224, 172, 0.9)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(left.x + 5, left.y - 3);
    context.lineTo(right.x - 5, right.y - 3);
    context.stroke();

    const shimmerX = left.x + ((time / 1800) % 1) * (right.x - left.x);
    const shimmerY = left.y + ((shimmerX - left.x) / (right.x - left.x)) * (right.y - left.y);
    context.fillStyle = "#ffe8a6";
    context.shadowColor = "#ffb94e";
    context.shadowBlur = 11;
    context.beginPath();
    context.arc(shimmerX, shimmerY - 2, 3, 0, Math.PI * 2);
    context.fill();
    context.restore();

    drawMicrometerNode(left.x, left.y, 1, time);
    drawMicrometerNode(right.x, right.y, 2, time);
  }

  function drawTargetIndicator() {
    const x = 781;
    const y = 386;

    context.save();
    context.shadowColor = "#ffd067";
    context.shadowBlur = 18;
    context.strokeStyle = "#ffd679";
    context.lineWidth = 3;
    context.beginPath();
    context.arc(x, y, 17, 0, Math.PI * 2);
    context.stroke();
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, y, 8, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "#fff0bd";
    context.beginPath();
    context.arc(x, y, 3, 0, Math.PI * 2);
    context.fill();
    context.restore();

    context.strokeStyle = "rgba(255, 219, 126, 0.9)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x, y - 22);
    context.lineTo(x, y - 61);
    context.stroke();
    context.fillStyle = "#ffd16c";
    context.beginPath();
    context.moveTo(x + 2, y - 59);
    context.lineTo(x + 27, y - 51);
    context.lineTo(x + 2, y - 43);
    context.closePath();
    context.fill();
    context.font = "700 10px 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.fillStyle = "#ffe5a7";
    context.fillText("TARGET", x, y - 70);
  }

  function drawFloatingSparks(time) {
    for (let index = 0; index < 24; index += 1) {
      const seed = index * 73.7;
      const x = 145 + ((seed * 1.73) % 610);
      const travel = (time * (0.012 + (index % 4) * 0.004) + seed * 2.1) % 430;
      const y = 477 - travel;
      const flicker = 0.2 + (Math.sin(time / 290 + seed) + 1) * 0.3;
      const radius = 1 + (index % 3) * 0.45;
      context.fillStyle = `rgba(255, ${164 + (index % 3) * 24}, 86, ${flicker})`;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawSceneLabel() {
    context.save();
    context.textAlign = "left";
    context.fillStyle = "rgba(255, 223, 176, 0.62)";
    context.font = "700 11px 'Segoe UI', sans-serif";
    context.letterSpacing = "2px";
    context.fillText("G0759  /  THE FIRING CHAMBER", 57, 57);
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
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.max(1, Math.round(bounds.width * pixelRatio));
    const pixelHeight = Math.max(1, Math.round(bounds.height * pixelRatio));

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

  function animate(timestamp) {
    const deltaSeconds = state.lastFrameTime === null
      ? 0
      : Math.min(Math.max((timestamp - state.lastFrameTime) / 1000, 0), 0.1);

    if (state.phase === "running") {
      state.elapsedSeconds += Math.max(0, deltaSeconds);
      timerDisplay.textContent = formatTime(state.elapsedSeconds);
    }

    state.lastFrameTime = timestamp;
    player.update(deltaSeconds);
    render(timestamp);
    window.requestAnimationFrame(animate);
  }

  startButton.addEventListener("click", () => {
    if (state.phase !== "ready") return;

    state.phase = "running";
    player.jumpEnabled = true;
    startButton.disabled = true;
    startButton.textContent = "In Progress";
    leftControl.disabled = false;
    rightControl.disabled = false;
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
