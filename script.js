(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const levelTitle = document.getElementById("level-title");
  const ticketCount = document.getElementById("ticket-count");
  const message = document.getElementById("game-message");
  const levelButtons = [...document.querySelectorAll(".level-button")];
  const restartButton = document.getElementById("restart");
  const touchButtons = [...document.querySelectorAll("[data-control]")];
  const mainMenu = document.getElementById("main-menu");
  const menuDialog = document.getElementById("menu-dialog");
  const dialogTitle = document.getElementById("dialog-title");
  const dialogBody = document.getElementById("dialog-body");

  const WIDTH = 960;
  const HEIGHT = 540;
  const FLOOR = 454;
  const PLAYER_W = 28;
  const PLAYER_H = 42;
  const GRAVITY = 0.62;
  const JUMP_SPEED = -12.4;
  const levels = [
    {
      name: "The City Platform",
      sky: "#b9e8e1",
      accent: "#48b49a",
      width: 1420,
      trainX: 1190,
      platforms: [{ x: 230, y: 380, w: 145 }, { x: 465, y: 330, w: 155 }, { x: 720, y: 385, w: 145 }, { x: 935, y: 330, w: 145 }],
      tickets: [[175, 415], [287, 342], [535, 292], [790, 347], [1000, 292], [1130, 415]]
    },
    {
      name: "Harbor-side Halt",
      sky: "#b8dff0",
      accent: "#5c9fc0",
      width: 1540,
      trainX: 1310,
      platforms: [{ x: 175, y: 365, w: 130 }, { x: 390, y: 315, w: 125 }, { x: 610, y: 365, w: 155 }, { x: 865, y: 305, w: 145 }, { x: 1090, y: 360, w: 130 }],
      tickets: [[120, 415], [230, 327], [435, 277], [680, 327], [925, 267], [1150, 322], [1250, 415]]
    },
    {
      name: "Moonlight Terminal",
      sky: "#303e68",
      accent: "#d48fda",
      width: 1660,
      trainX: 1430,
      platforms: [{ x: 200, y: 370, w: 135 }, { x: 420, y: 310, w: 130 }, { x: 645, y: 355, w: 140 }, { x: 875, y: 295, w: 130 }, { x: 1095, y: 350, w: 145 }, { x: 1300, y: 315, w: 110 }],
      tickets: [[135, 415], [260, 332], [465, 272], [700, 317], [925, 257], [1150, 312], [1350, 277], [1390, 415]]
    }
  ];

  const keys = { left: false, right: false, jump: false };
  let levelIndex = 0;
  let level;
  let player;
  let tickets;
  let cameraX = 0;
  let state = "playing";
  let jumpQueued = false;
  let lastTime = 0;
  let elapsed = 0;

  function startLevel(index) {
    levelIndex = index;
    level = levels[index];
    player = { x: 52, y: FLOOR - PLAYER_H, vx: 0, vy: 0, grounded: true, facing: 1 };
    tickets = level.tickets.map(([x, y]) => ({ x, y, collected: false }));
    cameraX = 0;
    state = "playing";
    levelTitle.textContent = level.name;
    message.textContent = "Collect every ticket, then hop aboard!";
    levelButtons.forEach((button, i) => {
      button.classList.toggle("active", i === index);
      button.setAttribute("aria-pressed", String(i === index));
    });
    updateCounter();
  }

  function updateCounter() {
    const collected = tickets.filter(ticket => ticket.collected).length;
    ticketCount.textContent = `${collected} / ${tickets.length}`;
  }

  function setKey(event, pressed) {
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", " ", "a", "d", "w"].includes(key)) event.preventDefault();
    if (key === "arrowleft" || key === "a") keys.left = pressed;
    if (key === "arrowright" || key === "d") keys.right = pressed;
    if (key === "arrowup" || key === "w" || key === " ") {
      if (pressed && !keys.jump) jumpQueued = true;
      keys.jump = pressed;
    }
  }

  window.addEventListener("keydown", event => setKey(event, true));
  window.addEventListener("keyup", event => setKey(event, false));
  window.addEventListener("blur", () => {
    keys.left = keys.right = keys.jump = false;
  });
  restartButton.addEventListener("click", () => startLevel(levelIndex));
  levelButtons.forEach(button => button.addEventListener("click", () => startLevel(Number(button.dataset.level))));

  document.getElementById("play-game").addEventListener("click", () => {
    document.body.classList.remove("menu-open");
    mainMenu.classList.add("is-leaving");
    window.setTimeout(() => mainMenu.classList.add("is-hidden"), 560);
  });

  document.getElementById("back-menu").addEventListener("click", () => {
    keys.left = keys.right = keys.jump = false;
    document.body.classList.add("menu-open");
    mainMenu.classList.remove("is-hidden");
    requestAnimationFrame(() => mainMenu.classList.remove("is-leaving"));
  });

  const menuPanels = {
    instructions: {
      title: "How to play",
      content: `<ul class="instruction-list">
        <li><span>↔</span><div><strong>Move along the platform</strong><br>Use ← / → or A / D.</div></li>
        <li><span>↑</span><div><strong>Hop between platforms</strong><br>Press Space, ↑, or W to jump.</div></li>
        <li><span>✦</span><div><strong>Collect every golden ticket</strong><br>Then head to the train to finish the station.</div></li>
        <li><span>01</span><div><strong>Three stations, one journey</strong><br>Choose a station from the game screen whenever you like.</div></li>
      </ul>`
    },
    settings: {
      title: "A few preferences",
      content: `<div class="settings-list">
        <label class="setting-row"><span><strong>Animated scenery</strong><small>Train, drifting clouds, and twinkling sky</small></span><input id="motion-setting" type="checkbox" checked></label>
        <p>Keyboard and touch controls are both ready to use. Your station progress stays right where you left it when you return to the menu.</p>
      </div>`
    },
    credits: {
      title: "Made for the journey",
      content: `<p class="credits-note">Platform Express is a little original canvas game about taking the scenic route. Built with HTML, CSS, and JavaScript — all aboard, no rush.</p><p>Thank you for playing. May your tickets be shiny and your connections easy.</p>`
    }
  };

  document.querySelectorAll("[data-panel]").forEach(button => {
    button.addEventListener("click", () => {
      const panel = menuPanels[button.dataset.panel];
      dialogTitle.textContent = panel.title;
      dialogBody.innerHTML = panel.content;
      menuDialog.showModal();
      const motionSetting = document.getElementById("motion-setting");
      if (motionSetting) {
        motionSetting.checked = !document.body.classList.contains("motion-off");
        motionSetting.addEventListener("change", () => {
          document.body.classList.toggle("motion-off", !motionSetting.checked);
        });
      }
    });
  });

  document.getElementById("dialog-close").addEventListener("click", () => menuDialog.close());
  menuDialog.addEventListener("click", event => {
    if (event.target === menuDialog) menuDialog.close();
  });

  touchButtons.forEach(button => {
    const control = button.dataset.control;
    const press = event => {
      event.preventDefault();
      if (control === "jump") {
        if (!keys.jump) jumpQueued = true;
        keys.jump = true;
      } else keys[control] = true;
      button.setPointerCapture?.(event.pointerId);
    };
    const release = event => {
      event.preventDefault();
      if (control === "jump") keys.jump = false;
      else keys[control] = false;
    };
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  function update(dt) {
    if (state !== "playing") return;
    const previousBottom = player.y + PLAYER_H;
    const move = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    player.vx = move * 3.3;
    if (move) player.facing = move;
    if (jumpQueued && player.grounded) {
      player.vy = JUMP_SPEED;
      player.grounded = false;
    }
    jumpQueued = false;
    player.x = Math.max(0, Math.min(level.width - PLAYER_W, player.x + player.vx * dt));
    player.vy = Math.min(14, player.vy + GRAVITY * dt);
    player.y += player.vy * dt;
    player.grounded = false;

    const surfaces = [{ x: 0, y: FLOOR, w: level.width }, ...level.platforms];
    for (const platform of surfaces) {
      const overlapsX = player.x + PLAYER_W > platform.x && player.x < platform.x + platform.w;
      const crossedTop = previousBottom <= platform.y && player.y + PLAYER_H >= platform.y;
      if (player.vy >= 0 && overlapsX && crossedTop) {
        player.y = platform.y - PLAYER_H;
        player.vy = 0;
        player.grounded = true;
      }
    }

    for (const ticket of tickets) {
      if (ticket.collected) continue;
      if (Math.abs(player.x + PLAYER_W / 2 - ticket.x) < 25 && Math.abs(player.y + PLAYER_H / 2 - ticket.y) < 31) {
        ticket.collected = true;
        updateCounter();
      }
    }

    const collectedAll = tickets.every(ticket => ticket.collected);
    if (player.x + PLAYER_W >= level.trainX + 25) {
      if (collectedAll) {
        state = "won";
        message.textContent = levelIndex === levels.length - 1 ? "All aboard! You completed every station!" : "All aboard! Choose your next station.";
      } else {
        player.x = level.trainX - PLAYER_W - 4;
        message.textContent = "The train is waiting — find every ticket first!";
      }
    } else if (collectedAll) {
      message.textContent = "Tickets collected! Head right to board the train.";
    } else {
      message.textContent = "Collect every ticket, then hop aboard!";
    }

    cameraX = Math.max(0, Math.min(level.width - WIDTH, player.x - WIDTH * 0.38));
  }

  function roundedRect(x, y, width, height, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  function drawBackground() {
    const night = levelIndex === 2;
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, level.sky);
    sky.addColorStop(1, night ? "#63749a" : "#e4f3e8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    if (night) {
      for (let i = 0; i < 38; i++) {
        const x = (i * 173 + 37) % WIDTH;
        const y = (i * 71 + 25) % 205;
        ctx.fillStyle = i % 4 === 0 ? "#ffe8a6" : "#ffffffb8";
        ctx.beginPath();
        ctx.arc(x, y, i % 5 === 0 ? 2 : 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#fff1bd";
      ctx.beginPath();
      ctx.arc(790, 92, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#303e68";
      ctx.beginPath();
      ctx.arc(803, 82, 27, 0, Math.PI * 2);
      ctx.fill();
    }

    const offset = cameraX * 0.25;
    ctx.fillStyle = night ? "#465879" : "#a5d6c6";
    for (let i = 0; i < 9; i++) {
      const x = ((i * 170 - offset) % (WIDTH + 220)) - 100;
      const h = 70 + (i % 3) * 25;
      roundedRect(x, FLOOR - h - 15, 110, h, 5, night ? "#465879" : (i % 2 ? "#b1d6c8" : "#a2cbbd"));
      for (let wx = x + 13; wx < x + 100; wx += 24) {
        for (let wy = FLOOR - h + 5; wy < FLOOR - 23; wy += 23) {
          ctx.fillStyle = night ? "#f5d992" : "#e7f2dc";
          ctx.globalAlpha = night ? 0.8 : 0.58;
          ctx.fillRect(wx, wy, 9, 10);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Platform sign
    const signX = 32 - cameraX * 0.5;
    roundedRect(signX, 102, 182, 63, 8, "#fffdf2");
    roundedRect(signX + 7, 109, 168, 48, 5, night ? "#313e61" : "#2e6370");
    ctx.fillStyle = night ? "#ffe7ad" : "#e9f5d9";
    ctx.font = "600 12px 'DM Sans', sans-serif";
    ctx.fillText(levelIndex === 0 ? "CITY PLATFORM" : levelIndex === 1 ? "HARBOR LINE" : "MOONLIGHT LINE", signX + 18, 130);
    ctx.font = "10px 'DM Mono', monospace";
    ctx.fillText("NEXT TRAIN  →", signX + 18, 147);
    roundedRect(signX + 18, 165, 7, FLOOR - 165, 3, "#718c88");
    roundedRect(signX + 190, 165, 7, FLOOR - 165, 3, "#718c88");
  }

  function drawStation() {
    const night = levelIndex === 2;
    ctx.fillStyle = night ? "#29364f" : "#554f4b";
    ctx.fillRect(0, FLOOR + 28, level.width, HEIGHT - FLOOR - 28);
    ctx.fillStyle = night ? "#39445b" : "#716a5f";
    for (let x = 0; x < level.width; x += 40) {
      ctx.fillRect(x, FLOOR + 29, 22, HEIGHT - FLOOR - 29);
      ctx.fillStyle = night ? "#657083" : "#8a8171";
      ctx.fillRect(x + 2, FLOOR + 31, 2, HEIGHT - FLOOR - 31);
      ctx.fillStyle = night ? "#39445b" : "#716a5f";
    }

    for (let x = -30; x < level.width + 30; x += 48) {
      ctx.fillStyle = night ? "#c1b9a5" : "#8e8477";
      ctx.fillRect(x, FLOOR + 34, 9, 39);
      ctx.fillStyle = night ? "#e1dac6" : "#b6aa95";
      ctx.fillRect(x + 1, FLOOR + 35, 2, 36);
    }
    for (const railY of [FLOOR + 40, FLOOR + 67]) {
      const rail = ctx.createLinearGradient(0, railY, 0, railY + 6);
      rail.addColorStop(0, night ? "#d4d7d2" : "#dad4c7");
      rail.addColorStop(.45, night ? "#777f87" : "#777b7a");
      rail.addColorStop(1, night ? "#444d5e" : "#535b5c");
      ctx.fillStyle = rail;
      ctx.fillRect(0, railY, level.width, 6);
      ctx.fillStyle = "#ffffff55";
      ctx.fillRect(0, railY, level.width, 1);
    }

    ctx.fillStyle = night ? "#48536a" : "#d3d0c0";
    ctx.fillRect(0, FLOOR, level.width, 29);
    ctx.fillStyle = night ? "#c5a77c" : "#f1d7a1";
    ctx.fillRect(0, FLOOR, level.width, 5);
    ctx.fillStyle = night ? "#907c65" : "#bdad8e";
    for (let x = 0; x < level.width; x += 54) {
      ctx.fillRect(x, FLOOR + 7, 1, 21);
      ctx.fillStyle = night ? "#647087" : "#e0dccd";
      ctx.fillRect(x + 2, FLOOR + 8, 49, 18);
      ctx.fillStyle = night ? "#907c65" : "#bdad8e";
    }
    ctx.fillStyle = night ? "#f0ca82" : "#f4c66d";
    ctx.fillRect(0, FLOOR + 6, level.width, 3);
    for (let x = 8; x < level.width; x += 35) {
      ctx.fillStyle = night ? "#5d6270" : "#c2a979";
      ctx.fillRect(x, FLOOR + 10, 14, 3);
    }

    for (let x = 90; x < level.width - 210; x += 270) {
      roundedRect(x, FLOOR - 20, 72, 10, 4, night ? "#655a56" : "#8d7465");
      roundedRect(x + 5, FLOOR - 31, 62, 15, 5, night ? "#937b68" : "#d5a77e");
      roundedRect(x + 11, FLOOR - 16, 5, 16, 2, "#6f6256");
      roundedRect(x + 57, FLOOR - 16, 5, 16, 2, "#6f6256");
      ctx.fillStyle = night ? "#91a17d" : "#5ba48d";
      ctx.beginPath();
      ctx.arc(x + 34, FLOOR - 39, 8, Math.PI, 0);
      ctx.fill();
    }

    for (const platform of level.platforms) {
      roundedRect(platform.x, platform.y, platform.w, HEIGHT - platform.y, 3, levelIndex === 2 ? "#667189" : "#acb4aa");
      ctx.fillStyle = level.accent;
      ctx.fillRect(platform.x, platform.y, platform.w, 7);
    }

    drawPlatformLights();
    drawSignals();
  }

  function drawTrees() {
    const night = levelIndex === 2;
    for (let x = 145; x < level.width; x += 360) {
      const height = 47 + ((x / 360) % 3) * 8;
      ctx.fillStyle = night ? "#574f61" : "#725d4b";
      ctx.fillRect(x + 15, FLOOR - height + 12, 8, height);
      ctx.fillStyle = night ? "#43566a" : "#5a8b70";
      for (const [ox, oy, radius] of [[0, 0, 20], [18, -10, 22], [34, 1, 18], [15, 12, 20]]) {
        ctx.beginPath();
        ctx.arc(x + ox + 15, FLOOR - height + oy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = night ? "#8d9b8a" : "#a8c68b";
      ctx.globalAlpha = .5;
      ctx.beginPath();
      ctx.arc(x + 9, FLOOR - height - 1, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawStationBuildings() {
    const night = levelIndex === 2;
    for (let x = 300; x < level.width; x += 780) {
      const wall = night ? "#47536b" : "#c6b99f";
      roundedRect(x, 245, 300, 210, 8, wall);
      ctx.fillStyle = night ? "#69758a" : "#e1d3b6";
      ctx.fillRect(x + 9, 254, 282, 5);
      ctx.fillStyle = night ? "#354259" : "#9c8b73";
      ctx.beginPath();
      ctx.moveTo(x - 15, 250);
      ctx.lineTo(x + 35, 211);
      ctx.lineTo(x + 268, 211);
      ctx.lineTo(x + 315, 250);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 5; i++) {
        const wx = x + 24 + i * 53;
        roundedRect(wx, 277, 36, 61, 17, night ? "#f0cf91" : "#738f8a");
        roundedRect(wx + 4, 281, 28, 53, 14, night ? "#8b9a9b" : "#b7d5c7");
        ctx.fillStyle = "#fff4d080";
        ctx.fillRect(wx + 7, 285, 6, 43);
      }

      roundedRect(x + 116, 351, 68, 104, 7, night ? "#323f57" : "#88745d");
      roundedRect(x + 122, 357, 56, 98, 5, night ? "#8b9a9b" : "#9dbab0");
      ctx.fillStyle = night ? "#f1d29a" : "#e9c987";
      ctx.fillRect(x + 147, 358, 3, 96);

      ctx.fillStyle = night ? "#eee0bf" : "#f4e8d0";
      ctx.beginPath();
      ctx.arc(x + 150, 236, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = night ? "#8c735e" : "#8f8067";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + 150, 236, 14, 0, Math.PI * 2);
      ctx.moveTo(x + 150, 236);
      ctx.lineTo(x + 150, 226);
      ctx.moveTo(x + 150, 236);
      ctx.lineTo(x + 158, 240);
      ctx.stroke();
      ctx.fillStyle = night ? "#f3d9a1" : "#556b6b";
      ctx.font = "600 8px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(levelIndex === 0 ? "CENTRAL" : levelIndex === 1 ? "BAY ST." : "NIGHT LINE", x + 150, 268);
      ctx.textAlign = "start";
    }
  }

  function drawPlatformLights() {
    const night = levelIndex === 2;
    for (let x = 375; x < level.width; x += 430) {
      const flicker = .86 + Math.sin(elapsed / 470 + x) * .08;
      if (night) {
        const glow = ctx.createRadialGradient(x + 23, 279, 2, x + 23, 279, 78);
        glow.addColorStop(0, `rgba(255, 223, 157, ${.2 * flicker})`);
        glow.addColorStop(1, "rgba(255, 223, 157, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(x - 55, 205, 160, 155);
      }
      roundedRect(x, 270, 5, FLOOR - 270, 2, night ? "#b1a181" : "#667a7c");
      roundedRect(x - 8, 267, 23, 5, 2, night ? "#b1a181" : "#667a7c");
      roundedRect(x - 12, 263, 31, 8, 4, night ? "#3d4c61" : "#516c70");
      ctx.fillStyle = night ? `rgba(255, 225, 172, ${flicker})` : "#fff3c9";
      ctx.beginPath();
      ctx.ellipse(x + 3, 270, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff88";
      ctx.fillRect(x + 2, 276, 1, FLOOR - 278);
    }
  }

  function drawSignals() {
    for (let x = 570; x < level.width; x += 620) {
      const green = Math.sin(elapsed / 1800 + x) > -.15;
      const activeColor = green ? "#72e0a0" : "#ff746e";
      const glow = ctx.createRadialGradient(x + 5, 363, 1, x + 5, 363, 22);
      glow.addColorStop(0, green ? "#72e0a088" : "#ff746e88");
      glow.addColorStop(1, "#00000000");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 18, 340, 46, 48);
      roundedRect(x, 381, 9, FLOOR - 381, 2, "#45515a");
      roundedRect(x - 6, 345, 21, 45, 5, "#303b45");
      roundedRect(x - 3, 348, 15, 16, 4, green ? "#59494a" : activeColor);
      roundedRect(x - 3, 369, 15, 16, 4, green ? activeColor : "#50484b");
      ctx.fillStyle = "#ffffffa8";
      ctx.fillRect(x, 350, 2, 7);
      ctx.fillRect(x, 371, 2, 7);
      ctx.fillStyle = "#9c8e79";
      ctx.fillRect(x - 3, FLOOR - 2, 16, 2);
    }
  }

  function drawTrain() {
    const x = level.trainX;
    roundedRect(x, 336, 300, 125, 17, levelIndex === 2 ? "#8771b9" : (levelIndex === 1 ? "#3889aa" : "#df745c"));
    roundedRect(x + 18, 350, 260, 15, 7, levelIndex === 2 ? "#a994dc" : "#f4b783");
    for (let i = 0; i < 3; i++) {
      roundedRect(x + 28 + i * 75, 374, 55, 39, 7, "#bde5e2");
      ctx.fillStyle = "#ffffff78";
      ctx.fillRect(x + 36 + i * 75, 379, 17, 26);
    }
    roundedRect(x + 222, 372, 53, 75, 8, levelIndex === 2 ? "#e7d6a0" : "#f4d28e");
    roundedRect(x + 234, 386, 29, 61, 6, "#82c9c4");
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#344d5c";
      ctx.beginPath();
      ctx.arc(x + 52 + i * 69, 459, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#bcc8c5";
      ctx.beginPath();
      ctx.arc(x + 52 + i * 69, 459, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    roundedRect(x + 258, 426, 36, 20, 9, "#ffe9a7");
  }

  function drawTickets() {
    for (const ticket of tickets) {
      if (ticket.collected) continue;
      const bob = Math.sin(elapsed / 220 + ticket.x) * 4;
      ctx.save();
      ctx.translate(ticket.x, ticket.y + bob);
      ctx.fillStyle = "#ffc24c";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff4d2";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#edae36";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✦", 0, 1);
      ctx.restore();
    }
  }

  function drawPlayer() {
    const x = player.x;
    const y = player.y;
    const walk = Math.abs(player.vx) > 0.1 && player.grounded ? Math.sin(elapsed / 55) * 3 : 0;
    ctx.fillStyle = "#263d50";
    ctx.beginPath();
    ctx.ellipse(x + PLAYER_W / 2, y + PLAYER_H + 2, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    roundedRect(x + 4, y + 15, 21, 24, 7, "#3aa98f");
    roundedRect(x + 5, y + 35, 7, 9 + walk, 3, "#344b60");
    roundedRect(x + 17, y + 35, 7, 9 - walk, 3, "#344b60");
    ctx.fillStyle = "#efb98e";
    ctx.beginPath();
    ctx.arc(x + 14, y + 10, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#32495b";
    ctx.beginPath();
    ctx.arc(x + 14, y + 8, 10, Math.PI, Math.PI * 2);
    ctx.fill();
    roundedRect(x + (player.facing > 0 ? 2 : 4), y + 15, 22, 6, 3, "#f1b34d");
    ctx.fillStyle = "#28465b";
    ctx.beginPath();
    ctx.arc(x + 17 + player.facing * 2, y + 10, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawBackground();
    ctx.save();
    ctx.translate(-cameraX, 0);
    drawStationBuildings();
    drawTrees();
    drawStation();
    drawTrain();
    drawTickets();
    drawPlayer();
    ctx.restore();
    if (state === "won") {
      ctx.fillStyle = "#132b3b99";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      roundedRect(250, 190, 460, 145, 18, "#fffdf4");
      ctx.textAlign = "center";
      ctx.fillStyle = "#203d51";
      ctx.font = "800 27px 'DM Sans', sans-serif";
      ctx.fillText(levelIndex === levels.length - 1 ? "Journey complete!" : "All aboard!", WIDTH / 2, 244);
      ctx.fillStyle = "#66808c";
      ctx.font = "14px 'DM Sans', sans-serif";
      ctx.fillText(levelIndex === levels.length - 1 ? "You made every connection." : "Choose another station below to keep playing.", WIDTH / 2, 278);
      ctx.textAlign = "start";
    }
  }

  function frame(time) {
    const dt = Math.min(2, (time - (lastTime || time)) / 16.67);
    lastTime = time;
    elapsed = time;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  startLevel(0);
  requestAnimationFrame(frame);
})();
