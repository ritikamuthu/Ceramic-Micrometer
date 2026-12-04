class Obstacles {
  constructor(options = {}) {
    this.width = options.width ?? 900;
    this.height = options.height ?? 600;
    this.elapsedTime = 0;
    this.levelNumber = 1;
    this.thermalCracksActive = false;
    this.cracks = [
      {
        name: "Kiln crack A",
        thickness: 4,
        points: [
          { x: 230, y: 390 },
          { x: 244, y: 384 },
          { x: 254, y: 395 },
          { x: 268, y: 386 },
          { x: 282, y: 397 },
          { x: 297, y: 389 },
          { x: 314, y: 398 },
          { x: 329, y: 388 }
        ],
        pulse: 0.5,
        phase: 0
      },
      {
        name: "Kiln crack B",
        thickness: 4,
        points: [
          { x: 530, y: 390 },
          { x: 543, y: 399 },
          { x: 557, y: 385 },
          { x: 571, y: 396 },
          { x: 587, y: 386 },
          { x: 601, y: 398 },
          { x: 616, y: 387 },
          { x: 632, y: 395 }
        ],
        pulse: 0.5,
        phase: 1.8
      }
    ];
    for (const crack of this.cracks) {
      crack.basePoints = crack.points.map((point) => ({ ...point }));
    }

    this.initialFog = [
      { x: 150, y: 275, radiusX: 185, radiusY: 72, speed: 15, opacity: 0.2, tone: "gray", phase: 0 },
      { x: 640, y: 330, radiusX: 170, radiusY: 78, speed: -11, opacity: 0.17, tone: "orange", phase: 2.2 },
      { x: 430, y: 180, radiusX: 130, radiusY: 58, speed: 8, opacity: 0.12, tone: "gray", phase: 4.1 }
    ];
    this.fog = this.copyFog();
    this.levelSettings = this.getDefaultLevelSettings(1);
  }

  copyFog() {
    return this.initialFog.map((patch) => ({ ...patch }));
  }

  getDefaultLevelSettings(levelNumber) {
    if (levelNumber >= 2) {
      return {
        thermalCracksActive: true,
        thermalCrackSpeed: 2.4,
        thermalCrackMotionAmplitude: 12,
        fogSpeedMultiplier: 1.8,
        fogOpacityMultiplier: 1.15
      };
    }

    return {
      thermalCracksActive: false,
      thermalCrackSpeed: 0,
      thermalCrackMotionAmplitude: 0,
      fogSpeedMultiplier: 0.55,
      fogOpacityMultiplier: 0.55
    };
  }

  update(deltaTime = 0, levelNumber = 1, settings = {}) {
    const elapsedSeconds = Number.isFinite(deltaTime)
      ? Math.min(Math.max(deltaTime, 0), 100) / 1000
      : 0;

    this.elapsedTime += elapsedSeconds;
    this.levelNumber = Number.isFinite(levelNumber) ? levelNumber : 1;
    this.levelSettings = {
      ...this.getDefaultLevelSettings(this.levelNumber),
      ...(settings || {})
    };
    this.thermalCracksActive = this.levelSettings.thermalCracksActive;

    for (const crack of this.cracks) {
      crack.pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 4 + crack.phase);
      const offsetX = Math.sin(
        this.elapsedTime * this.levelSettings.thermalCrackSpeed + crack.phase
      ) * this.levelSettings.thermalCrackMotionAmplitude;
      const offsetY = Math.sin(
        this.elapsedTime * this.levelSettings.thermalCrackSpeed * 1.35 + crack.phase
      ) * this.levelSettings.thermalCrackMotionAmplitude * 0.35;
      crack.points = crack.basePoints.map((point) => ({
        x: point.x + offsetX,
        y: point.y + offsetY
      }));
    }

    for (const patch of this.fog) {
      patch.x += patch.speed * this.levelSettings.fogSpeedMultiplier * elapsedSeconds;
      patch.y += Math.sin(this.elapsedTime * 0.35 + patch.phase) * elapsedSeconds * 5;

      if (patch.speed > 0 && patch.x - patch.radiusX > this.width) {
        patch.x = -patch.radiusX;
      } else if (patch.speed < 0 && patch.x + patch.radiusX < 0) {
        patch.x = this.width + patch.radiusX;
      }
    }
  }

  getCollidingCrack(player) {
    if (!this.thermalCracksActive || !player ||
        !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
        !Number.isFinite(player.radius)) {
      return null;
    }

    for (const crack of this.cracks) {
      for (let index = 0; index < crack.points.length - 1; index += 1) {
        const start = crack.points[index];
        const end = crack.points[index + 1];
        const distanceSquared = this.distanceToSegmentSquared(
          player.x,
          player.y,
          start.x,
          start.y,
          end.x,
          end.y
        );
        const collisionRadius = player.radius + crack.thickness / 2;

        if (distanceSquared <= collisionRadius * collisionRadius) {
          return crack;
        }
      }
    }

    return null;
  }

  touchesCrack(player) {
    return this.getCollidingCrack(player) !== null;
  }

  distanceToSegmentSquared(pointX, pointY, startX, startY, endX, endY) {
    const segmentX = endX - startX;
    const segmentY = endY - startY;
    const segmentLengthSquared = segmentX * segmentX + segmentY * segmentY;

    if (segmentLengthSquared === 0) {
      const offsetX = pointX - startX;
      const offsetY = pointY - startY;
      return offsetX * offsetX + offsetY * offsetY;
    }

    const projection = Math.max(0, Math.min(1,
      ((pointX - startX) * segmentX + (pointY - startY) * segmentY) /
      segmentLengthSquared
    ));
    const closestX = startX + projection * segmentX;
    const closestY = startY + projection * segmentY;
    const offsetX = pointX - closestX;
    const offsetY = pointY - closestY;

    return offsetX * offsetX + offsetY * offsetY;
  }

  draw(ctx) {
    this.drawFog(ctx);
    this.drawCracks(ctx);
  }

  drawFog(ctx) {
    for (const patch of this.fog) {
      const verticalDrift = Math.sin(this.elapsedTime * 0.35 + patch.phase) * 8;
      const color = patch.tone === "orange" ? [210, 111, 63] : [157, 162, 164];

      ctx.save();
      ctx.translate(patch.x, patch.y + verticalDrift);
      ctx.scale(patch.radiusX, patch.radiusY);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      const opacity = Math.min(0.85, patch.opacity * this.levelSettings.fogOpacityMultiplier);
      gradient.addColorStop(0, `rgba(${color.join(", ")}, ${opacity})`);
      gradient.addColorStop(0.55, `rgba(${color.join(", ")}, ${opacity * 0.55})`);
      gradient.addColorStop(1, `rgba(${color.join(", ")}, 0)`);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawCracks(ctx) {
    for (const crack of this.cracks) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(crack.points[0].x, crack.points[0].y);
      for (let index = 1; index < crack.points.length; index += 1) {
        ctx.lineTo(crack.points[index].x, crack.points[index].y);
      }

      if (this.thermalCracksActive) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.shadowColor = "#ff4b1f";
        ctx.shadowBlur = 7 + crack.pulse * 13;
        ctx.strokeStyle = `rgba(222, 48, 25, ${0.76 + crack.pulse * 0.24})`;
        ctx.lineWidth = crack.thickness + 4;
        ctx.stroke();

        ctx.shadowBlur = 4 + crack.pulse * 8;
        ctx.strokeStyle = `rgba(255, 139, 48, ${0.78 + crack.pulse * 0.22})`;
        ctx.lineWidth = crack.thickness;
        ctx.stroke();
      } else {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(130, 73, 55, 0.55)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  reset() {
    this.elapsedTime = 0;
    this.levelNumber = 1;
    this.thermalCracksActive = false;
    this.levelSettings = this.getDefaultLevelSettings(1);
    this.fog = this.copyFog();
    for (const crack of this.cracks) {
      crack.pulse = 0.5;
      crack.points = crack.basePoints.map((point) => ({ ...point }));
    }
  }
}

if (typeof window !== "undefined") {
  window.Obstacles = Obstacles;
}