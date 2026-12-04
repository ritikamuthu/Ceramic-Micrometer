class Micrometer {
  constructor(options = {}) {
    if (typeof options.getBoundingClientRect === "function") {
      options = { canvas: options };
    }

    this.dialRadius = options.dialRadius ?? 52;
    this.nodes = [
      this.createNode("Node A", options.nodes?.[0], {
        x: 275,
        y: 310,
        target: 65
      }),
      this.createNode("Node B", options.nodes?.[1], {
        x: 625,
        y: 310,
        target: 35
      })
    ];
    this.canvas = null;
    this.handleClick = (event) => this.handleCanvasClick(event);

    const canvas = options.canvas ??
      (typeof document !== "undefined" ? document.getElementById("gameCanvas") : null);
    if (canvas) this.attachToCanvas(canvas);
  }

  createNode(name, settings = {}, defaults) {
    settings = settings || {};
    const min = Number.isFinite(settings.min) ? settings.min : 0;
    const max = Number.isFinite(settings.max)
      ? Math.max(min, settings.max)
      : Math.max(min, 100);
    const target = this.clamp(
      Number.isFinite(settings.target) ? settings.target : defaults.target,
      min,
      max
    );
    const node = {
      name,
      x: Number.isFinite(settings.x) ? settings.x : defaults.x,
      y: Number.isFinite(settings.y) ? settings.y : defaults.y,
      value: this.clamp(Number.isFinite(settings.value) ? settings.value : min, min, max),
      min,
      max,
      target,
      calibrated: false
    };

    node.calibrated = node.value === node.target;
    return node;
  }

  clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  increaseDial(nodeIndex) {
    return this.adjustDial(nodeIndex, 1);
  }

  decreaseDial(nodeIndex) {
    return this.adjustDial(nodeIndex, -1);
  }

  adjustDial(nodeIndex, amount) {
    const node = this.nodes[nodeIndex];
    if (!node) return false;

    node.value = this.clamp(node.value + amount, node.min, node.max);
    node.calibrated = node.value === node.target;
    return node.calibrated;
  }

  calculateCalibrationPercentage() {
    const total = this.nodes.reduce((sum, node) => {
      const maximumDistance = Math.max(node.target - node.min, node.max - node.target);
      if (maximumDistance === 0) return sum + 100;

      const accuracy = 1 - Math.abs(node.value - node.target) / maximumDistance;
      return sum + this.clamp(accuracy, 0, 1) * 100;
    }, 0);

    return Math.round(total / this.nodes.length);
  }

  areBothNodesCalibrated() {
    return this.nodes.length === 2 && this.nodes.every((node) => node.calibrated);
  }

  attachToCanvas(canvas) {
    if (!canvas || typeof canvas.addEventListener !== "function") {
      throw new TypeError("Micrometer requires a canvas element to handle mouse clicks.");
    }

    if (this.canvas) {
      this.canvas.removeEventListener("click", this.handleClick);
    }

    this.canvas = canvas;
    this.canvas.addEventListener("click", this.handleClick);
  }

  handleCanvasClick(event) {
    const canvas = event.currentTarget || this.canvas;
    if (!canvas) return -1;

    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return -1;

    const scaleX = canvas.width / bounds.width;
    const scaleY = canvas.height / bounds.height;
    const x = (event.clientX - bounds.left) * scaleX;
    const y = (event.clientY - bounds.top) * scaleY;

    for (let index = 0; index < this.nodes.length; index += 1) {
      const node = this.nodes[index];
      const distanceX = x - node.x;
      const distanceY = y - node.y;
      const hitRadius = this.dialRadius * 1.15;

      if (distanceX * distanceX + distanceY * distanceY <= hitRadius * hitRadius) {
        if (typeof event.preventDefault === "function") event.preventDefault();
        if (distanceX < 0) this.decreaseDial(index);
        else this.increaseDial(index);
        return index;
      }
    }

    return -1;
  }

  draw(ctx) {
    for (const node of this.nodes) {
      this.drawNode(ctx, node);
    }
  }

  drawNode(ctx, node) {
    const radius = this.dialRadius;
    const startAngle = -Math.PI * 0.75;
    const endAngle = Math.PI * 0.75;
    const angleForValue = (value) => {
      const range = node.max - node.min;
      const progress = range === 0 ? 0.5 : (value - node.min) / range;
      return startAngle + progress * (endAngle - startAngle);
    };
    const isCalibrated = node.calibrated;

    ctx.save();

    ctx.shadowColor = isCalibrated ? "#9af2a5" : "rgba(240, 111, 58, 0.42)";
    ctx.shadowBlur = isCalibrated ? 24 : 10;

    const casing = ctx.createRadialGradient(
      node.x - radius * 0.35,
      node.y - radius * 0.4,
      radius * 0.08,
      node.x,
      node.y,
      radius
    );
    casing.addColorStop(0, "#85715b");
    casing.addColorStop(0.55, "#49382d");
    casing.addColorStop(1, "#211c19");

    ctx.fillStyle = casing;
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = isCalibrated ? "#9af2a5" : "#df8251";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius - 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#27211d";
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius * 0.76, 0, Math.PI * 2);
    ctx.fill();

    const tickCount = 20;
    for (let tick = 0; tick <= tickCount; tick += 1) {
      const angle = startAngle + (tick / tickCount) * (endAngle - startAngle);
      const isMajorTick = tick % 5 === 0;
      const outerRadius = radius * 0.7;
      const innerRadius = radius * (isMajorTick ? 0.55 : 0.61);

      ctx.strokeStyle = isMajorTick ? "#f2d5a3" : "#9b8064";
      ctx.lineWidth = isMajorTick ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(
        node.x + Math.cos(angle) * innerRadius,
        node.y + Math.sin(angle) * innerRadius
      );
      ctx.lineTo(
        node.x + Math.cos(angle) * outerRadius,
        node.y + Math.sin(angle) * outerRadius
      );
      ctx.stroke();
    }

    const targetAngle = angleForValue(node.target);
    ctx.fillStyle = isCalibrated ? "#a5ffac" : "#ffd46e";
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = isCalibrated ? 18 : 8;
    ctx.beginPath();
    ctx.arc(
      node.x + Math.cos(targetAngle) * radius * 0.48,
      node.y + Math.sin(targetAngle) * radius * 0.48,
      4,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    const pointerAngle = angleForValue(node.value);
    ctx.strokeStyle = isCalibrated ? "#a5ffac" : "#f0783c";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(node.x, node.y);
    ctx.lineTo(
      node.x + Math.cos(pointerAngle) * radius * 0.48,
      node.y + Math.sin(pointerAngle) * radius * 0.48
    );
    ctx.stroke();

    ctx.fillStyle = "#e9c58f";
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f4e4cb";
    ctx.font = "700 14px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(node.name, node.x, node.y - radius - 17);

    ctx.fillStyle = isCalibrated ? "#a5ffac" : "#f4c078";
    ctx.font = "700 13px Segoe UI, sans-serif";
    ctx.fillText(`${node.value}`, node.x, node.y + radius * 0.38);

    ctx.fillStyle = isCalibrated ? "#a5ffac" : "#c5b6a5";
    ctx.font = "600 10px Segoe UI, sans-serif";
    ctx.fillText(
      isCalibrated ? "CALIBRATED" : `TARGET ${node.target}`,
      node.x,
      node.y + radius + 17
    );

    ctx.restore();
  }

  destroy() {
    if (!this.canvas) return;
    this.canvas.removeEventListener("click", this.handleClick);
    this.canvas = null;
  }
}

if (typeof window !== "undefined") {
  window.Micrometer = Micrometer;
}