# G0759: Ceramic Micrometer

## About

Ceramic Micrometer is a 2D browser game with a pottery-kiln theme. The responsive
Canvas scene features tiled kiln chambers, pottery, glowing lights, an
adjustable micrometer bridge, and a glossy ceramic marble.
The marble's roll follows its movement speed and direction, with a quiet idle
motion, a brief landing squash and bounce, a few short-lived landing particles,
and animated glaze reflections.

The HUD shows the countdown in MM:SS, warns at 20 seconds, and intensifies its
visual warning at 10 seconds. It also shows calibration status and animated
score changes. A correctly calibrated bridge glows green, while level starts
and success or failure screens use brief transition effects.

The main menu offers Play, Level Selection, Instructions, and Sound Settings.
Level 2 unlocks after completing Level 1; that unlock and the best score are
saved in browser local storage.

### Level 1

Calibrate the bridge to 7.5 mm with Q/E, PLUS/MINUS, or by dragging the dial.
When the indicator turns green, roll to the destination with the arrow keys or
A/D. The 120-second countdown starts with the game. Pause or resume with the
on-screen button, P, or Escape. On touch devices, use the on-screen movement and
calibration controls.

### Level 2

Calibrate the longer bridge precisely to 9.0 mm, then reach the destination
before the 90-second timer expires. Moving thermal cracks cycle through amber
pre-warning, bright active, and cooling phases; the charging alert gives about
three seconds to jump with Space or the touch JUMP button, or wait for a safe
interval. Drifting, gently breathing fog and heat shimmer add atmosphere without
covering the marble, bridge, or target. Pause or resume with the on-screen
button, P, or Escape. Reach the destination to earn a score based on your
remaining time.

## Controls and tutorial

The How to Play screen explains the objective, keyboard and touch controls,
bridge alignment, and Level 2 hazards. Move with the Arrow keys or A/D; adjust
with PLUS/MINUS or +/-, or use Q/E and the dial. Press P or Escape to pause.
On touch screens, hold LEFT/RIGHT and tap PLUS/MINUS or PAUSE.

The in-game guide updates as Level 1 progresses from calibration to crossing.
Dismiss it at any time and choose Replay tutorial to show the current hint
again. In Level 2, amber warnings signal a charging crack; move clear or jump
before it activates. Fog dims the target indicator, but the HUD reading remains
visible.

Short sound effects are synthesized with the Web Audio API for rolling, jumping,
micrometer adjustments, calibration, bridge crossing, score awards, hazards,
and level outcomes. Use the SOUND ON/OFF button above the game scene to mute or
restore audio. Audio starts only after a player interaction, as required by
browser autoplay policies.

Background music is generated with the Web Audio API: Level 1 uses a calm,
slower melody and Level 2 a faster arrangement. MUSIC ON/OFF and the volume
slider control music independently from sound effects. Music pauses with the
game and stops when a level ends. On very narrow portrait and short landscape
screens, the in-game volume slider is tucked away to keep the canvas controls
clear; it remains available from Sound Settings.

## Scoring

Earn 100 points for calibration and 200 for crossing safely. Level completion
adds 50 points in Level 1 or 150 in Level 2, plus 2 points per remaining
second. A thermal crack costs 50 points; the score never drops below zero.
Scores carry from Level 1 into Level 2, and the highest score is saved in
browser local storage.

On phones and tablets, a dedicated touch panel provides large movement,
calibration, pause, and restart controls. It adapts to portrait and landscape
layouts and respects safe-area insets; keyboard and dial controls remain
available on desktop.

## Game states

Pause with the on-screen button, P, or Escape. The timer, marble, thermal
cracks, and drifting fog freeze; resume continues from the paused state.
Restart resets the current level's timer, calibration, marble, and hazards
without clearing the current run's score or saved high score. Starting a new
game from the main menu resets the current score but preserves the high score.

After Level 1, choose Next Level, Play Again, or Main Menu. Completing Level 2
shows the final victory screen with Play Again and Main Menu options. A Game Over
screen shows the reason and final score, with Retry Level and Main Menu actions.

## Technologies

- HTML5
- CSS3
- JavaScript
- HTML Canvas API

## Run locally

This is a static site: no build step, package installation, or external
dependencies are required. From the repository root, either open `index.html`
in a modern browser or start a local web server:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`. Complete Level 1 to unlock Level 2.

## Repository

Source code: [ritikamuthu/ceramic-micrometer](https://github.com/ritikamuthu/ceramic-micrometer)

The GitHub Pages entry point is `index.html` in the repository root. Styles and
JavaScript are loaded with relative paths, so they also work from the
repository's GitHub Pages URL.

## Deploy to GitHub Pages

1. Push the project files, including the root `index.html`, to the `main`
   branch of `ritikamuthu/ceramic-micrometer`.
2. In GitHub, open the repository and go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch** as the
   source.
4. Choose branch **main** and folder **/(root)**, then select **Save**.
5. Wait for the Pages deployment to finish. The site will be available at
   [https://ritikamuthu.github.io/ceramic-micrometer/](https://ritikamuthu.github.io/ceramic-micrometer/).

No repository settings are changed by this project; configure Pages in GitHub
when you are ready to publish.