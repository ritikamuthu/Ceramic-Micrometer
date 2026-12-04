class Bridges {
  constructor(options = {}) {
    this.maxMisalignment = options.maxMisalignment ?? 32;
    this.alignmentTolerance = Number.isFinite(options.alignmentTolerance)
      ? Math.max(0, options.alignmentTolerance)
      : 0;
    this.bridges = [
      this.createBridge("Bridge A", 0, {
        x: 150,
        y: 390,
        width: 300,
        height: 18
      }, options.bridges?.[0]),
      this.createBridge("Bridge B", 1, {
        x: 450,
        y: 390,
        width: 300,
        height: 18
      }, options.bridges?.[1])
    ];
  }

  createBridge(name, nodeIndex, defaults, settings = {}) {
    settings = settings || {};
    const bridge = {
      name,
      nodeIndex,
      x: Number.isFinite(settings.x) ? settings.x : defaults.x,
      y: Number.isFinite(settings.y) ? settings.y : defaults.y,
      baseY: Number.isFinite(settings.y) ? settings.y : defaults.y,
      width: Number.isFinite(settings.width) ? settings.width : defaults.width,
      height: Number.isFinite(settings.height) ? settings.height : defaults.height,
      currentAlignment: 0,
      requiredAlignment: 0,
      alignmentOffset: 0,
      calibrated: false
    };

    return bridge;
  }

  update(micrometer) {
    if (!micrometer || !Array.isArray(micrometer.nodes) || micrometer.nodes.length < 2) {
      throw new TypeError("Bridges.update requires a micrometer with two nodes.");
    }

    for (const bridge of this.bridges) {
      const node = micrometer.nodes[bridge.nodeIndex];
      if (!node || !Number.isFinite(node.value) || !Number.isFinite(node.target)) {
        throw new TypeError(`Micrometer node ${bridge.nodeIndex} must have numeric value and target fields.`);
      }

      bridge.currentAlignment = node.value;
      bridge.requiredAlignment = node.target;
      bridge.calibrated = Math.abs(node.value - node.target) <= this.alignmentTolerance;

      const maximumDeviation = Math.max(
        Math.abs(node.target - (Number.isFinite(node.min) ? node.min : node.target)),
        Math.abs((Number.isFinite(node.max) ? node.max : node.target) - node.target),
        1
      );
      bridge.alignmentOffset = bridge.calibrated
        ? 0
        : ((node.value - node.target) / maximumDeviation) * this.maxMisalignment;
      bridge.y = bridge.baseY + bridge.alignmentOffset;
    }

    return this.bridges;
  }

  getCollisionSurfaces() {
    return this.bridges;
  }

  getCollidingBridge(player) {
    if (!player || !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
        !Number.isFinite(player.radius)) {
      return null;
    }

    for (const bridge of this.bridges) {
      if (!bridge.calibrated) continue;

      const closestX = Math.max(bridge.x, Math.min(bridge.x + bridge.width, player.x));
      const closestY = Math.max(bridge.y, Math.min(bridge.y + bridge.height, player.y));
      const distanceX = player.x - closestX;
      const distanceY = player.y - closestY;

      if (distanceX * distanceX + distanceY * distanceY <= player.radius * player.radius) {
        return bridge;
      }
    }

    return null;
  }

  draw(ctx) {
    for (const bridge of this.bridges) {
      this.drawBridge(ctx, bridge);
    }
  }

  drawBridge(ctx, bridge) {
    const isCalibrated = bridge.calibrated;
    const centerY = bridge.y + bridge.height / 2;

    ctx.save();

    if (!isCalibrated && Math.abs(bridge.alignmentOffset) > 1) {
      ctx.strokeStyle = "rgba(243, 199, 106, 0.28)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(bridge.x + 5, bridge.baseY + bridge.height / 2);
      ctx.lineTo(bridge.x + bridge.width - 5, bridge.baseY + bridge.height / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.shadowColor = isCalibrated ? "#ffd46e" : "rgba(214, 83, 48, 0.2)";
    ctx.shadowBlur = isCalibrated ? 20 : 5;

    const glaze = ctx.createLinearGradient(bridge.x, bridge.y, bridge.x, bridge.y + bridge.height);
    if (isCalibrated) {
      glaze.addColorStop(0, "#ffe3a0");
      glaze.addColorStop(0.22, "#d9954e");
      glaze.addColorStop(1, "#81402c");
    } else {
      glaze.addColorStop(0, "#a65a42");
      glaze.addColorStop(0.3, "#67382f");
      glaze.addColorStop(1, "#322622");
    }

    ctx.fillStyle = glaze;
    ctx.fillRect(bridge.x, bridge.y, bridge.width, bridge.height);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = isCalibrated ? "#ffe39b" : "#754637";
    ctx.lineWidth = isCalibrated ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(bridge.x, bridge.y + 1);
    ctx.lineTo(bridge.x + bridge.width, bridge.y + 1);
    ctx.stroke();

    ctx.strokeStyle = isCalibrated ? "rgba(255, 222, 143, 0.8)" : "rgba(20, 15, 13, 0.7)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bridge.x, bridge.y + bridge.height - 1);
    ctx.lineTo(bridge.x + bridge.width, bridge.y + bridge.height - 1);
    ctx.stroke();

    for (let fleck = 0; fleck < 16; fleck += 1) {
      const position = (fleck * 47 + bridge.nodeIndex * 29) % bridge.width;
      const fleckY = bridge.y + 4 + ((fleck * 7) % Math.max(bridge.height - 7, 1));
      ctx.fillStyle = isCalibrated
        ? "rgba(255, 237, 190, 0.3)"
        : "rgba(226, 151, 111, 0.2)";
      ctx.fillRect(bridge.x + position, fleckY, 2, 1);
    }

    ctx.strokeStyle = isCalibrated ? "rgba(255, 226, 156, 0.76)" : "rgba(25, 16, 14, 0.82)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bridge.x + bridge.width * 0.28, bridge.y + 2);
    ctx.lineTo(bridge.x + bridge.width * 0.31, centerY - 2);
    ctx.lineTo(bridge.x + bridge.width * 0.29, bridge.y + bridge.height - 2);
    ctx.moveTo(bridge.x + bridge.width * 0.31, centerY - 2);
    ctx.lineTo(bridge.x + bridge.width * 0.34, centerY + 1);
    ctx.lineTo(bridge.x + bridge.width * 0.33, bridge.y + bridge.height - 2);
    ctx.moveTo(bridge.x + bridge.width * 0.72, bridge.y + 2);
    ctx.lineTo(bridge.x + bridge.width * 0.7, centerY);
    ctx.lineTo(bridge.x + bridge.width * 0.74, bridge.y + bridge.height - 2);
    ctx.stroke();

    ctx.fillStyle = isCalibrated ? "#fff0bc" : "#d59b72";
    ctx.font = "600 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(
      isCalibrated ? `${bridge.name} · ALIGNED` : `${bridge.name} · ${bridge.currentAlignment}/${bridge.requiredAlignment}`,
      bridge.x + bridge.width / 2,
      bridge.y - 5
    );

    ctx.restore();
  }
}

if (typeof window !== "undefined") {
  window.Bridges = Bridges;
}