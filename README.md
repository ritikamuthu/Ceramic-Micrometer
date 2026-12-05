# G0759: Ceramic Micrometer

## About

Ceramic Micrometer is a 2D browser game with a pottery-kiln theme. The responsive
Canvas scene features tiled kiln chambers, pottery, glowing lights, an
adjustable micrometer bridge, and a glossy ceramic marble.

The HUD shows the countdown in MM:SS, warns at 20 seconds, and intensifies its
visual warning at 10 seconds. It also shows calibration status and animated
score changes. A correctly calibrated bridge glows green, while level starts
and success or failure screens use brief transition effects.

### Level 1

Calibrate the bridge to 7.5 mm with Q/E, PLUS/MINUS, or by dragging the dial.
When the indicator turns green, roll to the destination with the arrow keys or
A/D. The 120-second countdown starts with the game. Pause or resume with the
on-screen button or P. On touch devices, use the on-screen movement and
calibration controls.

### Level 2

Calibrate the longer bridge precisely to 9.0 mm, then reach the destination
before the 90-second timer expires. Watch for moving thermal cracks and amber
warnings; press Space to jump over the cracks. Drifting fog gradually obscures
the target indicator, while the numeric calibration reading remains visible in
the HUD. Pause or resume with the on-screen button or P. Reach the destination
to earn a score based on your remaining time.

## Scoring

Earn 100 points for calibration and 200 for crossing safely. Level completion
adds 50 points in Level 1 or 150 in Level 2, plus 10 points per remaining
second. A thermal crack costs 50 points; the score never drops below zero.
Scores carry from Level 1 into Level 2, and the highest score is saved in
browser local storage.

On phones and tablets, a dedicated touch panel provides large movement,
calibration, and pause controls. It adapts to portrait and landscape layouts
and respects safe-area insets; keyboard and dial controls remain available on
desktop.

## Technologies

- HTML5
- CSS3
- JavaScript
- HTML Canvas API

## Run locally

Open `index.html` in a modern web browser. No build step or external
dependencies are required. Complete Level 1 to unlock Level 2.