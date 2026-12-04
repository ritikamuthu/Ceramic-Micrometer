class Player {
  constructor(x = 80, y = 100, options = {}) {
    this.x = x;
    this.y = y;
    this.radius = options.radius ?? 18;
    this.vx = 0;
    this.vy = 0;
    this.gravity = options.gravity ?? 0.45;
    this.movementSpeed = options.movementSpeed ?? 0.55;
    this.maxSpeed = options.maxSpeed ?? 6;
    this.friction = options.friction ?? 0.82;
    this.color = options.color ?? "#e56d3a";
    this.grounded = false;
    this.hasFallen = false;
    this.canvasWidth = options.canvasWidth ?? 900;
    this.canvasHeight = options.canvasHeight ?? 600;
    this.pressedKeys = new Set();

    this.handleKeyDown = (event) => {
      const key = event.key.toLowerCase();
      if (!this.isMovementKey(key)) return;

      this.pressedKeys.add(key);
      if (key.startsWith("arrow")) event.preventDefault();
    };

    this.handleKeyUp = (event) => {
      this.pressedKeys.delete(event.key.toLowerCase());
    };

    this.handleBlur = () => this.pressedKeys.clear();

    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this.handleKeyDown);
      window.addEventListener("keyup", this.handleKeyUp);
      window.addEventListener("blur", this.handleBlur);
    }
  }

  isMovementKey(key) {
    return key === "arrowleft" || key === "arrowright" || key === "a" || key === "d";
  }

  update(platforms = [], bridges = [], canvasWidth = this.canvasWidth, canvasHeight = this.canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;

    const movingLeft = this.pressedKeys.has("arrowleft") || this.pressedKeys.has("a");
    const movingRight = this.pressedKeys.has("arrowright") || this.pressedKeys.has("d");

    if (movingLeft !== movingRight) {
      this.vx += movingLeft ? -this.movementSpeed : this.movementSpeed;
      this.vx = Math.max(-this.maxSpeed, Math.min(this.maxSpeed, this.vx));
    } else {
      this.vx *= this.friction;
      if (Math.abs(this.vx) < 0.05) this.vx = 0;
    }

    const previousBottom = this.y + this.radius;
    const nextY = this.y + this.vy + this.gravity;
    this.vy += this.gravity;

    this.x += this.vx;
    this.x = Math.max(this.radius, Math.min(canvasWidth - this.radius, this.x));

    let landingSurface = null;
    for (const surface of [...platforms, ...bridges]) {
      if (!surface || (bridges.includes(surface) && !this.isBridgeCalibrated(surface))) continue;

      const bounds = this.getSurfaceBounds(surface);
      if (!bounds) continue;

      const overlapsHorizontally =
        this.x + this.radius > bounds.left &&
        this.x - this.radius < bounds.right;
      const crossesSurface =
        this.vy >= 0 &&
        previousBottom <= bounds.top &&
        nextY + this.radius >= bounds.top;

      if (overlapsHorizontally && crossesSurface &&
          (!landingSurface || bounds.top < landingSurface.top)) {
        landingSurface = bounds;
      }
    }

    if (landingSurface) {
      this.y = landingSurface.top - this.radius;
      this.vy = 0;
      this.grounded = true;
    } else {
      this.y = nextY;
      this.grounded = false;
    }

    this.hasFallen = this.y - this.radius > canvasHeight;
    return this.hasFallen;
  }

  getSurfaceBounds(surface) {
    const left = surface.x ?? surface.x1;
    const right = surface.width !== undefined
      ? left + surface.width
      : surface.x2;
    const top = surface.y ?? surface.top;

    if (![left, right, top].every(Number.isFinite) || right <= left) return null;
    return { left, right, top };
  }

  isBridgeCalibrated(bridge) {
    return bridge.calibrated === true || bridge.isCalibrated === true;
  }

  draw(ctx) {
    ctx.save();

    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.beginPath();
    ctx.ellipse(
      this.x + this.radius * 0.18,
      this.y + this.radius * 0.9,
      this.radius * 0.9,
      this.radius * 0.3,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.shadowColor = this.color;
    ctx.shadowBlur = 16;
    const marbleGradient = ctx.createRadialGradient(
      this.x - this.radius * 0.35,
      this.y - this.radius * 0.42,
      this.radius * 0.08,
      this.x,
      this.y,
      this.radius
    );
    marbleGradient.addColorStop(0, "#fff8d8");
    marbleGradient.addColorStop(0.2, "#ffd28a");
    marbleGradient.addColorStop(0.58, this.color);
    marbleGradient.addColorStop(1, "#702b20");

    ctx.fillStyle = marbleGradient;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255, 255, 240, 0.85)";
    ctx.beginPath();
    ctx.ellipse(
      this.x - this.radius * 0.32,
      this.y - this.radius * 0.4,
      this.radius * 0.22,
      this.radius * 0.13,
      -Math.PI / 4,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
  }

  destroy() {
    if (typeof window === "undefined") return;
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("blur", this.handleBlur);
    this.pressedKeys.clear();
  }
}

if (typeof window !== "undefined") {
  window.Player = Player;
}