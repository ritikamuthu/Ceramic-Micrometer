class Levels {
  constructor() {
    this.levelDefinitions = {
      1: {
        number: 1,
        name: "Pottery Workshop",
        difficulty: "Beginner",
        description: "A calm first run through the pottery kiln.",
        canvas: { width: 900, height: 600 },
        timeLimitSeconds: 120,
        startingPosition: { x: 80, y: 372 },
        targetDialValues: [12, 18],
        micrometerNodes: [
          { x: 275, y: 310, value: 0, min: 0, max: 100, target: 12 },
          { x: 625, y: 310, value: 0, min: 0, max: 100, target: 18 }
        ],
        platforms: [
          { x: 40, y: 390, width: 110, height: 22 },
          { x: 750, y: 390, width: 110, height: 22 }
        ],
        bridgeSettings: {
          maxMisalignment: 22,
          alignmentTolerance: 2,
          bridges: [
            { x: 150, y: 390, width: 300, height: 18 },
            { x: 450, y: 390, width: 300, height: 18 }
          ]
        },
        obstacleSettings: {
          thermalCracksActive: false,
          thermalCrackSpeed: 0,
          thermalCrackMotionAmplitude: 0,
          fogSpeedMultiplier: 0.55,
          fogOpacityMultiplier: 0.55,
          targetIndicatorsCanBeObscured: false
        }
      },
      2: {
        number: 2,
        name: "Extreme Kiln",
        difficulty: "Expert",
        description: "Precisely tune both bridges while the kiln hazards are active.",
        canvas: { width: 900, height: 600 },
        timeLimitSeconds: 90,
        startingPosition: { x: 130, y: 372 },
        targetDialValues: [87, 94],
        micrometerNodes: [
          { x: 275, y: 310, value: 0, min: 0, max: 100, target: 87 },
          { x: 625, y: 310, value: 0, min: 0, max: 100, target: 94 }
        ],
        platforms: [
          { x: 40, y: 390, width: 110, height: 22 },
          { x: 750, y: 390, width: 110, height: 22 }
        ],
        bridgeSettings: {
          maxMisalignment: 42,
          alignmentTolerance: 0,
          bridges: [
            { x: 150, y: 390, width: 300, height: 18 },
            { x: 450, y: 390, width: 300, height: 18 }
          ]
        },
        obstacleSettings: {
          thermalCracksActive: true,
          thermalCrackSpeed: 2.4,
          thermalCrackMotionAmplitude: 12,
          fogSpeedMultiplier: 1.8,
          fogOpacityMultiplier: 1.15,
          targetIndicatorsCanBeObscured: true
        }
      }
    };

    this.currentLevelNumber = 1;
    this.currentLevel = null;
    this.loadLevel(1);
  }

  loadLevel(levelNumber) {
    if (!Number.isInteger(levelNumber) || !this.levelDefinitions[levelNumber]) {
      throw new RangeError("Only levels 1 and 2 are available.");
    }

    this.currentLevelNumber = levelNumber;
    this.currentLevel = this.cloneLevel(this.levelDefinitions[levelNumber]);
    return this.getCurrentLevel();
  }

  getCurrentLevel() {
    return this.currentLevel ? this.cloneLevel(this.currentLevel) : null;
  }

  nextLevel() {
    if (this.currentLevelNumber >= 2) return null;
    return this.loadLevel(this.currentLevelNumber + 1);
  }

  resetLevel() {
    return this.loadLevel(this.currentLevelNumber);
  }

  cloneLevel(level) {
    return {
      ...level,
      canvas: { ...level.canvas },
      startingPosition: { ...level.startingPosition },
      targetDialValues: [...level.targetDialValues],
      micrometerNodes: level.micrometerNodes.map((node) => ({ ...node })),
      platforms: level.platforms.map((platform) => ({ ...platform })),
      bridgeSettings: {
        ...level.bridgeSettings,
        bridges: level.bridgeSettings.bridges.map((bridge) => ({ ...bridge }))
      },
      obstacleSettings: { ...level.obstacleSettings }
    };
  }
}

if (typeof window !== "undefined") {
  window.Levels = Levels;
}