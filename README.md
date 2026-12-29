# Platform Express

A responsive 2D train-station platform game built with HTML, CSS, vanilla JavaScript, and the HTML canvas API. No build step or dependencies are required.

The animated main menu includes Play, Instructions, Settings, and Credits, with a moving train and a toggle for animated scenery. The audio settings provide generated background music, train engine and horn sounds, spoken station announcements, and signal/button tones, each with its own saved volume slider.

The first station is a beginner level with two platform tracks, one junction, one arriving service, and one departing service. Its guided tutorial walks through assigning Platform 2, safely switching J1 red/green, driving the arrival, and watching the departure clear.

The second station raises the challenge with four platforms, four tracks, three junction switches, and two departing services. Signal/switch operations are limited to four successful changes, while occupied platforms and routes can shift as the departures clear. Priority arrivals have platform-specific deadlines, and both departures have strict due times.

The third station, Moonlight Terminal, is an advanced express-dispatch level with four connected tracks, three junctions, two fast express departures, and only three successful signal/switch operations. Each arrival platform has its own deadline, so the longer routes require planning around the express services occupying the junctions. The board prioritizes express and priority services, shows live countdowns and delay risk, and estimates when conflicting trains will clear a platform. Missed deadlines cost points and late services earn half their normal completion reward.

Each station now has its own scenery and railway identity: the City Platform has a warm urban skyline and drifting clouds; Harbor-side Halt has a working dock, water, a moving boat, palms, and timber platforms; Moonlight Terminal has a mountain backdrop, snowy pines, a timber lodge, aurora, and star effects. The track counts, junction geometry, platform finishes, and lamp colors also vary by station, with animated clouds, waves, boat bobbing, aurora, twinkling stars, and flickering lights.

The campaign unlocks one level at a time. Level 1 requires collecting all tickets, safely receiving its train, and waiting for the City departure to clear; Level 2 requires both harbor departures to clear; Level 3 adds the express deadlines. Completion bonuses grow by level, with an additional perfect-clear bonus for finishing without penalties or missed deadlines. Unlocks, completion status, and best per-level scores are saved in the browser.

Pause and resume from the toolbar or with **P** / **Escape**; paused stations freeze the game clock and schedule. Each attempt ends after five penalties and offers a retry or return to the menu. Completing a station opens a level-complete screen with continue, replay, and menu options; finishing the final station opens the campaign victory screen.

Each station also has a distinct train livery and service ID. Drive the arriving train with acceleration and braking, follow its assigned route, and stop at the platform. Automatic braking assistance helps prevent overshooting; red signals and occupied blocks always hold the train.

Moving trains leave softly fading smoke particles, route signals pulse with a red or green glow, and locomotive headlights have a subtle warm shimmer. Station panels and result cards use restrained entrance transitions; system reduced-motion preferences disable those effects.

The canvas includes station-specific platform layouts, parallel tracks, connected junctions, clickable red/green route signals, and block occupancy. Projected occupied-block and train-clearance checks stop unsafe movement before collision. Each new safety hold displays a warning and adds a one-station-minute schedule penalty.

The live service board shows train IDs, destinations, priority, and estimated arrival/departure times. Status and countdowns refresh during play, including arrival delays, departure deadlines, and platform conflicts with the blocking train IDs and estimated clearance. Assign the arriving service to a clear platform from the board; platform routes are calculated through connected junctions, occupied choices are disabled, and route-block checks hold trains safely at red signals when needed.

The live HUD tracks score, elapsed time, train status, completed arrivals/departures, and penalties across all three stations. A valid platform assignment earns 100 points, an on-time arrival earns 250, and an on-time departure earns 150. Late arrivals and departures earn half their normal completion reward. Missed express deadlines, safety holds, rejected occupied-platform assignments, and unsafe signal changes deduct 50 points; safety-related mistakes also add one station minute. Each service reward is granted only once per station in the current play session.

## Run the game

Open `index.html` in a modern browser. For local development, you can also serve this folder with any static web server.

To publish on GitHub Pages, set **Settings → Pages** to deploy from your chosen branch and the repository root. The game uses relative asset paths and requires no build step; Google Fonts are optional and fall back to local sans-serif/monospace fonts when unavailable.

## Project structure

```text
train-station/
├── index.html   # Game layout, HUD, level picker, and controls
├── style.css    # Responsive layout and visual styling
├── script.js    # Canvas rendering, physics, input, and level data
└── README.md
```

## How to play

- Move with **Left/Right Arrow** or **A/D**.
- Jump with **Space**, **Up Arrow**, or **W**.
- Open **Instructions** from the main menu or **Guide** in-game to step through movement, schedules/platform assignment, signals/switches, and driving. The in-game guide pauses play and resumes when closed.
- Assign platforms with the service-board menu and **Assign** button. Keyboard users can Tab to the menu, choose with the arrow keys, then Tab to **Assign** and press Enter.
- Click a canvas signal to toggle it, or focus the canvas and use **[ / ]** to choose a junction and **Enter** to toggle it. Occupied routes remain protected; later levels limit switch operations.
- Accelerate the arriving train by holding **I** or moving the throttle slider.
- Brake with **K** or the brake slider; begin braking before the stopping point for a smooth arrival.
- Sound the train horn with **H** or the **HORN** button. Adjust music, train, announcement, and interface volumes in **Settings**.
- The train follows its assigned route and stops at the platform. Red signals, occupied blocks, and unsafe train clearances prevent movement until the route is safe; each new safety hold adds a station-minute penalty.
- Earn points by assigning a clear platform and completing each arrival/departure schedule. Unsafe movement, signal changes, and occupied-platform mistakes reduce your score and add penalties shown in the HUD.
- On touch screens, use the on-screen arrow buttons.
- Collect all the golden tickets, then reach the train to finish the station.
- Complete each station objective to unlock the next; previously unlocked stations can be replayed with the numbered buttons. Restart the current station with **Restart**.

The three stations have different scenery, layouts, and ticket routes. The canvas keeps a 16:9 game view and scales with the screen.
