# Platform Express

A responsive 2D train-station platform game built with HTML, CSS, vanilla JavaScript, and the HTML canvas API. No build step or dependencies are required.

The animated main menu includes Play, Instructions, Settings, and Credits, with a moving train and a toggle for animated scenery.

Each station also has a distinct train livery and service ID. Drive the arriving train with acceleration and braking, follow its assigned route, and stop at the platform. Automatic braking assistance helps prevent overshooting; red signals and occupied blocks always hold the train.

The canvas includes three signposted platforms, parallel tracks, connected junctions, clickable red/green route signals, and block occupancy. Projected occupied-block and train-clearance checks stop unsafe movement before collision. Each new safety hold displays a warning and adds a one-station-minute schedule penalty.

The live service board shows train IDs, destinations, and estimated arrival/departure times. Assign the arriving service to a clear platform from the board; platform routes are calculated through connected junctions, occupied choices are disabled, and route-block checks hold trains safely at red signals when needed.

## Run the game

Open `index.html` in a modern browser. For local development, you can also serve this folder with any static web server.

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
- Accelerate the arriving train by holding **I** or moving the throttle slider.
- Brake with **K** or the brake slider; begin braking before the stopping point for a smooth arrival.
- The train follows its assigned route and stops at the platform. Red signals, occupied blocks, and unsafe train clearances prevent movement until the route is safe; each new safety hold adds a station-minute penalty.
- On touch screens, use the on-screen arrow buttons.
- Collect all the golden tickets, then reach the train to finish the station.
- Choose any of the three stations with the numbered buttons. Restart the current station with **Restart**.

The three stations have different scenery, layouts, and ticket routes. The canvas keeps a 16:9 game view and scales with the screen.
