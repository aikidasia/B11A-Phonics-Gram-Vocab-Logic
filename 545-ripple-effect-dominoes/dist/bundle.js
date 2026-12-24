(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-5yN2Yt/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-5yN2Yt/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      title: "The Water Cycle",
      category: "Science",
      prompt: "Trace how sunshine turns ocean water into garden rain!",
      trigger: {
        id: "l1_trigger",
        label: "Sun heats ocean water",
        icon: "sun_ocean"
      },
      solution: [
        {
          id: "l1_s1",
          label: "Water evaporates into vapor",
          icon: "vapor"
        },
        {
          id: "l1_s2",
          label: "Vapor cools into clouds",
          icon: "clouds"
        },
        {
          id: "l1_s3",
          label: "Rain falls on the garden",
          icon: "rain_garden"
        }
      ],
      redHerrings: [],
      summary: "Solar heat makes ocean water evaporate, rise and cool into clouds, and fall back down as rain!"
    },
    {
      id: 2,
      title: "Cookie Baking Mix-Up",
      category: "Story",
      prompt: "Follow the kitchen chain reaction from one tiny mistake!",
      trigger: {
        id: "l2_trigger",
        label: "Forgot to set the timer",
        icon: "timer"
      },
      solution: [
        {
          id: "l2_s1",
          label: "Cookies bake way too long",
          icon: "cookies_oven"
        },
        {
          id: "l2_s2",
          label: "Smoke alarm starts beeping",
          icon: "smoke_alarm"
        },
        {
          id: "l2_s3",
          label: "Everyone opens the windows",
          icon: "open_window"
        }
      ],
      redHerrings: [],
      summary: "Forgetting the timer caused overbaked cookies, which set off the smoke alarm and sent everyone rushing to air out the kitchen!"
    },
    {
      id: 3,
      title: "Bees & Apple Blossoms",
      category: "Science",
      prompt: "Watch out for coincidences! Only true causes grow apples.",
      trigger: {
        id: "l3_trigger",
        label: "Spring flowers bloom",
        icon: "flower"
      },
      solution: [
        {
          id: "l3_s1",
          label: "Bees visit to sip nectar",
          icon: "bee"
        },
        {
          id: "l3_s2",
          label: "Pollen sticks to bee legs",
          icon: "pollen"
        },
        {
          id: "l3_s3",
          label: "Flowers grow into apples",
          icon: "apple"
        }
      ],
      redHerrings: [
        {
          id: "l3_rh1",
          label: "A cloud passes overhead",
          icon: "passing_cloud",
          isRedHerring: true,
          redHerringReason: "Coincidence! A cloud drifting by happened on the same spring day, but it didn\u2019t bring bees or pollinate the flowers."
        },
        {
          id: "l3_rh2",
          label: "A squirrel climbs a tree",
          icon: "squirrel",
          isRedHerring: true,
          redHerringReason: "Coincidence! Squirrels live near orchards, but climbing a branch doesn\u2019t carry pollen between flowers."
        }
      ],
      summary: "Blooming flowers attract bees for nectar; pollen sticks to their legs and pollinates blossoms so they can grow into apples!"
    },
    {
      id: 4,
      title: "Rain on the Bare Hill",
      category: "Science",
      prompt: "Link how erosion changes a stream\u2014leave coincidences behind!",
      trigger: {
        id: "l4_trigger",
        label: "Heavy rain hits bare hill",
        icon: "rain_hill"
      },
      solution: [
        {
          id: "l4_s1",
          label: "Loose soil washes down",
          icon: "wash_soil"
        },
        {
          id: "l4_s2",
          label: "Stream water turns muddy",
          icon: "muddy_stream"
        },
        {
          id: "l4_s3",
          label: "Fish swim to clear pools",
          icon: "fish"
        }
      ],
      redHerrings: [
        {
          id: "l4_rh1",
          label: "A frog croaks on a log",
          icon: "frog",
          isRedHerring: true,
          redHerringReason: "Coincidence! Frogs love rainy days, but croaking on a log didn\u2019t wash soil into the water."
        },
        {
          id: "l4_rh2",
          label: "Hiker puts on yellow coat",
          icon: "raincoat",
          isRedHerring: true,
          redHerringReason: "Coincidence! A hiker wearing a raincoat happens during rain, but it doesn\u2019t cause the stream to turn muddy."
        }
      ],
      summary: "Heavy rain washes loose soil off a bare hill into the stream, muddying the water so fish move to clearer pools."
    },
    {
      id: 5,
      title: "The Cobblestone Road",
      category: "History",
      prompt: "See how a muddy problem sparked a clever town invention!",
      trigger: {
        id: "l5_trigger",
        label: "Heavy rain floods road",
        icon: "flood_road"
      },
      solution: [
        {
          id: "l5_s1",
          label: "Wagons get stuck in mud",
          icon: "stuck_wagon"
        },
        {
          id: "l5_s2",
          label: "Town lays down flat stones",
          icon: "flat_stones"
        },
        {
          id: "l5_s3",
          label: "Carts roll smooth to market",
          icon: "market_cart"
        }
      ],
      redHerrings: [
        {
          id: "l5_rh1",
          label: "Town clock strikes noon",
          icon: "town_clock",
          isRedHerring: true,
          redHerringReason: "Coincidence! The clock strikes noon every day\u2014whether the road is muddy or paved with stones."
        },
        {
          id: "l5_rh2",
          label: "Bakers sell warm bread",
          icon: "warm_bread",
          isRedHerring: true,
          redHerringReason: "Coincidence! Bakers work at the market, but selling bread didn\u2019t pull wagons out of mud or pave the road."
        }
      ],
      summary: "Flooded roads trapped wagons in mud, inspiring townspeople to pave the road with flat stones so carts could roll smoothly!"
    },
    {
      id: 6,
      title: "Workshop Garden Machine",
      category: "Science",
      prompt: "Grand Finale! Wire a 4-step Rube-Goldberg garden contraption.",
      trigger: {
        id: "l6_trigger",
        label: "Marble rolls down ramp",
        icon: "marble_ramp"
      },
      solution: [
        {
          id: "l6_s1",
          label: "Marble bumps brass lever",
          icon: "lever"
        },
        {
          id: "l6_s2",
          label: "Lever tips watering can",
          icon: "watering_can"
        },
        {
          id: "l6_s3",
          label: "Water pours on dry seeds",
          icon: "water_seeds"
        },
        {
          id: "l6_s4",
          label: "Green sprouts pop up",
          icon: "sprouts"
        }
      ],
      redHerrings: [
        {
          id: "l6_rh1",
          label: "A cat naps by the window",
          icon: "nap_cat",
          isRedHerring: true,
          redHerringReason: "Coincidence! The sleepy cat is just watching nearby\u2014napping doesn\u2019t tip the lever or water the seeds."
        },
        {
          id: "l6_rh2",
          label: "Bell rings down the street",
          icon: "street_bell",
          isRedHerring: true,
          redHerringReason: "Coincidence! Hearing a distant street bell happened at the same time, but it didn\u2019t move any part of our machine."
        }
      ],
      summary: "Rolling energy bumped the lever, tipped the watering can, soaked the seeds, and helped green sprouts grow!"
    }
  ];
  function getAllDockCards(level) {
    return [...level.solution, ...level.redHerrings];
  }
  function findCardById(level, id) {
    if (level.trigger.id === id) return level.trigger;
    return getAllDockCards(level).find((c) => c.id === id);
  }
  function evaluateChain(level, placedIds) {
    for (let i = 0; i < level.solution.length; i++) {
      const placedId = placedIds[i];
      const expected = level.solution[i];
      const prevLabel = i === 0 ? level.trigger.label : level.solution[i - 1].label;
      if (!placedId) {
        return {
          ok: false,
          stallSlotIndex: i,
          stallTag: "Empty Slot",
          stallTitle: "\u{1F4A8} Track Gap!",
          stallReason: `Slot ${i + 1} is empty! Place the domino caused by "${prevLabel}".`,
          validSlotCount: i
        };
      }
      if (placedId === expected.id) {
        continue;
      }
      const placedCard = findCardById(level, placedId);
      if (!placedCard) {
        return {
          ok: false,
          stallSlotIndex: i,
          stallTag: "Broken Link",
          stallTitle: "\u{1F4A8} Chain Stalled!",
          stallReason: `"${prevLabel}" doesn't directly cause that step. Try another tile!`,
          validSlotCount: i
        };
      }
      if (placedCard.isRedHerring) {
        return {
          ok: false,
          stallSlotIndex: i,
          stallTag: "Coincidence!",
          stallTitle: "\u{1F4A8} Not a True Cause!",
          stallReason: placedCard.redHerringReason || `"${placedCard.label}" happened around the same time, but it didn't cause the next step! Move it back to the tray.`,
          validSlotCount: i
        };
      }
      const trueIndex = level.solution.findIndex((s) => s.id === placedId);
      if (trueIndex > i) {
        return {
          ok: false,
          stallSlotIndex: i,
          stallTag: "Skipped Step",
          stallTitle: "\u{1F4A8} Missing Middle Step!",
          stallReason: `"${prevLabel}" doesn't jump straight to "${placedCard.label}". Something needs to happen in between first!`,
          validSlotCount: i
        };
      }
      return {
        ok: false,
        stallSlotIndex: i,
        stallTag: "Out of Order",
        stallTitle: "\u{1F4A8} Cause & Effect Swapped!",
        stallReason: `Check the order! "${placedCard.label}" happens earlier in the chain, not after "${prevLabel}".`,
        validSlotCount: i
      };
    }
    return {
      ok: true,
      stallSlotIndex: -1,
      stallTag: "Complete",
      stallTitle: "\u{1F514} Chain Complete!",
      stallReason: level.summary,
      validSlotCount: level.solution.length
    };
  }

  // src/scenes/TabletopScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/icons.ts
  var ICON_SIZE = 128;
  function drawCircle(ctx, x, y, r, fill, stroke = "#2c1a0e", lw = 4) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }
  function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke = "#2c1a0e", lw = 4) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }
  function drawCloud(ctx, cx, cy, scale, fill) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.arc(-22, 6, 18, 0, Math.PI * 2);
    ctx.arc(0, -6, 23, 0, Math.PI * 2);
    ctx.arc(24, 5, 17, 0, Math.PI * 2);
    ctx.rect(-22, 2, 46, 22);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "#2c1a0e";
    ctx.lineWidth = 4 / scale;
    ctx.beginPath();
    ctx.arc(-22, 6, 18, Math.PI * 0.5, Math.PI * 1.65);
    ctx.arc(0, -6, 23, Math.PI * 1.05, Math.PI * 1.95);
    ctx.arc(24, 5, 17, Math.PI * 1.35, Math.PI * 0.5);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  function renderIcon(ctx, id) {
    ctx.clearRect(0, 0, ICON_SIZE, ICON_SIZE);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    drawCircle(ctx, 64, 64, 56, "#f4e7c6", "#c69a47", 4);
    switch (id) {
      case "sun_ocean": {
        ctx.strokeStyle = "#e58e1a";
        ctx.lineWidth = 5;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(64 + Math.cos(a) * 24, 42 + Math.sin(a) * 24);
          ctx.lineTo(64 + Math.cos(a) * 33, 42 + Math.sin(a) * 33);
          ctx.stroke();
        }
        drawCircle(ctx, 64, 42, 18, "#ffd23f", "#2c1a0e", 4);
        ctx.beginPath();
        ctx.moveTo(22, 82);
        ctx.quadraticCurveTo(36, 70, 50, 82);
        ctx.quadraticCurveTo(64, 94, 78, 82);
        ctx.quadraticCurveTo(92, 70, 106, 82);
        ctx.lineTo(106, 102);
        ctx.lineTo(22, 102);
        ctx.closePath();
        ctx.fillStyle = "#2b95d6";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        break;
      }
      case "vapor": {
        ctx.beginPath();
        ctx.ellipse(64, 96, 36, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#38a3e0";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        for (const ox of [42, 64, 86]) {
          ctx.beginPath();
          ctx.moveTo(ox, 84);
          ctx.bezierCurveTo(ox - 10, 68, ox + 10, 54, ox, 34);
          ctx.strokeStyle = "#4aa8c9";
          ctx.lineWidth = 6;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ox - 7, 42);
          ctx.lineTo(ox, 30);
          ctx.lineTo(ox + 7, 42);
          ctx.strokeStyle = "#2c1a0e";
          ctx.lineWidth = 4;
          ctx.stroke();
        }
        break;
      }
      case "clouds": {
        drawCloud(ctx, 56, 54, 0.95, "#d9eef7");
        drawCloud(ctx, 74, 74, 0.85, "#ffffff");
        break;
      }
      case "rain_garden": {
        drawCloud(ctx, 64, 38, 0.8, "#9ec4d9");
        ctx.strokeStyle = "#2b88c9";
        ctx.lineWidth = 4.5;
        for (const rx of [44, 64, 84]) {
          ctx.beginPath();
          ctx.moveTo(rx, 60);
          ctx.lineTo(rx - 4, 74);
          ctx.stroke();
        }
        ctx.strokeStyle = "#2b8a3e";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(64, 104);
        ctx.lineTo(64, 82);
        ctx.stroke();
        ctx.fillStyle = "#51cf66";
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(54, 86, 10, 6, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(74, 86, 10, 6, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "timer": {
        drawCircle(ctx, 64, 66, 32, "#fff8e8", "#2c1a0e", 4.5);
        drawRoundedRect(ctx, 54, 24, 20, 10, 4, "#d9483b");
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(64, 66);
        ctx.lineTo(64, 46);
        ctx.moveTo(64, 66);
        ctx.lineTo(80, 66);
        ctx.stroke();
        drawCircle(ctx, 90, 90, 16, "#d9483b", "#2c1a0e", 3.5);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(83, 83);
        ctx.lineTo(97, 97);
        ctx.moveTo(97, 83);
        ctx.lineTo(83, 97);
        ctx.stroke();
        break;
      }
      case "cookies_oven": {
        drawRoundedRect(ctx, 26, 36, 76, 62, 10, "#cf6a3a");
        drawRoundedRect(ctx, 36, 52, 56, 36, 6, "#3b2416");
        drawRoundedRect(ctx, 40, 56, 48, 28, 4, "#ff922b", "#2c1a0e", 2.5);
        drawCircle(ctx, 54, 72, 7, "#4a2b18", "#2c1a0e", 2);
        drawCircle(ctx, 74, 72, 7, "#4a2b18", "#2c1a0e", 2);
        ctx.strokeStyle = "#777";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(56, 34);
        ctx.quadraticCurveTo(48, 24, 58, 18);
        ctx.moveTo(74, 34);
        ctx.quadraticCurveTo(82, 24, 72, 18);
        ctx.stroke();
        break;
      }
      case "smoke_alarm": {
        drawCircle(ctx, 64, 64, 28, "#f1f3f5", "#2c1a0e", 4.5);
        drawCircle(ctx, 64, 64, 10, "#e03131", "#2c1a0e", 3);
        ctx.strokeStyle = "#e03131";
        ctx.lineWidth = 4.5;
        for (const r of [38, 47]) {
          ctx.beginPath();
          ctx.arc(64, 64, r, -0.5, 0.5);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(64, 64, r, Math.PI - 0.5, Math.PI + 0.5);
          ctx.stroke();
        }
        break;
      }
      case "open_window": {
        drawRoundedRect(ctx, 30, 28, 68, 70, 6, "#8ce0ff");
        drawRoundedRect(ctx, 20, 28, 18, 70, 4, "#b86b35");
        drawRoundedRect(ctx, 90, 28, 18, 70, 4, "#b86b35");
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(42, 52);
        ctx.quadraticCurveTo(64, 42, 82, 52);
        ctx.moveTo(42, 72);
        ctx.quadraticCurveTo(64, 62, 82, 72);
        ctx.stroke();
        break;
      }
      case "flower": {
        ctx.strokeStyle = "#2f9e44";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(64, 68);
        ctx.lineTo(64, 104);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          drawCircle(ctx, 64 + Math.cos(a) * 20, 52 + Math.sin(a) * 20, 13, "#ff6b9d", "#2c1a0e", 3.5);
        }
        drawCircle(ctx, 64, 52, 13, "#ffd43b", "#2c1a0e", 3.5);
        break;
      }
      case "bee": {
        ctx.fillStyle = "#e7f5ff";
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(54, 44, 14, 10, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(72, 44, 14, 10, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(64, 68, 28, 20, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#fcc419";
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#2c1a0e";
        ctx.fillRect(54, 50, 7, 36);
        ctx.fillRect(68, 50, 7, 36);
        drawCircle(ctx, 46, 64, 3.5, "#2c1a0e", "#2c1a0e", 0);
        break;
      }
      case "pollen": {
        drawCircle(ctx, 64, 64, 16, "#ffd43b", "#2c1a0e", 3.5);
        drawCircle(ctx, 40, 54, 11, "#fab005", "#2c1a0e", 3);
        drawCircle(ctx, 88, 56, 12, "#ffe066", "#2c1a0e", 3);
        drawCircle(ctx, 50, 86, 10, "#ffe066", "#2c1a0e", 3);
        drawCircle(ctx, 80, 84, 11, "#fab005", "#2c1a0e", 3);
        drawCircle(ctx, 64, 38, 9, "#fff3bf", "#2c1a0e", 2.5);
        break;
      }
      case "apple": {
        ctx.beginPath();
        ctx.arc(54, 70, 24, 0, Math.PI * 2);
        ctx.arc(74, 70, 24, 0, Math.PI * 2);
        ctx.fillStyle = "#e03131";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(64, 48);
        ctx.bezierCurveTo(44, 38, 26, 56, 36, 84);
        ctx.bezierCurveTo(44, 102, 58, 98, 64, 92);
        ctx.bezierCurveTo(70, 98, 84, 102, 92, 84);
        ctx.bezierCurveTo(102, 56, 84, 38, 64, 48);
        ctx.fillStyle = "#e03131";
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#5c341d";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(64, 48);
        ctx.lineTo(66, 30);
        ctx.stroke();
        ctx.fillStyle = "#40c057";
        ctx.beginPath();
        ctx.ellipse(78, 36, 11, 6, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 3;
        ctx.stroke();
        break;
      }
      case "passing_cloud": {
        drawCloud(ctx, 64, 62, 1.05, "#e9ecef");
        ctx.strokeStyle = "#868e96";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(20, 56);
        ctx.lineTo(34, 56);
        ctx.moveTo(16, 68);
        ctx.lineTo(30, 68);
        ctx.stroke();
        break;
      }
      case "squirrel": {
        ctx.beginPath();
        ctx.ellipse(82, 58, 18, 28, 0.35, 0, Math.PI * 2);
        ctx.fillStyle = "#b85d28";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        drawCircle(ctx, 56, 76, 18, "#cf7038", "#2c1a0e", 4);
        drawCircle(ctx, 52, 48, 14, "#cf7038", "#2c1a0e", 4);
        drawCircle(ctx, 47, 45, 3, "#2c1a0e", "#2c1a0e", 0);
        break;
      }
      case "rain_hill": {
        ctx.beginPath();
        ctx.moveTo(20, 100);
        ctx.quadraticCurveTo(64, 46, 108, 100);
        ctx.closePath();
        ctx.fillStyle = "#a86b3c";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        drawCloud(ctx, 64, 34, 0.72, "#829ab1");
        ctx.strokeStyle = "#1c7ed6";
        ctx.lineWidth = 4;
        for (const rx of [42, 56, 70, 84]) {
          ctx.beginPath();
          ctx.moveTo(rx, 50);
          ctx.lineTo(rx - 5, 66);
          ctx.stroke();
        }
        break;
      }
      case "wash_soil": {
        ctx.beginPath();
        ctx.moveTo(22, 40);
        ctx.lineTo(104, 92);
        ctx.lineTo(22, 96);
        ctx.closePath();
        ctx.fillStyle = "#9c5c2b";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        drawCircle(ctx, 68, 56, 8, "#7a441d", "#2c1a0e", 3);
        drawCircle(ctx, 84, 68, 9, "#7a441d", "#2c1a0e", 3);
        drawCircle(ctx, 94, 82, 7, "#4dabf7", "#2c1a0e", 3);
        break;
      }
      case "muddy_stream": {
        ctx.beginPath();
        ctx.moveTo(20, 62);
        ctx.quadraticCurveTo(44, 48, 64, 62);
        ctx.quadraticCurveTo(84, 76, 108, 62);
        ctx.lineTo(108, 92);
        ctx.quadraticCurveTo(84, 106, 64, 92);
        ctx.quadraticCurveTo(44, 78, 20, 92);
        ctx.closePath();
        ctx.fillStyle = "#9c6631";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = "#d4a373";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(36, 74);
        ctx.lineTo(56, 74);
        ctx.moveTo(68, 82);
        ctx.lineTo(90, 82);
        ctx.stroke();
        break;
      }
      case "fish": {
        ctx.beginPath();
        ctx.ellipse(64, 64, 40, 28, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#a5d8ff";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(78, 64);
        ctx.lineTo(98, 48);
        ctx.lineTo(98, 80);
        ctx.closePath();
        ctx.fillStyle = "#ff922b";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(58, 64, 24, 16, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#ff922b";
        ctx.fill();
        ctx.stroke();
        drawCircle(ctx, 46, 60, 3.5, "#2c1a0e", "#2c1a0e", 0);
        break;
      }
      case "frog": {
        drawCircle(ctx, 50, 46, 10, "#51cf66", "#2c1a0e", 3.5);
        drawCircle(ctx, 78, 46, 10, "#51cf66", "#2c1a0e", 3.5);
        drawCircle(ctx, 50, 46, 4, "#2c1a0e", "#2c1a0e", 0);
        drawCircle(ctx, 78, 46, 4, "#2c1a0e", "#2c1a0e", 0);
        ctx.beginPath();
        ctx.ellipse(64, 72, 28, 22, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#40c057";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        break;
      }
      case "raincoat": {
        drawCircle(ctx, 64, 42, 16, "#ffd43b", "#2c1a0e", 4);
        ctx.beginPath();
        ctx.moveTo(46, 54);
        ctx.lineTo(82, 54);
        ctx.lineTo(92, 98);
        ctx.lineTo(36, 98);
        ctx.closePath();
        ctx.fillStyle = "#ffd43b";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(64, 54);
        ctx.lineTo(64, 98);
        ctx.stroke();
        break;
      }
      case "flood_road": {
        ctx.beginPath();
        ctx.moveTo(42, 30);
        ctx.lineTo(86, 30);
        ctx.lineTo(106, 98);
        ctx.lineTo(22, 98);
        ctx.closePath();
        ctx.fillStyle = "#8b5e3c";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(64, 76, 34, 14, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#339af0";
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "stuck_wagon": {
        ctx.save();
        ctx.translate(64, 62);
        ctx.rotate(-0.18);
        drawRoundedRect(ctx, -30, -20, 60, 28, 6, "#c97a3b");
        drawCircle(ctx, -18, 12, 12, "#7c4a2a", "#2c1a0e", 4);
        drawCircle(ctx, 18, 12, 12, "#7c4a2a", "#2c1a0e", 4);
        ctx.restore();
        ctx.beginPath();
        ctx.ellipse(64, 90, 38, 12, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#6e4220";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        break;
      }
      case "flat_stones": {
        drawRoundedRect(ctx, 26, 44, 34, 22, 8, "#adb5bd");
        drawRoundedRect(ctx, 64, 44, 38, 22, 8, "#ced4da");
        drawRoundedRect(ctx, 22, 70, 42, 22, 8, "#ced4da");
        drawRoundedRect(ctx, 68, 70, 36, 22, 8, "#868e96");
        break;
      }
      case "market_cart": {
        drawRoundedRect(ctx, 34, 40, 58, 30, 6, "#e09145");
        drawCircle(ctx, 48, 78, 13, "#7c4a2a", "#2c1a0e", 4);
        drawCircle(ctx, 78, 78, 13, "#7c4a2a", "#2c1a0e", 4);
        ctx.strokeStyle = "#2f9e44";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(22, 94);
        ctx.lineTo(106, 94);
        ctx.stroke();
        break;
      }
      case "town_clock": {
        drawCircle(ctx, 64, 64, 34, "#fff4d6", "#875b14", 6);
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(64, 64);
        ctx.lineTo(64, 38);
        ctx.moveTo(64, 64);
        ctx.lineTo(64, 44);
        ctx.stroke();
        break;
      }
      case "warm_bread": {
        ctx.beginPath();
        ctx.ellipse(64, 70, 36, 22, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#e09f3e";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = "#9c5c1a";
        ctx.lineWidth = 4;
        for (const ox of [48, 64, 80]) {
          ctx.beginPath();
          ctx.moveTo(ox - 5, 58);
          ctx.lineTo(ox + 5, 68);
          ctx.stroke();
        }
        break;
      }
      case "marble_ramp": {
        ctx.beginPath();
        ctx.moveTo(22, 42);
        ctx.lineTo(104, 88);
        ctx.lineTo(104, 100);
        ctx.lineTo(22, 56);
        ctx.closePath();
        ctx.fillStyle = "#b56e35";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        drawCircle(ctx, 56, 46, 15, "#339af0", "#2c1a0e", 4);
        drawCircle(ctx, 51, 41, 4, "#ffffff", "#ffffff", 0);
        break;
      }
      case "lever": {
        ctx.beginPath();
        ctx.moveTo(64, 64);
        ctx.lineTo(44, 96);
        ctx.lineTo(84, 96);
        ctx.closePath();
        ctx.fillStyle = "#c9922c";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = "#e5a832";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(26, 74);
        ctx.lineTo(102, 46);
        ctx.stroke();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(26, 74);
        ctx.lineTo(102, 46);
        ctx.stroke();
        break;
      }
      case "watering_can": {
        ctx.save();
        ctx.translate(64, 64);
        ctx.rotate(-0.35);
        drawRoundedRect(ctx, -22, -16, 40, 34, 8, "#38b2ac");
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(18, -4);
        ctx.lineTo(38, -16);
        ctx.stroke();
        ctx.restore();
        break;
      }
      case "water_seeds": {
        ctx.beginPath();
        ctx.ellipse(64, 90, 38, 14, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#7c4a2a";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        for (const rx of [48, 64, 80]) {
          drawCircle(ctx, rx, 48, 7, "#339af0", "#2c1a0e", 3);
        }
        drawCircle(ctx, 52, 88, 5, "#e9c46a", "#2c1a0e", 2);
        drawCircle(ctx, 74, 88, 5, "#e9c46a", "#2c1a0e", 2);
        break;
      }
      case "sprouts": {
        ctx.beginPath();
        ctx.ellipse(64, 96, 36, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#7c4a2a";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.strokeStyle = "#2b8a3e";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(64, 92);
        ctx.lineTo(64, 48);
        ctx.stroke();
        ctx.fillStyle = "#51cf66";
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(48, 56, 16, 10, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(80, 56, 16, 10, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "nap_cat": {
        ctx.beginPath();
        ctx.ellipse(66, 76, 30, 18, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#f59f00";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        drawCircle(ctx, 48, 62, 15, "#f59f00", "#2c1a0e", 4);
        ctx.fillStyle = "#495057";
        ctx.font = "bold 20px sans-serif";
        ctx.fillText("Zzz", 68, 44);
        break;
      }
      case "street_bell": {
        ctx.beginPath();
        ctx.moveTo(64, 34);
        ctx.bezierCurveTo(42, 36, 38, 66, 32, 82);
        ctx.lineTo(96, 82);
        ctx.bezierCurveTo(90, 66, 86, 36, 64, 34);
        ctx.closePath();
        ctx.fillStyle = "#f5c95c";
        ctx.fill();
        ctx.strokeStyle = "#2c1a0e";
        ctx.lineWidth = 4;
        ctx.stroke();
        drawCircle(ctx, 64, 86, 8, "#875b14", "#2c1a0e", 3.5);
        break;
      }
    }
  }
  function registerEventIcons(scene) {
    const allIcons = [
      "sun_ocean",
      "vapor",
      "clouds",
      "rain_garden",
      "timer",
      "cookies_oven",
      "smoke_alarm",
      "open_window",
      "flower",
      "bee",
      "pollen",
      "apple",
      "passing_cloud",
      "squirrel",
      "rain_hill",
      "wash_soil",
      "muddy_stream",
      "fish",
      "frog",
      "raincoat",
      "flood_road",
      "stuck_wagon",
      "flat_stones",
      "market_cart",
      "town_clock",
      "warm_bread",
      "marble_ramp",
      "lever",
      "watering_can",
      "water_seeds",
      "sprouts",
      "nap_cat",
      "street_bell"
    ];
    for (const id of allIcons) {
      const key = `icon_${id}`;
      if (scene.textures.exists(key)) continue;
      const canvasTex = scene.textures.createCanvas(key, ICON_SIZE, ICON_SIZE);
      if (!canvasTex) continue;
      const ctx = canvasTex.getContext();
      renderIcon(ctx, id);
      canvasTex.refresh();
    }
    if (!scene.textures.exists("particle_spark")) {
      const c = scene.textures.createCanvas("particle_spark", 32, 32);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
        grad.addColorStop(0, "rgba(255, 255, 220, 1)");
        grad.addColorStop(0.5, "rgba(255, 210, 80, 0.9)");
        grad.addColorStop(1, "rgba(255, 160, 20, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        c.refresh();
      }
    }
    if (!scene.textures.exists("particle_confetti")) {
      const c = scene.textures.createCanvas("particle_confetti", 16, 16);
      if (c) {
        const ctx = c.getContext();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(2, 4, 12, 8);
        c.refresh();
      }
    }
  }

  // src/scenes/TabletopScene.ts
  var TabletopScene = class extends import_phaser.default.Scene {
    callbacks;
    bgImage;
    dockGraphics;
    dockLabel;
    trackGraphics;
    connectorArrows = [];
    brassBell;
    bellShadow;
    smokePuff;
    slots = [];
    tiles = [];
    triggerTile = null;
    selectedCardId = null;
    currentLevelIndex = 0;
    screen = "title";
    activeTimers = [];
    // Layout metrics
    cardW = 112;
    cardH = 178;
    tileSpriteScale = 0.52;
    trackY = 240;
    dockY = 560;
    dockRect = { x: 40, y: 460, w: 1200, h: 220 };
    triggerPos = { x: 140, y: 240 };
    bellPos = { x: 1120, y: 240 };
    constructor() {
      super({ key: "TabletopScene" });
    }
    init(data) {
      if (data?.callbacks) {
        this.callbacks = data.callbacks;
      }
      if (typeof data?.levelIndex === "number") {
        this.currentLevelIndex = data.levelIndex;
      }
      this.slots = [];
      this.tiles = [];
      this.connectorArrows = [];
      this.triggerTile = null;
      this.selectedCardId = null;
      this.activeTimers = [];
    }
    preload() {
      if (!this.textures.exists("tabletop_bg")) {
        this.load.image("tabletop_bg", "assets/backgrounds/tabletop_bg.png");
      }
      if (!this.textures.exists("domino_tile")) {
        this.load.image("domino_tile", "assets/sprites/domino_tile.png");
      }
      if (!this.textures.exists("domino_trigger")) {
        this.load.image("domino_trigger", "assets/sprites/domino_trigger.png");
      }
      if (!this.textures.exists("brass_bell")) {
        this.load.image("brass_bell", "assets/sprites/brass_bell.png");
      }
      if (!this.textures.exists("smoke_puff")) {
        this.load.image("smoke_puff", "assets/sprites/smoke_puff.png");
      }
    }
    create() {
      registerEventIcons(this);
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgImage = this.add.image(w / 2, h / 2, "tabletop_bg").setDepth(0);
      this.trackGraphics = this.add.graphics().setDepth(2);
      this.dockGraphics = this.add.graphics().setDepth(2);
      this.dockLabel = this.add.text(w / 2, h - 10, "EVENT DOMINO TRAY \u2014 Drag or tap a tile to wire the track", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#f5dfa8",
        stroke: "#261408",
        strokeThickness: 3
      }).setOrigin(0.5, 0).setDepth(4);
      this.bellShadow = this.add.ellipse(0, 0, 76, 22, 859928, 0.45).setDepth(5);
      this.brassBell = this.add.image(0, 0, "brass_bell").setOrigin(0.5, 0.55).setDepth(12);
      this.smokePuff = this.add.image(0, 0, "smoke_puff").setOrigin(0.5, 0.5).setDepth(60).setVisible(false).setAlpha(0);
      this.input.on("pointerdown", (_pointer, currentlyOver) => {
        this.callbacks?.audio.unlockAndStartBgm();
        if (this.screen === "stalled" && currentlyOver.length === 0) {
          this.recoverFromStall();
        } else if (currentlyOver.length === 0 && this.selectedCardId) {
          this.setSelectedCard(null);
        }
      });
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.clearTimers();
      });
      this.loadLevel(this.currentLevelIndex, true);
      this.callbacks?.onReady();
    }
    getCurrentLevel() {
      return LEVELS[this.currentLevelIndex] || LEVELS[0];
    }
    getPlacedIds() {
      return this.slots.map((s) => s.cardId);
    }
    setScreen(screen) {
      this.screen = screen;
      this.callbacks?.onStateChange();
    }
    loadLevel(index, keepScreen = false) {
      this.clearTimers();
      this.tweens.killAll();
      this.currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      if (!keepScreen) {
        this.screen = "playing";
      }
      this.selectedCardId = null;
      this.smokePuff.setVisible(false).setAlpha(0);
      for (const s of this.slots) {
        s.bg.destroy();
        s.hitZone.destroy();
        s.numText.destroy();
        s.highlight.destroy();
      }
      this.slots = [];
      for (const a of this.connectorArrows) {
        a.destroy();
      }
      this.connectorArrows = [];
      for (const t of this.tiles) {
        t.container.destroy();
      }
      this.tiles = [];
      if (this.triggerTile) {
        this.triggerTile.container.destroy();
        this.triggerTile = null;
      }
      const level = this.getCurrentLevel();
      for (let i = 0; i < level.solution.length; i++) {
        const bg = this.add.graphics().setDepth(4);
        const highlight = this.add.graphics().setDepth(6);
        const numText = this.add.text(0, 0, `STEP ${i + 1}`, {
          fontFamily: '"Lilita One", cursive',
          fontSize: "15px",
          color: "#f5dfa8",
          stroke: "#1c2b23",
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(5);
        const hitZone = this.add.zone(0, 0, 100, 150).setInteractive({ useHandCursor: true }).setDepth(7);
        hitZone.on("pointerdown", () => {
          this.callbacks?.audio.unlockAndStartBgm();
          if (this.screen === "animating" || this.screen === "victory") return;
          if (this.screen === "stalled") {
            this.recoverFromStall();
          }
          if (this.selectedCardId) {
            this.placeCardInSlot(this.selectedCardId, i, true);
            this.setSelectedCard(null);
          }
        });
        this.slots.push({
          index: i,
          x: 0,
          y: 0,
          cardId: null,
          bg,
          hitZone,
          numText,
          highlight
        });
      }
      const numArrows = level.solution.length + 1;
      for (let i = 0; i < numArrows; i++) {
        this.connectorArrows.push(this.add.graphics().setDepth(5));
      }
      this.triggerTile = this.createDominoTile(level.trigger, true);
      const dockCards = this.deterministicShuffle(getAllDockCards(level), level.id);
      for (const card of dockCards) {
        const tile = this.createDominoTile(card, false);
        this.tiles.push(tile);
      }
      this.layoutScene(this.scale.width, this.scale.height);
      this.callbacks?.onStateChange();
    }
    deterministicShuffle(cards, seed) {
      const arr = [...cards];
      let s = seed * 9301 + 49297;
      for (let i = arr.length - 1; i > 0; i--) {
        s = (s * 9301 + 49297) % 233280;
        const j = s % (i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      if (arr.length >= 3 && arr[0].id === cards[0].id && arr[1].id === cards[1].id) {
        [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
      }
      return arr;
    }
    createDominoTile(card, isTrigger) {
      const container = this.add.container(0, 0).setDepth(isTrigger ? 14 : 16);
      const shadow = this.add.ellipse(4, 14, 90, 26, 727572, 0.42);
      const glow = this.add.graphics();
      const spriteKey = isTrigger ? "domino_trigger" : "domino_tile";
      const sprite = this.add.image(0, 0, spriteKey).setOrigin(0.5, isTrigger ? 0.688 : 0.66);
      const icon = this.add.image(0, -34, `icon_${card.icon}`).setOrigin(0.5);
      const divider = this.add.graphics();
      const label = this.add.text(0, 32, card.label, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#2b1709",
        align: "center",
        wordWrap: { width: 92, useAdvancedWrap: true },
        lineSpacing: 1
      }).setOrigin(0.5, 0.5);
      label.setResolution(Math.min(window.devicePixelRatio || 1, 2));
      container.add([shadow, glow, sprite, icon, divider, label]);
      let badge;
      if (isTrigger) {
        badge = this.add.text(0, -78, "TRIGGER", {
          fontFamily: '"Lilita One", cursive',
          fontSize: "11px",
          color: "#fff9e6",
          backgroundColor: "#b83020",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5);
        badge.setResolution(Math.min(window.devicePixelRatio || 1, 2));
        container.add(badge);
      }
      const tile = {
        card,
        isTrigger,
        container,
        shadow,
        glow,
        sprite,
        icon,
        label,
        divider,
        badge,
        slotIndex: -1,
        homeX: 0,
        homeY: 0,
        baseScale: 1,
        isDragging: false,
        dragStartX: 0,
        dragStartY: 0,
        pointerDownTime: 0
      };
      if (!isTrigger) {
        this.bindTileInteractions(tile);
      }
      return tile;
    }
    bindTileInteractions(tile) {
      const hitArea = new import_phaser.default.Geom.Rectangle(-60, -96, 120, 192);
      tile.container.setInteractive(hitArea, import_phaser.default.Geom.Rectangle.Contains);
      if (tile.container.input) {
        tile.container.input.cursor = "grab";
      }
      this.input.setDraggable(tile.container);
      tile.container.on("pointerdown", (pointer) => {
        this.callbacks?.audio.unlockAndStartBgm();
        if (this.screen === "animating" || this.screen === "victory") return;
        if (this.screen === "stalled") {
          this.recoverFromStall();
        }
        tile.dragStartX = pointer.x;
        tile.dragStartY = pointer.y;
        tile.pointerDownTime = this.time.now;
        tile.isDragging = false;
      });
      tile.container.on("dragstart", () => {
        if (this.screen === "animating" || this.screen === "victory") return;
        tile.isDragging = true;
        tile.container.setDepth(50);
        this.callbacks?.audio.playPickup();
        this.tweens.killTweensOf(tile.container);
        this.tweens.add({
          targets: tile.container,
          scaleX: 1.08,
          scaleY: 1.08,
          angle: 0,
          duration: 110,
          ease: "Back.easeOut"
        });
        tile.shadow.setPosition(10, 26).setAlpha(0.28);
      });
      tile.container.on("drag", (_pointer, dragX, dragY) => {
        if (this.screen === "animating" || this.screen === "victory") return;
        tile.container.setPosition(dragX, dragY);
        this.updateSlotHoverHighlight(dragX, dragY);
      });
      tile.container.on("dragend", (pointer) => {
        if (this.screen === "animating" || this.screen === "victory") return;
        const dist = import_phaser.default.Math.Distance.Between(tile.dragStartX, tile.dragStartY, pointer.x, pointer.y);
        this.clearSlotHoverHighlights();
        tile.shadow.setPosition(4, 14).setAlpha(0.42);
        if (dist < 12) {
          tile.isDragging = false;
          this.handleTileTap(tile);
          return;
        }
        tile.isDragging = false;
        const targetSlot = this.findNearestSlot(tile.container.x, tile.container.y);
        if (targetSlot !== -1) {
          this.placeCardInSlot(tile.card.id, targetSlot, true);
          this.setSelectedCard(null);
        } else {
          this.returnTileToDock(tile, true);
        }
      });
    }
    handleTileTap(tile) {
      if (this.selectedCardId && this.selectedCardId !== tile.card.id && tile.slotIndex !== -1) {
        this.placeCardInSlot(this.selectedCardId, tile.slotIndex, true);
        this.setSelectedCard(null);
        return;
      }
      if (this.selectedCardId === tile.card.id) {
        if (tile.slotIndex !== -1) {
          this.returnTileToDock(tile, true);
        }
        this.setSelectedCard(null);
        return;
      }
      this.callbacks?.audio.playPickup();
      this.setSelectedCard(tile.card.id);
    }
    setSelectedCard(cardId) {
      this.selectedCardId = cardId;
      for (const t of this.tiles) {
        const isSel = t.card.id === cardId;
        t.glow.clear();
        if (isSel) {
          t.glow.fillStyle(16768880, 0.35);
          t.glow.lineStyle(4, 16770180, 1);
          t.glow.fillRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);
          t.glow.strokeRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);
          this.tweens.add({
            targets: t.container,
            scaleX: 1.06,
            scaleY: 1.06,
            duration: 120,
            ease: "Back.easeOut"
          });
          t.container.setDepth(35);
        } else {
          this.tweens.add({
            targets: t.container,
            scaleX: 1,
            scaleY: 1,
            duration: 120,
            ease: "Sine.easeOut"
          });
          t.container.setDepth(t.slotIndex !== -1 ? 18 : 16);
        }
      }
      this.callbacks?.onStateChange();
    }
    findNearestSlot(x, y) {
      let bestIdx = -1;
      let bestDist = Math.max(this.cardW * 0.95, 92);
      for (const s of this.slots) {
        const d = import_phaser.default.Math.Distance.Between(x, y, s.x, s.y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = s.index;
        }
      }
      return bestIdx;
    }
    updateSlotHoverHighlight(x, y) {
      const hoverIdx = this.findNearestSlot(x, y);
      for (const s of this.slots) {
        s.highlight.clear();
        if (s.index === hoverIdx) {
          s.highlight.lineStyle(4, 16768880, 0.95);
          s.highlight.fillStyle(16768880, 0.14);
          s.highlight.fillRoundedRect(s.x - this.cardW * 0.52, s.y - this.cardH * 0.52, this.cardW * 1.04, this.cardH * 1.04, 14);
          s.highlight.strokeRoundedRect(s.x - this.cardW * 0.52, s.y - this.cardH * 0.52, this.cardW * 1.04, this.cardH * 1.04, 14);
        }
      }
    }
    clearSlotHoverHighlights() {
      for (const s of this.slots) {
        s.highlight.clear();
      }
    }
    placeCardInSlot(cardId, slotIndex, animate = true) {
      if (slotIndex < 0 || slotIndex >= this.slots.length) return false;
      const tile = this.tiles.find((t) => t.card.id === cardId);
      if (!tile) return false;
      const prevSlotIndex = tile.slotIndex;
      const targetSlot = this.slots[slotIndex];
      const displacedCardId = targetSlot.cardId;
      if (prevSlotIndex !== -1 && prevSlotIndex !== slotIndex) {
        this.slots[prevSlotIndex].cardId = null;
      }
      if (displacedCardId && displacedCardId !== cardId) {
        const displacedTile = this.tiles.find((t) => t.card.id === displacedCardId);
        if (displacedTile) {
          if (prevSlotIndex !== -1 && prevSlotIndex !== slotIndex) {
            this.slots[prevSlotIndex].cardId = displacedCardId;
            displacedTile.slotIndex = prevSlotIndex;
            this.moveTileTo(displacedTile, this.slots[prevSlotIndex].x, this.slots[prevSlotIndex].y, animate);
          } else {
            displacedTile.slotIndex = -1;
            this.moveTileTo(displacedTile, displacedTile.homeX, displacedTile.homeY, animate);
          }
        }
      }
      targetSlot.cardId = cardId;
      tile.slotIndex = slotIndex;
      tile.container.setDepth(18);
      this.moveTileTo(tile, targetSlot.x, targetSlot.y, animate);
      if (animate) {
        this.callbacks?.audio.playPlace();
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(12);
        }
      }
      this.callbacks?.onStateChange();
      return true;
    }
    returnTileToDock(tile, animate = true) {
      if (tile.slotIndex !== -1) {
        this.slots[tile.slotIndex].cardId = null;
        tile.slotIndex = -1;
      }
      tile.container.setDepth(16);
      this.moveTileTo(tile, tile.homeX, tile.homeY, animate);
      if (animate) {
        this.callbacks?.audio.playPlace();
      }
      this.callbacks?.onStateChange();
    }
    moveTileTo(tile, x, y, animate) {
      this.tweens.killTweensOf(tile.container);
      if (!animate) {
        tile.container.setPosition(x, y).setScale(1).setAngle(0);
        return;
      }
      this.tweens.add({
        targets: tile.container,
        x,
        y,
        scaleX: 1,
        scaleY: 1,
        angle: 0,
        duration: 180,
        ease: "Back.easeOut"
      });
    }
    resetTrack() {
      this.clearTimers();
      this.tweens.killAll();
      this.smokePuff.setVisible(false).setAlpha(0);
      this.setSelectedCard(null);
      this.standAllDominoesUpright();
      for (const s of this.slots) {
        s.cardId = null;
      }
      for (const t of this.tiles) {
        t.slotIndex = -1;
        this.moveTileTo(t, t.homeX, t.homeY, true);
      }
      this.screen = "playing";
      this.callbacks?.audio.playClick();
      this.callbacks?.onStateChange();
    }
    recoverFromStall() {
      this.clearTimers();
      this.smokePuff.setVisible(false).setAlpha(0);
      this.standAllDominoesUpright();
      this.screen = "playing";
      this.callbacks?.onStateChange();
    }
    standAllDominoesUpright() {
      const all = this.triggerTile ? [this.triggerTile, ...this.tiles] : [...this.tiles];
      for (const t of all) {
        t.glow.clear();
        t.sprite.clearTint();
        const targetX = t.isTrigger ? this.triggerPos.x : t.slotIndex !== -1 ? this.slots[t.slotIndex].x : t.homeX;
        const targetY = t.isTrigger ? this.triggerPos.y : t.slotIndex !== -1 ? this.slots[t.slotIndex].y : t.homeY;
        this.tweens.add({
          targets: t.container,
          x: targetX,
          y: targetY,
          angle: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 180,
          ease: "Back.easeOut"
        });
      }
      this.drawConnectors(-1, -1);
      this.tweens.add({
        targets: this.brassBell,
        angle: 0,
        scaleX: this.brassBell.getData("baseScale") || 0.45,
        scaleY: this.brassBell.getData("baseScale") || 0.45,
        duration: 160
      });
    }
    runChain() {
      if (this.screen === "animating" || this.screen === "victory") return;
      this.callbacks?.audio.unlockAndStartBgm();
      this.setSelectedCard(null);
      this.clearTimers();
      this.smokePuff.setVisible(false).setAlpha(0);
      this.standAllDominoesUpright();
      const level = this.getCurrentLevel();
      const evaluation = evaluateChain(level, this.getPlacedIds());
      this.screen = "animating";
      this.callbacks?.onStateChange();
      const STEP_MS = 340;
      this.scheduleTimer(80, () => {
        if (this.triggerTile) {
          this.animateDominoTopple(this.triggerTile, 0);
          this.spawnSparkWave(this.triggerPos.x + this.cardW * 0.45, this.trackY, this.slots[0].x - this.cardW * 0.45, this.trackY);
          this.drawConnectors(0, -1);
        }
      });
      for (let i = 0; i < evaluation.validSlotCount; i++) {
        this.scheduleTimer(80 + (i + 1) * STEP_MS, () => {
          const slot = this.slots[i];
          const tile = this.tiles.find((t) => t.card.id === slot.cardId);
          if (tile) {
            this.animateDominoTopple(tile, i + 1);
          }
          const nextX = i + 1 < this.slots.length ? this.slots[i + 1].x - this.cardW * 0.45 : this.bellPos.x - 36;
          this.spawnSparkWave(slot.x + this.cardW * 0.45, this.trackY, nextX, this.trackY);
          this.drawConnectors(i + 1, -1);
        });
      }
      if (evaluation.ok) {
        this.scheduleTimer(80 + (evaluation.validSlotCount + 1) * STEP_MS, () => {
          this.ringFinishBell();
          this.spawnConfettiBurst();
          this.callbacks?.audio.playBell();
          this.scheduleTimer(260, () => this.callbacks?.audio.playWin());
          this.scheduleTimer(700, () => {
            this.screen = "victory";
            this.callbacks?.onLevelComplete(level);
            this.callbacks?.onStateChange();
          });
        });
      } else {
        const stallIdx = evaluation.stallSlotIndex;
        this.scheduleTimer(80 + (stallIdx + 1) * STEP_MS, () => {
          const slot = this.slots[stallIdx];
          const stalledTile = slot.cardId ? this.tiles.find((t) => t.card.id === slot.cardId) : null;
          this.drawConnectors(stallIdx - 1, stallIdx);
          this.animateStall(slot.x, slot.y, stalledTile || null);
          this.callbacks?.audio.playStall();
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate([30, 40, 30]);
          }
          this.screen = "stalled";
          this.callbacks?.onChainStalled(evaluation);
          this.callbacks?.onStateChange();
        });
      }
    }
    animateDominoTopple(tile, stepIdx) {
      this.callbacks?.audio.playClack(stepIdx);
      tile.glow.clear();
      tile.glow.fillStyle(4706700, 0.35);
      tile.glow.lineStyle(4, 16768880, 0.95);
      tile.glow.fillRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);
      tile.glow.strokeRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);
      const baseX = tile.container.x;
      this.tweens.add({
        targets: tile.container,
        angle: 26,
        x: baseX + Math.min(18, this.cardW * 0.16),
        scaleX: 0.94,
        scaleY: 0.96,
        duration: 210,
        ease: "Cubic.easeIn"
      });
      const emitter = this.add.particles(tile.container.x + this.cardW * 0.25, tile.container.y - 10, "particle_spark", {
        speed: { min: 45, max: 130 },
        angle: { min: -120, max: 30 },
        scale: { start: 0.65, end: 0 },
        lifespan: 380,
        quantity: 8,
        emitting: false
      });
      emitter.setDepth(55);
      emitter.explode(8);
      this.scheduleTimer(450, () => emitter.destroy());
    }
    animateStall(x, y, tile) {
      if (tile) {
        tile.glow.clear();
        tile.glow.fillStyle(14698552, 0.35);
        tile.glow.lineStyle(4, 16739159, 1);
        tile.glow.fillRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);
        tile.glow.strokeRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);
        this.tweens.add({
          targets: tile.container,
          angle: { from: -12, to: 12 },
          duration: 65,
          yoyo: true,
          repeat: 4,
          onComplete: () => {
            tile.container.setAngle(-4);
          }
        });
      }
      const puffScale = Math.max(0.35, Math.min(0.62, this.cardW / 190));
      this.smokePuff.setPosition(x - this.cardW * 0.38, y - this.cardH * 0.28).setScale(0.1).setAlpha(0).setAngle(-12).setVisible(true);
      this.tweens.add({
        targets: this.smokePuff,
        scaleX: puffScale,
        scaleY: puffScale,
        alpha: 1,
        angle: 6,
        y: y - this.cardH * 0.42,
        duration: 280,
        ease: "Back.easeOut"
      });
    }
    spawnSparkWave(x1, y1, x2, y2) {
      const dot = this.add.image(x1, y1, "particle_spark").setScale(1).setDepth(52);
      this.tweens.add({
        targets: dot,
        x: x2,
        y: y2,
        scaleX: 0.4,
        scaleY: 0.4,
        duration: 220,
        ease: "Quad.easeOut",
        onComplete: () => dot.destroy()
      });
    }
    ringFinishBell() {
      const baseScale = this.brassBell.getData("baseScale") || 0.48;
      this.tweens.add({
        targets: this.brassBell,
        angle: { from: -16, to: 16 },
        scaleX: baseScale * 1.12,
        scaleY: baseScale * 1.12,
        duration: 90,
        yoyo: true,
        repeat: 5,
        onComplete: () => {
          this.brassBell.setAngle(0).setScale(baseScale);
        }
      });
      for (let r = 0; r < 2; r++) {
        this.scheduleTimer(r * 160, () => {
          const ring = this.add.circle(this.bellPos.x, this.bellPos.y - 10, 24).setStrokeStyle(4, 16768880, 0.9).setDepth(50);
          this.tweens.add({
            targets: ring,
            scaleX: 3.4,
            scaleY: 3.4,
            alpha: 0,
            duration: 520,
            ease: "Cubic.easeOut",
            onComplete: () => ring.destroy()
          });
        });
      }
    }
    spawnConfettiBurst() {
      const colors = [16768880, 16739159, 4706700, 5090295, 16221100];
      const w = this.scale.width;
      for (const cx of [w * 0.25, w * 0.5, w * 0.75]) {
        const emitter = this.add.particles(cx, this.trackY - 20, "particle_confetti", {
          speed: { min: 140, max: 360 },
          angle: { min: 215, max: 325 },
          gravityY: 380,
          rotate: { min: 0, max: 360 },
          scale: { start: 1.1, end: 0.5 },
          tint: colors,
          lifespan: 1400,
          quantity: 22,
          emitting: false
        });
        emitter.setDepth(65);
        emitter.explode(22);
        this.scheduleTimer(1500, () => emitter.destroy());
      }
    }
    scheduleTimer(delayMs, cb) {
      const t = this.time.delayedCall(delayMs, cb);
      this.activeTimers.push(t);
    }
    clearTimers() {
      for (const t of this.activeTimers) {
        t.remove(false);
      }
      this.activeTimers = [];
    }
    handleResize(gameSize) {
      this.layoutScene(gameSize.width, gameSize.height);
    }
    layoutScene(w, h) {
      if (!this.bgImage) return;
      this.bgImage.setPosition(w / 2, h / 2);
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
      const numSlots = this.slots.length;
      const totalTrackNodes = numSlots + 2;
      const isCompact = h < 460 || w < 860;
      const topSafe = isCompact ? 54 : 74;
      const dockHeight = Math.max(118, Math.min(200, h * (isCompact ? 0.3 : 0.31)));
      const actionGap = isCompact ? 42 : 52;
      const trackAreaTop = topSafe + 8;
      const trackAreaBottom = h - dockHeight - actionGap;
      const trackAreaHeight = Math.max(115, trackAreaBottom - trackAreaTop);
      this.trackY = trackAreaTop + trackAreaHeight * 0.52;
      const horizMargin = Math.max(26, w * 0.04);
      const availW = w - horizMargin * 2;
      const gapRatio = 0.28;
      const maxCardWFromTrack = availW / (totalTrackNodes + (totalTrackNodes - 1) * gapRatio);
      const maxCardHFromTrack = trackAreaHeight * 0.92;
      const numDockCards = Math.max(1, this.tiles.length);
      const dockAvailW = w - horizMargin * 2 - 28;
      const maxCardWFromDock = dockAvailW / (numDockCards + (numDockCards - 1) * 0.14);
      const maxCardHFromDock = (dockHeight - 26) * 0.92;
      const aspect = 187 / 338;
      const rawH = Math.min(maxCardHFromTrack, maxCardHFromDock, 196);
      const rawW = Math.min(maxCardWFromTrack, maxCardWFromDock, rawH * aspect * 1.15);
      this.cardH = Math.max(96, Math.min(rawH, rawW / aspect));
      this.cardW = this.cardH * aspect;
      this.tileSpriteScale = this.cardH / 338;
      const bellW = this.cardW * 0.85;
      const totalContentW = this.cardW * (numSlots + 1) + bellW;
      const remainingW = Math.max(24 * (totalTrackNodes - 1), availW - totalContentW);
      const stepGap = Math.min(54, remainingW / (totalTrackNodes - 1));
      const fullTrackW = totalContentW + stepGap * (totalTrackNodes - 1);
      const startX = (w - fullTrackW) / 2;
      this.triggerPos = {
        x: startX + this.cardW / 2,
        y: this.trackY
      };
      for (let i = 0; i < numSlots; i++) {
        const sx = startX + this.cardW * (i + 1) + stepGap * (i + 1) + this.cardW / 2;
        this.slots[i].x = sx;
        this.slots[i].y = this.trackY;
      }
      this.bellPos = {
        x: startX + this.cardW * (numSlots + 1) + stepGap * (numSlots + 1) + bellW / 2,
        y: this.trackY + 4
      };
      this.drawTrackBase();
      this.drawConnectors(-1, -1);
      const bellScale = Math.max(0.28, Math.min(0.62, this.cardH * 0.92 / 200));
      this.brassBell.setPosition(this.bellPos.x, this.bellPos.y).setScale(bellScale);
      this.brassBell.setData("baseScale", bellScale);
      this.bellShadow.setPosition(this.bellPos.x, this.bellPos.y + this.cardH * 0.36).setSize(this.cardW * 0.72, 18);
      this.dockRect = {
        x: Math.max(16, horizMargin - 8),
        y: h - dockHeight - 6,
        w: w - Math.max(16, horizMargin - 8) * 2,
        h: dockHeight
      };
      this.dockY = this.dockRect.y + this.dockRect.h * 0.56;
      this.drawDockTray();
      if (this.triggerTile) {
        this.applyDominoSizing(this.triggerTile);
        this.triggerTile.homeX = this.triggerPos.x;
        this.triggerTile.homeY = this.triggerPos.y;
        if (this.screen !== "animating") {
          this.triggerTile.container.setPosition(this.triggerPos.x, this.triggerPos.y);
        }
      }
      const dockSpacing = Math.min(this.cardW + 18, (this.dockRect.w - 30) / Math.max(1, this.tiles.length));
      const dockTotalW = dockSpacing * (this.tiles.length - 1);
      const dockStartX = w / 2 - dockTotalW / 2;
      this.tiles.forEach((tile, idx) => {
        this.applyDominoSizing(tile);
        tile.homeX = dockStartX + idx * dockSpacing;
        tile.homeY = this.dockY;
        if (!tile.isDragging && this.screen !== "animating") {
          if (tile.slotIndex !== -1 && this.slots[tile.slotIndex]) {
            tile.container.setPosition(this.slots[tile.slotIndex].x, this.slots[tile.slotIndex].y);
          } else {
            tile.container.setPosition(tile.homeX, tile.homeY);
          }
        }
      });
    }
    applyDominoSizing(tile) {
      const scale = this.tileSpriteScale;
      tile.baseScale = scale;
      tile.sprite.setScale(scale);
      const faceOffsetX = tile.isTrigger ? 0 : -13 * scale;
      const faceW = (tile.isTrigger ? 150 : 138) * scale;
      const faceH = (tile.isTrigger ? 276 : 292) * scale;
      tile.shadow.setSize(this.cardW * 0.88, Math.max(14, this.cardH * 0.14));
      tile.shadow.setPosition(4, this.cardH * 0.44);
      const iconSize = Math.max(26, Math.min(62, faceW * 0.58, faceH * 0.3));
      tile.icon.setPosition(faceOffsetX, -faceH * 0.23).setDisplaySize(iconSize, iconSize);
      tile.divider.clear();
      tile.divider.lineStyle(2, 13210156, 0.75);
      tile.divider.beginPath();
      tile.divider.moveTo(faceOffsetX - faceW * 0.36, -faceH * 0.03);
      tile.divider.lineTo(faceOffsetX + faceW * 0.36, -faceH * 0.03);
      tile.divider.strokePath();
      const fontSize = Math.max(8.5, Math.min(12.5, faceW * 0.132));
      tile.label.setFontSize(`${fontSize.toFixed(1)}px`);
      tile.label.setWordWrapWidth(faceW * 0.86, false);
      tile.label.setPosition(faceOffsetX, faceH * 0.22);
      if (tile.badge) {
        const badgeSize = Math.max(9, Math.min(11, Math.floor(faceW * 0.12)));
        tile.badge.setFontSize(`${badgeSize}px`);
        tile.badge.setPosition(faceOffsetX, -faceH * 0.46);
      }
      if (!tile.isTrigger && tile.container.input) {
        const hitArea = new import_phaser.default.Geom.Rectangle(-this.cardW * 0.56, -this.cardH * 0.55, this.cardW * 1.12, this.cardH * 1.1);
        tile.container.input.hitArea = hitArea;
      }
    }
    drawTrackBase() {
      this.trackGraphics.clear();
      const railX1 = this.triggerPos.x;
      const railX2 = this.bellPos.x;
      const railH = Math.max(16, this.cardH * 0.14);
      this.trackGraphics.fillStyle(1323816, 0.75);
      this.trackGraphics.fillRoundedRect(railX1 - 12, this.trackY - railH / 2, railX2 - railX1 + 24, railH, 8);
      this.trackGraphics.lineStyle(2.5, 13210156, 0.75);
      this.trackGraphics.strokeRoundedRect(railX1 - 12, this.trackY - railH / 2, railX2 - railX1 + 24, railH, 8);
      for (const s of this.slots) {
        s.bg.clear();
        const sw = this.cardW * 1.04;
        const sh = this.cardH * 1.04;
        s.bg.fillStyle(1060388, 0.65);
        s.bg.fillRoundedRect(s.x - sw / 2, s.y - sh / 2, sw, sh, 14);
        s.bg.lineStyle(2.5, 14725708, 0.8);
        s.bg.strokeRoundedRect(s.x - sw / 2, s.y - sh / 2, sw, sh, 14);
        s.numText.setPosition(s.x, s.y);
        s.numText.setFontSize(`${Math.max(12, Math.min(16, Math.floor(this.cardW * 0.15)))}px`);
        s.hitZone.setPosition(s.x, s.y).setSize(sw, sh);
      }
    }
    drawConnectors(litUpToIndex, stallIndex) {
      const stations = [
        { x: this.triggerPos.x, halfW: this.cardW * 0.54 },
        ...this.slots.map((s) => ({ x: s.x, halfW: this.cardW * 0.54 })),
        { x: this.bellPos.x, halfW: this.cardW * 0.42 }
      ];
      for (let i = 0; i < this.connectorArrows.length; i++) {
        const g = this.connectorArrows[i];
        g.clear();
        const left = stations[i];
        const right = stations[i + 1];
        if (!left || !right) continue;
        const x1 = left.x + left.halfW + 3;
        const x2 = right.x - right.halfW - 3;
        const cy = this.trackY;
        if (x2 - x1 < 8) continue;
        const isLit = i <= litUpToIndex;
        const isStalled = i === stallIndex;
        const color = isStalled ? 16734791 : isLit ? 5431451 : 15911003;
        g.lineStyle(isLit ? 5 : 3.5, color, isLit ? 1 : 0.9);
        g.beginPath();
        g.moveTo(x1, cy);
        g.lineTo(x2 - 8, cy);
        g.strokePath();
        g.fillStyle(color, 1);
        g.beginPath();
        g.moveTo(x2, cy);
        g.lineTo(x2 - 11, cy - 7);
        g.lineTo(x2 - 11, cy + 7);
        g.closePath();
        g.fillPath();
      }
    }
    drawDockTray() {
      const { x, y, w, h } = this.dockRect;
      this.dockGraphics.clear();
      this.dockGraphics.fillStyle(3021069, 0.9);
      this.dockGraphics.fillRoundedRect(x, y, w, h, 16);
      this.dockGraphics.lineStyle(3, 13210156, 0.92);
      this.dockGraphics.strokeRoundedRect(x, y, w, h, 16);
      this.dockGraphics.fillStyle(1839112, 0.55);
      this.dockGraphics.fillRoundedRect(x + 8, y + 22, w - 16, h - 30, 10);
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      this.dockLabel.setText(
        isCoarse ? "EVENT DOMINO TRAY \u2014 Drag or tap a tile, then tap a slot" : "EVENT DOMINO TRAY \u2014 Drag or click a tile to wire the track"
      );
      this.dockLabel.setPosition(x + w / 2, y + 5);
      this.dockLabel.setFontSize(h < 135 ? "11px" : "13px");
    }
  };

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_workshop.mp3",
    pickup: "assets/audio/sfx_pickup.wav",
    place: "assets/audio/sfx_place.wav",
    clack: "assets/audio/sfx_clack.wav",
    bell: "assets/audio/sfx_bell.wav",
    win: "assets/audio/sfx_win.wav",
    stall: "assets/audio/sfx_stall.wav",
    click: "assets/audio/sfx_click.wav"
  };
  var WorkshopAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.72,
        muteStorageKey: "ripple_dominoes_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      try {
        this.mgr.unlock();
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
        }
      } catch {
      }
    }
    playPickup() {
      this.mgr.playSfx("pickup", { volume: 0.65, jitter: 0.06 });
    }
    playPlace() {
      this.mgr.playSfx("place", { volume: 0.75, jitter: 0.05 });
    }
    playClack(stepIndex) {
      const rate = 0.92 + Math.min(stepIndex, 6) * 0.075;
      this.mgr.playSfx("clack", { volume: 0.85, rate, jitter: 0.02, minGapMs: 20 });
    }
    playBell() {
      this.mgr.playSfx("bell", { volume: 0.85 });
    }
    playWin() {
      this.mgr.playSfx("win", { volume: 0.85 });
    }
    playStall() {
      this.mgr.playSfx("stall", { volume: 0.85 });
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.6, jitter: 0.04 });
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      if (!muted) {
        this.unlockAndStartBgm();
        this.playClick();
      }
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/storage.ts
  var SAVE_KEY = "ripple_dominoes_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedLevels: [],
    currentLevelIndex: 0,
    totalClears: 0
  };
  async function loadGameSave(maxLevels) {
    try {
      const raw = await loadState(SAVE_KEY, null);
      if (!raw || typeof raw !== "object") {
        return { ...DEFAULT_SAVE, completedLevels: [] };
      }
      const completed = Array.isArray(raw.completedLevels) ? raw.completedLevels.filter((n) => typeof n === "number" && Number.isFinite(n)) : [];
      const idx = typeof raw.currentLevelIndex === "number" && Number.isFinite(raw.currentLevelIndex) ? Math.max(0, Math.min(maxLevels - 1, Math.floor(raw.currentLevelIndex))) : 0;
      const totalClears = typeof raw.totalClears === "number" && Number.isFinite(raw.totalClears) ? Math.max(0, Math.floor(raw.totalClears)) : completed.length;
      return {
        schemaVersion: 1,
        completedLevels: Array.from(new Set(completed)),
        currentLevelIndex: idx,
        totalClears
      };
    } catch {
      return { ...DEFAULT_SAVE, completedLevels: [] };
    }
  }
  async function persistGameSave(data) {
    try {
      await saveState(SAVE_KEY, data);
    } catch {
    }
  }
  function attachAutoSave(getSnapshot) {
    try {
      return registerAutoSave(() => getSnapshot(), {
        key: SAVE_KEY,
        intervalMs: 12e3
      });
    } catch {
      return () => {
      };
    }
  }

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new WorkshopAudio();
    void audio.preload();
    const saveData = await loadGameSave(LEVELS.length);
    attachAutoSave(() => saveData);
    const titleOverlay = document.getElementById("title-overlay");
    const btnPlay = document.getElementById("btn-play");
    const topHud = document.getElementById("top-hud");
    const actionBar = document.getElementById("action-bar");
    const levelCategoryEl = document.getElementById("level-category");
    const levelTitleEl = document.getElementById("level-title");
    const levelGoalEl = document.getElementById("level-goal");
    const levelPillsEl = document.getElementById("level-pills");
    const statusChipEl = document.getElementById("status-chip");
    const btnTopple = document.getElementById("btn-topple");
    const btnReset = document.getElementById("btn-reset");
    const btnMute = document.getElementById("btn-mute");
    const stallBanner = document.getElementById("stall-banner");
    const stallTitleEl = document.getElementById("stall-title");
    const stallTagEl = document.getElementById("stall-tag");
    const stallReasonEl = document.getElementById("stall-reason");
    const btnRetryStall = document.getElementById("btn-retry-stall");
    const victoryOverlay = document.getElementById("victory-overlay");
    const victoryHeadingEl = document.getElementById("victory-heading");
    const victorySubtitleEl = document.getElementById("victory-subtitle");
    const chainRecapEl = document.getElementById("chain-recap");
    const btnReplayLevel = document.getElementById("btn-replay-level");
    const btnNextLevel = document.getElementById("btn-next-level");
    let tabletopScene = null;
    let sceneReady = false;
    const updateMuteIcon = () => {
      btnMute.textContent = audio.isMuted() ? "Audio: Off" : "Audio: On";
    };
    updateMuteIcon();
    const renderLevelPills = () => {
      levelPillsEl.innerHTML = "";
      const activeIdx = tabletopScene ? tabletopScene.currentLevelIndex : saveData.currentLevelIndex;
      LEVELS.forEach((lvl, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "level-pill";
        if (idx === activeIdx) btn.classList.add("active");
        if (saveData.completedLevels.includes(lvl.id)) btn.classList.add("completed");
        btn.textContent = String(lvl.id);
        btn.title = `${lvl.id}. ${lvl.title}`;
        btn.addEventListener("click", () => {
          audio.unlockAndStartBgm();
          audio.playClick();
          selectLevel(idx);
        });
        levelPillsEl.appendChild(btn);
      });
    };
    const syncHud = () => {
      if (!tabletopScene) return;
      const lvl = tabletopScene.getCurrentLevel();
      const placed = tabletopScene.getPlacedIds();
      const filled = placed.filter(Boolean).length;
      const total = placed.length;
      levelCategoryEl.textContent = lvl.category;
      levelCategoryEl.className = `category-badge ${lvl.category.toLowerCase()}`;
      levelTitleEl.textContent = `${lvl.id}. ${lvl.title}`;
      levelGoalEl.textContent = lvl.prompt;
      const isPlaying = tabletopScene.screen === "playing" || tabletopScene.screen === "stalled";
      const isAnimating = tabletopScene.screen === "animating";
      const isTitle = tabletopScene.screen === "title";
      topHud.classList.toggle("visible", !isTitle);
      actionBar.classList.toggle("visible", !isTitle && tabletopScene.screen !== "victory");
      btnTopple.disabled = isAnimating;
      btnTopple.classList.toggle("ready-pulse", isPlaying && filled === total);
      if (isAnimating) {
        statusChipEl.textContent = "Running chain reaction\u2026";
      } else if (filled === 0) {
        statusChipEl.textContent = lvl.redHerrings.length > 0 ? `Place ${total} true causes (skip ${lvl.redHerrings.length} coincidences!)` : `Place ${total} tiles in Cause \u2192 Effect order`;
      } else if (filled < total) {
        statusChipEl.textContent = `${filled} of ${total} slots wired`;
      } else {
        statusChipEl.textContent = "All slots wired! Hit Topple to test!";
      }
      if (tabletopScene.screen !== "stalled") {
        stallBanner.classList.remove("visible");
      }
      if (tabletopScene.screen !== "victory") {
        victoryOverlay.classList.remove("visible");
      }
      renderLevelPills();
      updateWindowGameState();
    };
    const showStallBanner = (evalResult) => {
      stallTitleEl.textContent = evalResult.stallTitle;
      stallTagEl.textContent = evalResult.stallTag;
      stallReasonEl.textContent = evalResult.stallReason;
      stallBanner.classList.add("visible");
      syncHud();
    };
    const showVictoryModal = (level) => {
      if (!saveData.completedLevels.includes(level.id)) {
        saveData.completedLevels.push(level.id);
      }
      saveData.totalClears += 1;
      void persistGameSave(saveData);
      const isLast = tabletopScene ? tabletopScene.currentLevelIndex >= LEVELS.length - 1 : false;
      victoryHeadingEl.textContent = isLast ? "\u{1F3C6} Workshop Master!" : "\u{1F514} Chain Complete!";
      victorySubtitleEl.textContent = level.summary;
      chainRecapEl.innerHTML = "";
      const allSteps = [level.trigger, ...level.solution];
      allSteps.forEach((step, idx) => {
        const row = document.createElement("div");
        row.className = "recap-step";
        const badge = document.createElement("span");
        badge.className = idx === 0 ? "recap-num trigger" : "recap-num";
        badge.textContent = idx === 0 ? "\u25B6" : String(idx);
        const text = document.createElement("span");
        text.textContent = idx === 0 ? `${step.label}` : `\u2192 ${step.label}`;
        row.append(badge, text);
        chainRecapEl.appendChild(row);
      });
      btnNextLevel.textContent = isLast ? "Play Again from Level 1" : "Next Level \u2192";
      victoryOverlay.classList.add("visible");
      syncHud();
    };
    const startGame = () => {
      if (!sceneReady || !tabletopScene) return;
      audio.unlockAndStartBgm();
      audio.playClick();
      titleOverlay.classList.add("hidden");
      tabletopScene.setScreen("playing");
      syncHud();
    };
    const selectLevel = (index) => {
      if (!tabletopScene) return;
      const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
      saveData.currentLevelIndex = clamped;
      void persistGameSave(saveData);
      stallBanner.classList.remove("visible");
      victoryOverlay.classList.remove("visible");
      titleOverlay.classList.add("hidden");
      tabletopScene.loadLevel(clamped, false);
      syncHud();
    };
    btnPlay.addEventListener("click", startGame);
    titleOverlay.addEventListener("click", (e) => {
      if (e.target === titleOverlay && sceneReady) startGame();
    });
    btnTopple.addEventListener("click", () => {
      if (!tabletopScene) return;
      audio.unlockAndStartBgm();
      tabletopScene.runChain();
    });
    btnReset.addEventListener("click", () => {
      if (!tabletopScene) return;
      audio.unlockAndStartBgm();
      stallBanner.classList.remove("visible");
      tabletopScene.resetTrack();
    });
    btnMute.addEventListener("click", () => {
      audio.toggleMute();
      updateMuteIcon();
      updateWindowGameState();
    });
    btnRetryStall.addEventListener("click", () => {
      if (!tabletopScene) return;
      audio.playClick();
      stallBanner.classList.remove("visible");
      tabletopScene.recoverFromStall();
    });
    btnReplayLevel.addEventListener("click", () => {
      if (!tabletopScene) return;
      audio.playClick();
      selectLevel(tabletopScene.currentLevelIndex);
    });
    btnNextLevel.addEventListener("click", () => {
      if (!tabletopScene) return;
      audio.playClick();
      const nextIdx = (tabletopScene.currentLevelIndex + 1) % LEVELS.length;
      selectLevel(nextIdx);
    });
    window.addEventListener("keydown", (e) => {
      if (!sceneReady || !tabletopScene) return;
      if (tabletopScene.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        startGame();
        return;
      }
      if (e.code === "Space" || e.code === "Enter") {
        if (tabletopScene.screen === "playing") {
          e.preventDefault();
          tabletopScene.runChain();
        } else if (tabletopScene.screen === "stalled") {
          e.preventDefault();
          stallBanner.classList.remove("visible");
          tabletopScene.recoverFromStall();
        } else if (tabletopScene.screen === "victory") {
          e.preventDefault();
          selectLevel((tabletopScene.currentLevelIndex + 1) % LEVELS.length);
        }
      } else if (e.key === "r" || e.key === "R") {
        if (tabletopScene.screen === "playing" || tabletopScene.screen === "stalled") {
          tabletopScene.resetTrack();
        }
      } else if (e.key === "m" || e.key === "M") {
        audio.toggleMute();
        updateMuteIcon();
        updateWindowGameState();
      }
    });
    const sceneInstance = new TabletopScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#1d4d3e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [sceneInstance]
    });
    game.scene.start("TabletopScene", {
      levelIndex: saveData.currentLevelIndex,
      callbacks: {
        audio,
        onReady: () => {
          tabletopScene = game.scene.getScene("TabletopScene");
          sceneReady = true;
          btnPlay.disabled = false;
          btnPlay.textContent = "\u25B6 Play Workshop";
          syncHud();
        },
        onStateChange: () => {
          syncHud();
        },
        onChainStalled: (evalResult) => {
          showStallBanner(evalResult);
        },
        onLevelComplete: (level) => {
          showVictoryModal(level);
        }
      }
    });
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    const buildStateSnapshot = () => {
      const lvl = tabletopScene ? tabletopScene.getCurrentLevel() : LEVELS[0];
      const placed = tabletopScene ? tabletopScene.getPlacedIds() : [];
      const screen = tabletopScene ? tabletopScene.screen : "title";
      return {
        screen,
        score: saveData.completedLevels.length * 100,
        lives: 3,
        levelIndex: tabletopScene ? tabletopScene.currentLevelIndex : 0,
        levelId: lvl.id,
        levelTitle: lvl.title,
        completedLevels: [...saveData.completedLevels],
        placedIds: placed,
        totalSlots: lvl.solution.length,
        filledSlots: placed.filter(Boolean).length,
        muted: audio.isMuted(),
        player: { x: 0, y: 0 }
      };
    };
    const gameHandle = {
      state: buildStateSnapshot(),
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const now = performance.now();
        for (let i = 0; i < steps; i++) {
          game.step(now + i * 16.6667, 16.6667);
        }
        updateWindowGameState();
      },
      pause() {
        game.scene.pause("TabletopScene");
      },
      resume() {
        game.scene.resume("TabletopScene");
      },
      startGame,
      selectLevel,
      placeTileInSlot(cardId, slotIndex) {
        if (!tabletopScene) return false;
        return tabletopScene.placeCardInSlot(cardId, slotIndex, false);
      },
      runChain() {
        tabletopScene?.runChain();
      },
      resetTrack() {
        tabletopScene?.resetTrack();
      }
    };
    function updateWindowGameState() {
      gameHandle.state = buildStateSnapshot();
    }
    window.game = gameHandle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTV5TjJZdC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3NjZW5lcy9UYWJsZXRvcFNjZW5lLnRzIiwgIi4uL3NyYy9pY29ucy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IENoYWluRXZhbHVhdGlvbiwgR2FtZUhhbmRsZSwgR2FtZVN0YXRlU25hcHNob3QsIExldmVsRGF0YSwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFRhYmxldG9wU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UYWJsZXRvcFNjZW5lJztcbmltcG9ydCB7IFdvcmtzaG9wQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGF0dGFjaEF1dG9TYXZlLCBsb2FkR2FtZVNhdmUsIHBlcnNpc3RHYW1lU2F2ZSB9IGZyb20gJy4vc3RvcmFnZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGxvY2FsIE9GTCBmb250cyBzbyBDYW52YXMvV2ViR0wgdGV4dCByZW5kZXJzIGNsZWFubHkgb24gZmlyc3QgZnJhbWVcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIEZvbnRGYWNlU2V0IHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBXb3Jrc2hvcEF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHNhdmVEYXRhOiBTYXZlRGF0YSA9IGF3YWl0IGxvYWRHYW1lU2F2ZShMRVZFTFMubGVuZ3RoKTtcbiAgYXR0YWNoQXV0b1NhdmUoKCkgPT4gc2F2ZURhdGEpO1xuXG4gIC8vIERPTSBSZWZlcmVuY2VzXG4gIGNvbnN0IHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IGJ0blBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgY29uc3QgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3QgYWN0aW9uQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FjdGlvbi1iYXInKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3QgbGV2ZWxDYXRlZ29yeUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVsLWNhdGVnb3J5JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBjb25zdCBsZXZlbFRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWwtdGl0bGUnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3QgbGV2ZWxHb2FsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWwtZ29hbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBjb25zdCBsZXZlbFBpbGxzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWwtcGlsbHMnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3Qgc3RhdHVzQ2hpcEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXR1cy1jaGlwJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IGJ0blRvcHBsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9wcGxlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IGJ0blJlc2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3Qgc3RhbGxCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhbGwtYmFubmVyJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IHN0YWxsVGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFsbC10aXRsZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgY29uc3Qgc3RhbGxUYWdFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFsbC10YWcnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIGNvbnN0IHN0YWxsUmVhc29uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhbGwtcmVhc29uJykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIGNvbnN0IGJ0blJldHJ5U3RhbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5LXN0YWxsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3QgdmljdG9yeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IHZpY3RvcnlIZWFkaW5nRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1oZWFkaW5nJykgYXMgSFRNTEhlYWRpbmdFbGVtZW50O1xuICBjb25zdCB2aWN0b3J5U3VidGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXN1YnRpdGxlJykgYXMgSFRNTFBhcmFncmFwaEVsZW1lbnQ7XG4gIGNvbnN0IGNoYWluUmVjYXBFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFpbi1yZWNhcCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBjb25zdCBidG5SZXBsYXlMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IGJ0bk5leHRMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGxldCB0YWJsZXRvcFNjZW5lOiBUYWJsZXRvcFNjZW5lIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzY2VuZVJlYWR5ID0gZmFsc2U7XG5cbiAgY29uc3QgdXBkYXRlTXV0ZUljb24gPSAoKTogdm9pZCA9PiB7XG4gICAgYnRuTXV0ZS50ZXh0Q29udGVudCA9IGF1ZGlvLmlzTXV0ZWQoKSA/ICdBdWRpbzogT2ZmJyA6ICdBdWRpbzogT24nO1xuICB9O1xuICB1cGRhdGVNdXRlSWNvbigpO1xuXG4gIGNvbnN0IHJlbmRlckxldmVsUGlsbHMgPSAoKTogdm9pZCA9PiB7XG4gICAgbGV2ZWxQaWxsc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGFjdGl2ZUlkeCA9IHRhYmxldG9wU2NlbmUgPyB0YWJsZXRvcFNjZW5lLmN1cnJlbnRMZXZlbEluZGV4IDogc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXg7XG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2xldmVsLXBpbGwnO1xuICAgICAgaWYgKGlkeCA9PT0gYWN0aXZlSWR4KSBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBpZiAoc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGx2bC5pZCkpIGJ0bi5jbGFzc0xpc3QuYWRkKCdjb21wbGV0ZWQnKTtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IFN0cmluZyhsdmwuaWQpO1xuICAgICAgYnRuLnRpdGxlID0gYCR7bHZsLmlkfS4gJHtsdmwudGl0bGV9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHNlbGVjdExldmVsKGlkeCk7XG4gICAgICB9KTtcbiAgICAgIGxldmVsUGlsbHNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9O1xuXG4gIGNvbnN0IHN5bmNIdWQgPSAoKTogdm9pZCA9PiB7XG4gICAgaWYgKCF0YWJsZXRvcFNjZW5lKSByZXR1cm47XG4gICAgY29uc3QgbHZsID0gdGFibGV0b3BTY2VuZS5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBwbGFjZWQgPSB0YWJsZXRvcFNjZW5lLmdldFBsYWNlZElkcygpO1xuICAgIGNvbnN0IGZpbGxlZCA9IHBsYWNlZC5maWx0ZXIoQm9vbGVhbikubGVuZ3RoO1xuICAgIGNvbnN0IHRvdGFsID0gcGxhY2VkLmxlbmd0aDtcblxuICAgIGxldmVsQ2F0ZWdvcnlFbC50ZXh0Q29udGVudCA9IGx2bC5jYXRlZ29yeTtcbiAgICBsZXZlbENhdGVnb3J5RWwuY2xhc3NOYW1lID0gYGNhdGVnb3J5LWJhZGdlICR7bHZsLmNhdGVnb3J5LnRvTG93ZXJDYXNlKCl9YDtcbiAgICBsZXZlbFRpdGxlRWwudGV4dENvbnRlbnQgPSBgJHtsdmwuaWR9LiAke2x2bC50aXRsZX1gO1xuICAgIGxldmVsR29hbEVsLnRleHRDb250ZW50ID0gbHZsLnByb21wdDtcblxuICAgIGNvbnN0IGlzUGxheWluZyA9IHRhYmxldG9wU2NlbmUuc2NyZWVuID09PSAncGxheWluZycgfHwgdGFibGV0b3BTY2VuZS5zY3JlZW4gPT09ICdzdGFsbGVkJztcbiAgICBjb25zdCBpc0FuaW1hdGluZyA9IHRhYmxldG9wU2NlbmUuc2NyZWVuID09PSAnYW5pbWF0aW5nJztcbiAgICBjb25zdCBpc1RpdGxlID0gdGFibGV0b3BTY2VuZS5zY3JlZW4gPT09ICd0aXRsZSc7XG5cbiAgICB0b3BIdWQuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsICFpc1RpdGxlKTtcbiAgICBhY3Rpb25CYXIuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsICFpc1RpdGxlICYmIHRhYmxldG9wU2NlbmUuc2NyZWVuICE9PSAndmljdG9yeScpO1xuXG4gICAgYnRuVG9wcGxlLmRpc2FibGVkID0gaXNBbmltYXRpbmc7XG4gICAgYnRuVG9wcGxlLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5LXB1bHNlJywgaXNQbGF5aW5nICYmIGZpbGxlZCA9PT0gdG90YWwpO1xuXG4gICAgaWYgKGlzQW5pbWF0aW5nKSB7XG4gICAgICBzdGF0dXNDaGlwRWwudGV4dENvbnRlbnQgPSAnUnVubmluZyBjaGFpbiByZWFjdGlvblx1MjAyNic7XG4gICAgfSBlbHNlIGlmIChmaWxsZWQgPT09IDApIHtcbiAgICAgIHN0YXR1c0NoaXBFbC50ZXh0Q29udGVudCA9XG4gICAgICAgIGx2bC5yZWRIZXJyaW5ncy5sZW5ndGggPiAwXG4gICAgICAgICAgPyBgUGxhY2UgJHt0b3RhbH0gdHJ1ZSBjYXVzZXMgKHNraXAgJHtsdmwucmVkSGVycmluZ3MubGVuZ3RofSBjb2luY2lkZW5jZXMhKWBcbiAgICAgICAgICA6IGBQbGFjZSAke3RvdGFsfSB0aWxlcyBpbiBDYXVzZSBcdTIxOTIgRWZmZWN0IG9yZGVyYDtcbiAgICB9IGVsc2UgaWYgKGZpbGxlZCA8IHRvdGFsKSB7XG4gICAgICBzdGF0dXNDaGlwRWwudGV4dENvbnRlbnQgPSBgJHtmaWxsZWR9IG9mICR7dG90YWx9IHNsb3RzIHdpcmVkYDtcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhdHVzQ2hpcEVsLnRleHRDb250ZW50ID0gJ0FsbCBzbG90cyB3aXJlZCEgSGl0IFRvcHBsZSB0byB0ZXN0ISc7XG4gICAgfVxuXG4gICAgaWYgKHRhYmxldG9wU2NlbmUuc2NyZWVuICE9PSAnc3RhbGxlZCcpIHtcbiAgICAgIHN0YWxsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9XG4gICAgaWYgKHRhYmxldG9wU2NlbmUuc2NyZWVuICE9PSAndmljdG9yeScpIHtcbiAgICAgIHZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9XG5cbiAgICByZW5kZXJMZXZlbFBpbGxzKCk7XG4gICAgdXBkYXRlV2luZG93R2FtZVN0YXRlKCk7XG4gIH07XG5cbiAgY29uc3Qgc2hvd1N0YWxsQmFubmVyID0gKGV2YWxSZXN1bHQ6IENoYWluRXZhbHVhdGlvbik6IHZvaWQgPT4ge1xuICAgIHN0YWxsVGl0bGVFbC50ZXh0Q29udGVudCA9IGV2YWxSZXN1bHQuc3RhbGxUaXRsZTtcbiAgICBzdGFsbFRhZ0VsLnRleHRDb250ZW50ID0gZXZhbFJlc3VsdC5zdGFsbFRhZztcbiAgICBzdGFsbFJlYXNvbkVsLnRleHRDb250ZW50ID0gZXZhbFJlc3VsdC5zdGFsbFJlYXNvbjtcbiAgICBzdGFsbEJhbm5lci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgc3luY0h1ZCgpO1xuICB9O1xuXG4gIGNvbnN0IHNob3dWaWN0b3J5TW9kYWwgPSAobGV2ZWw6IExldmVsRGF0YSk6IHZvaWQgPT4ge1xuICAgIGlmICghc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGxldmVsLmlkKSkge1xuICAgICAgc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLnB1c2gobGV2ZWwuaWQpO1xuICAgIH1cbiAgICBzYXZlRGF0YS50b3RhbENsZWFycyArPSAxO1xuICAgIHZvaWQgcGVyc2lzdEdhbWVTYXZlKHNhdmVEYXRhKTtcblxuICAgIGNvbnN0IGlzTGFzdCA9IHRhYmxldG9wU2NlbmUgPyB0YWJsZXRvcFNjZW5lLmN1cnJlbnRMZXZlbEluZGV4ID49IExFVkVMUy5sZW5ndGggLSAxIDogZmFsc2U7XG4gICAgdmljdG9yeUhlYWRpbmdFbC50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdcdUQ4M0NcdURGQzYgV29ya3Nob3AgTWFzdGVyIScgOiAnXHVEODNEXHVERDE0IENoYWluIENvbXBsZXRlISc7XG4gICAgdmljdG9yeVN1YnRpdGxlRWwudGV4dENvbnRlbnQgPSBsZXZlbC5zdW1tYXJ5O1xuXG4gICAgY2hhaW5SZWNhcEVsLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGFsbFN0ZXBzID0gW2xldmVsLnRyaWdnZXIsIC4uLmxldmVsLnNvbHV0aW9uXTtcbiAgICBhbGxTdGVwcy5mb3JFYWNoKChzdGVwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICdyZWNhcC1zdGVwJztcbiAgICAgIGNvbnN0IGJhZGdlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgYmFkZ2UuY2xhc3NOYW1lID0gaWR4ID09PSAwID8gJ3JlY2FwLW51bSB0cmlnZ2VyJyA6ICdyZWNhcC1udW0nO1xuICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBpZHggPT09IDAgPyAnXHUyNUI2JyA6IFN0cmluZyhpZHgpO1xuICAgICAgY29uc3QgdGV4dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHRleHQudGV4dENvbnRlbnQgPSBpZHggPT09IDAgPyBgJHtzdGVwLmxhYmVsfWAgOiBgXHUyMTkyICR7c3RlcC5sYWJlbH1gO1xuICAgICAgcm93LmFwcGVuZChiYWRnZSwgdGV4dCk7XG4gICAgICBjaGFpblJlY2FwRWwuYXBwZW5kQ2hpbGQocm93KTtcbiAgICB9KTtcblxuICAgIGJ0bk5leHRMZXZlbC50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdQbGF5IEFnYWluIGZyb20gTGV2ZWwgMScgOiAnTmV4dCBMZXZlbCBcdTIxOTInO1xuICAgIHZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICBzeW5jSHVkKCk7XG4gIH07XG5cbiAgY29uc3Qgc3RhcnRHYW1lID0gKCk6IHZvaWQgPT4ge1xuICAgIGlmICghc2NlbmVSZWFkeSB8fCAhdGFibGV0b3BTY2VuZSkgcmV0dXJuO1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRhYmxldG9wU2NlbmUuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgc3luY0h1ZCgpO1xuICB9O1xuXG4gIGNvbnN0IHNlbGVjdExldmVsID0gKGluZGV4OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBpZiAoIXRhYmxldG9wU2NlbmUpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXggPSBjbGFtcGVkO1xuICAgIHZvaWQgcGVyc2lzdEdhbWVTYXZlKHNhdmVEYXRhKTtcbiAgICBzdGFsbEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0YWJsZXRvcFNjZW5lLmxvYWRMZXZlbChjbGFtcGVkLCBmYWxzZSk7XG4gICAgc3luY0h1ZCgpO1xuICB9O1xuXG4gIC8vIFdpcmUgVUkgRXZlbnRzXG4gIGJ0blBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBzdGFydEdhbWUpO1xuICB0aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgIGlmIChlLnRhcmdldCA9PT0gdGl0bGVPdmVybGF5ICYmIHNjZW5lUmVhZHkpIHN0YXJ0R2FtZSgpO1xuICB9KTtcblxuICBidG5Ub3BwbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgaWYgKCF0YWJsZXRvcFNjZW5lKSByZXR1cm47XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0YWJsZXRvcFNjZW5lLnJ1bkNoYWluKCk7XG4gIH0pO1xuXG4gIGJ0blJlc2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGlmICghdGFibGV0b3BTY2VuZSkgcmV0dXJuO1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc3RhbGxCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRhYmxldG9wU2NlbmUucmVzZXRUcmFjaygpO1xuICB9KTtcblxuICBidG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB1cGRhdGVNdXRlSWNvbigpO1xuICAgIHVwZGF0ZVdpbmRvd0dhbWVTdGF0ZSgpO1xuICB9KTtcblxuICBidG5SZXRyeVN0YWxsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGlmICghdGFibGV0b3BTY2VuZSkgcmV0dXJuO1xuICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHN0YWxsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0YWJsZXRvcFNjZW5lLnJlY292ZXJGcm9tU3RhbGwoKTtcbiAgfSk7XG5cbiAgYnRuUmVwbGF5TGV2ZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgaWYgKCF0YWJsZXRvcFNjZW5lKSByZXR1cm47XG4gICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgc2VsZWN0TGV2ZWwodGFibGV0b3BTY2VuZS5jdXJyZW50TGV2ZWxJbmRleCk7XG4gIH0pO1xuXG4gIGJ0bk5leHRMZXZlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBpZiAoIXRhYmxldG9wU2NlbmUpIHJldHVybjtcbiAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICBjb25zdCBuZXh0SWR4ID0gKHRhYmxldG9wU2NlbmUuY3VycmVudExldmVsSW5kZXggKyAxKSAlIExFVkVMUy5sZW5ndGg7XG4gICAgc2VsZWN0TGV2ZWwobmV4dElkeCk7XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKCFzY2VuZVJlYWR5IHx8ICF0YWJsZXRvcFNjZW5lKSByZXR1cm47XG4gICAgaWYgKHRhYmxldG9wU2NlbmUuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc3RhcnRHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICBpZiAodGFibGV0b3BTY2VuZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRhYmxldG9wU2NlbmUucnVuQ2hhaW4oKTtcbiAgICAgIH0gZWxzZSBpZiAodGFibGV0b3BTY2VuZS5zY3JlZW4gPT09ICdzdGFsbGVkJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHN0YWxsQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgICAgdGFibGV0b3BTY2VuZS5yZWNvdmVyRnJvbVN0YWxsKCk7XG4gICAgICB9IGVsc2UgaWYgKHRhYmxldG9wU2NlbmUuc2NyZWVuID09PSAndmljdG9yeScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzZWxlY3RMZXZlbCgodGFibGV0b3BTY2VuZS5jdXJyZW50TGV2ZWxJbmRleCArIDEpICUgTEVWRUxTLmxlbmd0aCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHtcbiAgICAgIGlmICh0YWJsZXRvcFNjZW5lLnNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHRhYmxldG9wU2NlbmUuc2NyZWVuID09PSAnc3RhbGxlZCcpIHtcbiAgICAgICAgdGFibGV0b3BTY2VuZS5yZXNldFRyYWNrKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHVwZGF0ZU11dGVJY29uKCk7XG4gICAgICB1cGRhdGVXaW5kb3dHYW1lU3RhdGUoKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEJvb3QgUGhhc2VyIDQgR2FtZVxuICBjb25zdCBzY2VuZUluc3RhbmNlID0gbmV3IFRhYmxldG9wU2NlbmUoKTtcbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxZDRkM2UnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVJbnN0YW5jZV0sXG4gIH0pO1xuXG4gIC8vIFBhc3MgY2FsbGJhY2tzIHZpYSBzY2VuZSBzdGFydCBvbmNlIGJvb3RlZFxuICBnYW1lLnNjZW5lLnN0YXJ0KCdUYWJsZXRvcFNjZW5lJywge1xuICAgIGxldmVsSW5kZXg6IHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgYXVkaW8sXG4gICAgICBvblJlYWR5OiAoKSA9PiB7XG4gICAgICAgIHRhYmxldG9wU2NlbmUgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdUYWJsZXRvcFNjZW5lJykgYXMgVGFibGV0b3BTY2VuZTtcbiAgICAgICAgc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgICAgIGJ0blBsYXkuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgICAgYnRuUGxheS50ZXh0Q29udGVudCA9ICdcdTI1QjYgUGxheSBXb3Jrc2hvcCc7XG4gICAgICAgIHN5bmNIdWQoKTtcbiAgICAgIH0sXG4gICAgICBvblN0YXRlQ2hhbmdlOiAoKSA9PiB7XG4gICAgICAgIHN5bmNIdWQoKTtcbiAgICAgIH0sXG4gICAgICBvbkNoYWluU3RhbGxlZDogKGV2YWxSZXN1bHQ6IENoYWluRXZhbHVhdGlvbikgPT4ge1xuICAgICAgICBzaG93U3RhbGxCYW5uZXIoZXZhbFJlc3VsdCk7XG4gICAgICB9LFxuICAgICAgb25MZXZlbENvbXBsZXRlOiAobGV2ZWw6IExldmVsRGF0YSkgPT4ge1xuICAgICAgICBzaG93VmljdG9yeU1vZGFsKGxldmVsKTtcbiAgICAgIH0sXG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gUmVnaXN0ZXIgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgY29uc3QgYnVpbGRTdGF0ZVNuYXBzaG90ID0gKCk6IEdhbWVTdGF0ZVNuYXBzaG90ID0+IHtcbiAgICBjb25zdCBsdmwgPSB0YWJsZXRvcFNjZW5lID8gdGFibGV0b3BTY2VuZS5nZXRDdXJyZW50TGV2ZWwoKSA6IExFVkVMU1swXTtcbiAgICBjb25zdCBwbGFjZWQgPSB0YWJsZXRvcFNjZW5lID8gdGFibGV0b3BTY2VuZS5nZXRQbGFjZWRJZHMoKSA6IFtdO1xuICAgIGNvbnN0IHNjcmVlbiA9IHRhYmxldG9wU2NlbmUgPyB0YWJsZXRvcFNjZW5lLnNjcmVlbiA6ICd0aXRsZSc7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHNjb3JlOiBzYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMubGVuZ3RoICogMTAwLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBsZXZlbEluZGV4OiB0YWJsZXRvcFNjZW5lID8gdGFibGV0b3BTY2VuZS5jdXJyZW50TGV2ZWxJbmRleCA6IDAsXG4gICAgICBsZXZlbElkOiBsdmwuaWQsXG4gICAgICBsZXZlbFRpdGxlOiBsdmwudGl0bGUsXG4gICAgICBjb21wbGV0ZWRMZXZlbHM6IFsuLi5zYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHNdLFxuICAgICAgcGxhY2VkSWRzOiBwbGFjZWQsXG4gICAgICB0b3RhbFNsb3RzOiBsdmwuc29sdXRpb24ubGVuZ3RoLFxuICAgICAgZmlsbGVkU2xvdHM6IHBsYWNlZC5maWx0ZXIoQm9vbGVhbikubGVuZ3RoLFxuICAgICAgbXV0ZWQ6IGF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgfTtcbiAgfTtcblxuICBjb25zdCBnYW1lSGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIHN0YXRlOiBidWlsZFN0YXRlU25hcHNob3QoKSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBnYW1lLnN0ZXAobm93ICsgaSAqIDE2LjY2NjcsIDE2LjY2NjcpO1xuICAgICAgfVxuICAgICAgdXBkYXRlV2luZG93R2FtZVN0YXRlKCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ1RhYmxldG9wU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdUYWJsZXRvcFNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUsXG4gICAgc2VsZWN0TGV2ZWwsXG4gICAgcGxhY2VUaWxlSW5TbG90KGNhcmRJZDogc3RyaW5nLCBzbG90SW5kZXg6IG51bWJlcikge1xuICAgICAgaWYgKCF0YWJsZXRvcFNjZW5lKSByZXR1cm4gZmFsc2U7XG4gICAgICByZXR1cm4gdGFibGV0b3BTY2VuZS5wbGFjZUNhcmRJblNsb3QoY2FyZElkLCBzbG90SW5kZXgsIGZhbHNlKTtcbiAgICB9LFxuICAgIHJ1bkNoYWluKCkge1xuICAgICAgdGFibGV0b3BTY2VuZT8ucnVuQ2hhaW4oKTtcbiAgICB9LFxuICAgIHJlc2V0VHJhY2soKSB7XG4gICAgICB0YWJsZXRvcFNjZW5lPy5yZXNldFRyYWNrKCk7XG4gICAgfSxcbiAgfTtcblxuICBmdW5jdGlvbiB1cGRhdGVXaW5kb3dHYW1lU3RhdGUoKTogdm9pZCB7XG4gICAgZ2FtZUhhbmRsZS5zdGF0ZSA9IGJ1aWxkU3RhdGVTbmFwc2hvdCgpO1xuICB9XG5cbiAgd2luZG93LmdhbWUgPSBnYW1lSGFuZGxlO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgeyBDaGFpbkV2YWx1YXRpb24sIEV2ZW50Q2FyZERhdGEsIExldmVsRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERhdGFbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnVGhlIFdhdGVyIEN5Y2xlJyxcbiAgICBjYXRlZ29yeTogJ1NjaWVuY2UnLFxuICAgIHByb21wdDogJ1RyYWNlIGhvdyBzdW5zaGluZSB0dXJucyBvY2VhbiB3YXRlciBpbnRvIGdhcmRlbiByYWluIScsXG4gICAgdHJpZ2dlcjoge1xuICAgICAgaWQ6ICdsMV90cmlnZ2VyJyxcbiAgICAgIGxhYmVsOiAnU3VuIGhlYXRzIG9jZWFuIHdhdGVyJyxcbiAgICAgIGljb246ICdzdW5fb2NlYW4nLFxuICAgIH0sXG4gICAgc29sdXRpb246IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsMV9zMScsXG4gICAgICAgIGxhYmVsOiAnV2F0ZXIgZXZhcG9yYXRlcyBpbnRvIHZhcG9yJyxcbiAgICAgICAgaWNvbjogJ3ZhcG9yJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDFfczInLFxuICAgICAgICBsYWJlbDogJ1ZhcG9yIGNvb2xzIGludG8gY2xvdWRzJyxcbiAgICAgICAgaWNvbjogJ2Nsb3VkcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wxX3MzJyxcbiAgICAgICAgbGFiZWw6ICdSYWluIGZhbGxzIG9uIHRoZSBnYXJkZW4nLFxuICAgICAgICBpY29uOiAncmFpbl9nYXJkZW4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJlZEhlcnJpbmdzOiBbXSxcbiAgICBzdW1tYXJ5OiAnU29sYXIgaGVhdCBtYWtlcyBvY2VhbiB3YXRlciBldmFwb3JhdGUsIHJpc2UgYW5kIGNvb2wgaW50byBjbG91ZHMsIGFuZCBmYWxsIGJhY2sgZG93biBhcyByYWluIScsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ0Nvb2tpZSBCYWtpbmcgTWl4LVVwJyxcbiAgICBjYXRlZ29yeTogJ1N0b3J5JyxcbiAgICBwcm9tcHQ6ICdGb2xsb3cgdGhlIGtpdGNoZW4gY2hhaW4gcmVhY3Rpb24gZnJvbSBvbmUgdGlueSBtaXN0YWtlIScsXG4gICAgdHJpZ2dlcjoge1xuICAgICAgaWQ6ICdsMl90cmlnZ2VyJyxcbiAgICAgIGxhYmVsOiAnRm9yZ290IHRvIHNldCB0aGUgdGltZXInLFxuICAgICAgaWNvbjogJ3RpbWVyJyxcbiAgICB9LFxuICAgIHNvbHV0aW9uOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDJfczEnLFxuICAgICAgICBsYWJlbDogJ0Nvb2tpZXMgYmFrZSB3YXkgdG9vIGxvbmcnLFxuICAgICAgICBpY29uOiAnY29va2llc19vdmVuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDJfczInLFxuICAgICAgICBsYWJlbDogJ1Ntb2tlIGFsYXJtIHN0YXJ0cyBiZWVwaW5nJyxcbiAgICAgICAgaWNvbjogJ3Ntb2tlX2FsYXJtJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDJfczMnLFxuICAgICAgICBsYWJlbDogJ0V2ZXJ5b25lIG9wZW5zIHRoZSB3aW5kb3dzJyxcbiAgICAgICAgaWNvbjogJ29wZW5fd2luZG93JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICByZWRIZXJyaW5nczogW10sXG4gICAgc3VtbWFyeTogJ0ZvcmdldHRpbmcgdGhlIHRpbWVyIGNhdXNlZCBvdmVyYmFrZWQgY29va2llcywgd2hpY2ggc2V0IG9mZiB0aGUgc21va2UgYWxhcm0gYW5kIHNlbnQgZXZlcnlvbmUgcnVzaGluZyB0byBhaXIgb3V0IHRoZSBraXRjaGVuIScsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ0JlZXMgJiBBcHBsZSBCbG9zc29tcycsXG4gICAgY2F0ZWdvcnk6ICdTY2llbmNlJyxcbiAgICBwcm9tcHQ6ICdXYXRjaCBvdXQgZm9yIGNvaW5jaWRlbmNlcyEgT25seSB0cnVlIGNhdXNlcyBncm93IGFwcGxlcy4nLFxuICAgIHRyaWdnZXI6IHtcbiAgICAgIGlkOiAnbDNfdHJpZ2dlcicsXG4gICAgICBsYWJlbDogJ1NwcmluZyBmbG93ZXJzIGJsb29tJyxcbiAgICAgIGljb246ICdmbG93ZXInLFxuICAgIH0sXG4gICAgc29sdXRpb246IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsM19zMScsXG4gICAgICAgIGxhYmVsOiAnQmVlcyB2aXNpdCB0byBzaXAgbmVjdGFyJyxcbiAgICAgICAgaWNvbjogJ2JlZScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wzX3MyJyxcbiAgICAgICAgbGFiZWw6ICdQb2xsZW4gc3RpY2tzIHRvIGJlZSBsZWdzJyxcbiAgICAgICAgaWNvbjogJ3BvbGxlbicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2wzX3MzJyxcbiAgICAgICAgbGFiZWw6ICdGbG93ZXJzIGdyb3cgaW50byBhcHBsZXMnLFxuICAgICAgICBpY29uOiAnYXBwbGUnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJlZEhlcnJpbmdzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDNfcmgxJyxcbiAgICAgICAgbGFiZWw6ICdBIGNsb3VkIHBhc3NlcyBvdmVyaGVhZCcsXG4gICAgICAgIGljb246ICdwYXNzaW5nX2Nsb3VkJyxcbiAgICAgICAgaXNSZWRIZXJyaW5nOiB0cnVlLFxuICAgICAgICByZWRIZXJyaW5nUmVhc29uOlxuICAgICAgICAgICdDb2luY2lkZW5jZSEgQSBjbG91ZCBkcmlmdGluZyBieSBoYXBwZW5lZCBvbiB0aGUgc2FtZSBzcHJpbmcgZGF5LCBidXQgaXQgZGlkblx1MjAxOXQgYnJpbmcgYmVlcyBvciBwb2xsaW5hdGUgdGhlIGZsb3dlcnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDNfcmgyJyxcbiAgICAgICAgbGFiZWw6ICdBIHNxdWlycmVsIGNsaW1icyBhIHRyZWUnLFxuICAgICAgICBpY29uOiAnc3F1aXJyZWwnLFxuICAgICAgICBpc1JlZEhlcnJpbmc6IHRydWUsXG4gICAgICAgIHJlZEhlcnJpbmdSZWFzb246XG4gICAgICAgICAgJ0NvaW5jaWRlbmNlISBTcXVpcnJlbHMgbGl2ZSBuZWFyIG9yY2hhcmRzLCBidXQgY2xpbWJpbmcgYSBicmFuY2ggZG9lc25cdTIwMTl0IGNhcnJ5IHBvbGxlbiBiZXR3ZWVuIGZsb3dlcnMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBzdW1tYXJ5OiAnQmxvb21pbmcgZmxvd2VycyBhdHRyYWN0IGJlZXMgZm9yIG5lY3RhcjsgcG9sbGVuIHN0aWNrcyB0byB0aGVpciBsZWdzIGFuZCBwb2xsaW5hdGVzIGJsb3Nzb21zIHNvIHRoZXkgY2FuIGdyb3cgaW50byBhcHBsZXMhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHRpdGxlOiAnUmFpbiBvbiB0aGUgQmFyZSBIaWxsJyxcbiAgICBjYXRlZ29yeTogJ1NjaWVuY2UnLFxuICAgIHByb21wdDogJ0xpbmsgaG93IGVyb3Npb24gY2hhbmdlcyBhIHN0cmVhbVx1MjAxNGxlYXZlIGNvaW5jaWRlbmNlcyBiZWhpbmQhJyxcbiAgICB0cmlnZ2VyOiB7XG4gICAgICBpZDogJ2w0X3RyaWdnZXInLFxuICAgICAgbGFiZWw6ICdIZWF2eSByYWluIGhpdHMgYmFyZSBoaWxsJyxcbiAgICAgIGljb246ICdyYWluX2hpbGwnLFxuICAgIH0sXG4gICAgc29sdXRpb246IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNF9zMScsXG4gICAgICAgIGxhYmVsOiAnTG9vc2Ugc29pbCB3YXNoZXMgZG93bicsXG4gICAgICAgIGljb246ICd3YXNoX3NvaWwnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNF9zMicsXG4gICAgICAgIGxhYmVsOiAnU3RyZWFtIHdhdGVyIHR1cm5zIG11ZGR5JyxcbiAgICAgICAgaWNvbjogJ211ZGR5X3N0cmVhbScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w0X3MzJyxcbiAgICAgICAgbGFiZWw6ICdGaXNoIHN3aW0gdG8gY2xlYXIgcG9vbHMnLFxuICAgICAgICBpY29uOiAnZmlzaCcsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcmVkSGVycmluZ3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNF9yaDEnLFxuICAgICAgICBsYWJlbDogJ0EgZnJvZyBjcm9ha3Mgb24gYSBsb2cnLFxuICAgICAgICBpY29uOiAnZnJvZycsXG4gICAgICAgIGlzUmVkSGVycmluZzogdHJ1ZSxcbiAgICAgICAgcmVkSGVycmluZ1JlYXNvbjpcbiAgICAgICAgICAnQ29pbmNpZGVuY2UhIEZyb2dzIGxvdmUgcmFpbnkgZGF5cywgYnV0IGNyb2FraW5nIG9uIGEgbG9nIGRpZG5cdTIwMTl0IHdhc2ggc29pbCBpbnRvIHRoZSB3YXRlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNF9yaDInLFxuICAgICAgICBsYWJlbDogJ0hpa2VyIHB1dHMgb24geWVsbG93IGNvYXQnLFxuICAgICAgICBpY29uOiAncmFpbmNvYXQnLFxuICAgICAgICBpc1JlZEhlcnJpbmc6IHRydWUsXG4gICAgICAgIHJlZEhlcnJpbmdSZWFzb246XG4gICAgICAgICAgJ0NvaW5jaWRlbmNlISBBIGhpa2VyIHdlYXJpbmcgYSByYWluY29hdCBoYXBwZW5zIGR1cmluZyByYWluLCBidXQgaXQgZG9lc25cdTIwMTl0IGNhdXNlIHRoZSBzdHJlYW0gdG8gdHVybiBtdWRkeS4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHN1bW1hcnk6ICdIZWF2eSByYWluIHdhc2hlcyBsb29zZSBzb2lsIG9mZiBhIGJhcmUgaGlsbCBpbnRvIHRoZSBzdHJlYW0sIG11ZGR5aW5nIHRoZSB3YXRlciBzbyBmaXNoIG1vdmUgdG8gY2xlYXJlciBwb29scy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgdGl0bGU6ICdUaGUgQ29iYmxlc3RvbmUgUm9hZCcsXG4gICAgY2F0ZWdvcnk6ICdIaXN0b3J5JyxcbiAgICBwcm9tcHQ6ICdTZWUgaG93IGEgbXVkZHkgcHJvYmxlbSBzcGFya2VkIGEgY2xldmVyIHRvd24gaW52ZW50aW9uIScsXG4gICAgdHJpZ2dlcjoge1xuICAgICAgaWQ6ICdsNV90cmlnZ2VyJyxcbiAgICAgIGxhYmVsOiAnSGVhdnkgcmFpbiBmbG9vZHMgcm9hZCcsXG4gICAgICBpY29uOiAnZmxvb2Rfcm9hZCcsXG4gICAgfSxcbiAgICBzb2x1dGlvbjogW1xuICAgICAge1xuICAgICAgICBpZDogJ2w1X3MxJyxcbiAgICAgICAgbGFiZWw6ICdXYWdvbnMgZ2V0IHN0dWNrIGluIG11ZCcsXG4gICAgICAgIGljb246ICdzdHVja193YWdvbicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w1X3MyJyxcbiAgICAgICAgbGFiZWw6ICdUb3duIGxheXMgZG93biBmbGF0IHN0b25lcycsXG4gICAgICAgIGljb246ICdmbGF0X3N0b25lcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w1X3MzJyxcbiAgICAgICAgbGFiZWw6ICdDYXJ0cyByb2xsIHNtb290aCB0byBtYXJrZXQnLFxuICAgICAgICBpY29uOiAnbWFya2V0X2NhcnQnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJlZEhlcnJpbmdzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDVfcmgxJyxcbiAgICAgICAgbGFiZWw6ICdUb3duIGNsb2NrIHN0cmlrZXMgbm9vbicsXG4gICAgICAgIGljb246ICd0b3duX2Nsb2NrJyxcbiAgICAgICAgaXNSZWRIZXJyaW5nOiB0cnVlLFxuICAgICAgICByZWRIZXJyaW5nUmVhc29uOlxuICAgICAgICAgICdDb2luY2lkZW5jZSEgVGhlIGNsb2NrIHN0cmlrZXMgbm9vbiBldmVyeSBkYXlcdTIwMTR3aGV0aGVyIHRoZSByb2FkIGlzIG11ZGR5IG9yIHBhdmVkIHdpdGggc3RvbmVzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w1X3JoMicsXG4gICAgICAgIGxhYmVsOiAnQmFrZXJzIHNlbGwgd2FybSBicmVhZCcsXG4gICAgICAgIGljb246ICd3YXJtX2JyZWFkJyxcbiAgICAgICAgaXNSZWRIZXJyaW5nOiB0cnVlLFxuICAgICAgICByZWRIZXJyaW5nUmVhc29uOlxuICAgICAgICAgICdDb2luY2lkZW5jZSEgQmFrZXJzIHdvcmsgYXQgdGhlIG1hcmtldCwgYnV0IHNlbGxpbmcgYnJlYWQgZGlkblx1MjAxOXQgcHVsbCB3YWdvbnMgb3V0IG9mIG11ZCBvciBwYXZlIHRoZSByb2FkLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgc3VtbWFyeTogJ0Zsb29kZWQgcm9hZHMgdHJhcHBlZCB3YWdvbnMgaW4gbXVkLCBpbnNwaXJpbmcgdG93bnNwZW9wbGUgdG8gcGF2ZSB0aGUgcm9hZCB3aXRoIGZsYXQgc3RvbmVzIHNvIGNhcnRzIGNvdWxkIHJvbGwgc21vb3RobHkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIHRpdGxlOiAnV29ya3Nob3AgR2FyZGVuIE1hY2hpbmUnLFxuICAgIGNhdGVnb3J5OiAnU2NpZW5jZScsXG4gICAgcHJvbXB0OiAnR3JhbmQgRmluYWxlISBXaXJlIGEgNC1zdGVwIFJ1YmUtR29sZGJlcmcgZ2FyZGVuIGNvbnRyYXB0aW9uLicsXG4gICAgdHJpZ2dlcjoge1xuICAgICAgaWQ6ICdsNl90cmlnZ2VyJyxcbiAgICAgIGxhYmVsOiAnTWFyYmxlIHJvbGxzIGRvd24gcmFtcCcsXG4gICAgICBpY29uOiAnbWFyYmxlX3JhbXAnLFxuICAgIH0sXG4gICAgc29sdXRpb246IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNl9zMScsXG4gICAgICAgIGxhYmVsOiAnTWFyYmxlIGJ1bXBzIGJyYXNzIGxldmVyJyxcbiAgICAgICAgaWNvbjogJ2xldmVyJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbDZfczInLFxuICAgICAgICBsYWJlbDogJ0xldmVyIHRpcHMgd2F0ZXJpbmcgY2FuJyxcbiAgICAgICAgaWNvbjogJ3dhdGVyaW5nX2NhbicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2w2X3MzJyxcbiAgICAgICAgbGFiZWw6ICdXYXRlciBwb3VycyBvbiBkcnkgc2VlZHMnLFxuICAgICAgICBpY29uOiAnd2F0ZXJfc2VlZHMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNl9zNCcsXG4gICAgICAgIGxhYmVsOiAnR3JlZW4gc3Byb3V0cyBwb3AgdXAnLFxuICAgICAgICBpY29uOiAnc3Byb3V0cycsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcmVkSGVycmluZ3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNl9yaDEnLFxuICAgICAgICBsYWJlbDogJ0EgY2F0IG5hcHMgYnkgdGhlIHdpbmRvdycsXG4gICAgICAgIGljb246ICduYXBfY2F0JyxcbiAgICAgICAgaXNSZWRIZXJyaW5nOiB0cnVlLFxuICAgICAgICByZWRIZXJyaW5nUmVhc29uOlxuICAgICAgICAgICdDb2luY2lkZW5jZSEgVGhlIHNsZWVweSBjYXQgaXMganVzdCB3YXRjaGluZyBuZWFyYnlcdTIwMTRuYXBwaW5nIGRvZXNuXHUyMDE5dCB0aXAgdGhlIGxldmVyIG9yIHdhdGVyIHRoZSBzZWVkcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdsNl9yaDInLFxuICAgICAgICBsYWJlbDogJ0JlbGwgcmluZ3MgZG93biB0aGUgc3RyZWV0JyxcbiAgICAgICAgaWNvbjogJ3N0cmVldF9iZWxsJyxcbiAgICAgICAgaXNSZWRIZXJyaW5nOiB0cnVlLFxuICAgICAgICByZWRIZXJyaW5nUmVhc29uOlxuICAgICAgICAgICdDb2luY2lkZW5jZSEgSGVhcmluZyBhIGRpc3RhbnQgc3RyZWV0IGJlbGwgaGFwcGVuZWQgYXQgdGhlIHNhbWUgdGltZSwgYnV0IGl0IGRpZG5cdTIwMTl0IG1vdmUgYW55IHBhcnQgb2Ygb3VyIG1hY2hpbmUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBzdW1tYXJ5OiAnUm9sbGluZyBlbmVyZ3kgYnVtcGVkIHRoZSBsZXZlciwgdGlwcGVkIHRoZSB3YXRlcmluZyBjYW4sIHNvYWtlZCB0aGUgc2VlZHMsIGFuZCBoZWxwZWQgZ3JlZW4gc3Byb3V0cyBncm93IScsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QWxsRG9ja0NhcmRzKGxldmVsOiBMZXZlbERhdGEpOiBFdmVudENhcmREYXRhW10ge1xuICByZXR1cm4gWy4uLmxldmVsLnNvbHV0aW9uLCAuLi5sZXZlbC5yZWRIZXJyaW5nc107XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmaW5kQ2FyZEJ5SWQobGV2ZWw6IExldmVsRGF0YSwgaWQ6IHN0cmluZyk6IEV2ZW50Q2FyZERhdGEgfCB1bmRlZmluZWQge1xuICBpZiAobGV2ZWwudHJpZ2dlci5pZCA9PT0gaWQpIHJldHVybiBsZXZlbC50cmlnZ2VyO1xuICByZXR1cm4gZ2V0QWxsRG9ja0NhcmRzKGxldmVsKS5maW5kKChjKSA9PiBjLmlkID09PSBpZCk7XG59XG5cbi8qKlxuICogRXZhbHVhdGVzIGEgcGxheWVyJ3MgcGxhY2VkIGRvbWlub2VzIGFnYWluc3QgdGhlIHRydWUgY2F1c2FsIG9yZGVyLlxuICogUmV0dXJucyBleGFjdCBzdGFsbCBpbmRleCBhbmQgYSBraWQtZnJpZW5kbHkgQ2F1c2UtYW5kLUVmZmVjdCBleHBsYW5hdGlvbi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlQ2hhaW4obGV2ZWw6IExldmVsRGF0YSwgcGxhY2VkSWRzOiAoc3RyaW5nIHwgbnVsbClbXSk6IENoYWluRXZhbHVhdGlvbiB7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbGV2ZWwuc29sdXRpb24ubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBwbGFjZWRJZCA9IHBsYWNlZElkc1tpXTtcbiAgICBjb25zdCBleHBlY3RlZCA9IGxldmVsLnNvbHV0aW9uW2ldO1xuICAgIGNvbnN0IHByZXZMYWJlbCA9IGkgPT09IDAgPyBsZXZlbC50cmlnZ2VyLmxhYmVsIDogbGV2ZWwuc29sdXRpb25baSAtIDFdLmxhYmVsO1xuXG4gICAgaWYgKCFwbGFjZWRJZCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb2s6IGZhbHNlLFxuICAgICAgICBzdGFsbFNsb3RJbmRleDogaSxcbiAgICAgICAgc3RhbGxUYWc6ICdFbXB0eSBTbG90JyxcbiAgICAgICAgc3RhbGxUaXRsZTogJ1x1RDgzRFx1RENBOCBUcmFjayBHYXAhJyxcbiAgICAgICAgc3RhbGxSZWFzb246IGBTbG90ICR7aSArIDF9IGlzIGVtcHR5ISBQbGFjZSB0aGUgZG9taW5vIGNhdXNlZCBieSBcIiR7cHJldkxhYmVsfVwiLmAsXG4gICAgICAgIHZhbGlkU2xvdENvdW50OiBpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAocGxhY2VkSWQgPT09IGV4cGVjdGVkLmlkKSB7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG5cbiAgICBjb25zdCBwbGFjZWRDYXJkID0gZmluZENhcmRCeUlkKGxldmVsLCBwbGFjZWRJZCk7XG4gICAgaWYgKCFwbGFjZWRDYXJkKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBvazogZmFsc2UsXG4gICAgICAgIHN0YWxsU2xvdEluZGV4OiBpLFxuICAgICAgICBzdGFsbFRhZzogJ0Jyb2tlbiBMaW5rJyxcbiAgICAgICAgc3RhbGxUaXRsZTogJ1x1RDgzRFx1RENBOCBDaGFpbiBTdGFsbGVkIScsXG4gICAgICAgIHN0YWxsUmVhc29uOiBgXCIke3ByZXZMYWJlbH1cIiBkb2Vzbid0IGRpcmVjdGx5IGNhdXNlIHRoYXQgc3RlcC4gVHJ5IGFub3RoZXIgdGlsZSFgLFxuICAgICAgICB2YWxpZFNsb3RDb3VudDogaSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKHBsYWNlZENhcmQuaXNSZWRIZXJyaW5nKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBvazogZmFsc2UsXG4gICAgICAgIHN0YWxsU2xvdEluZGV4OiBpLFxuICAgICAgICBzdGFsbFRhZzogJ0NvaW5jaWRlbmNlIScsXG4gICAgICAgIHN0YWxsVGl0bGU6ICdcdUQ4M0RcdURDQTggTm90IGEgVHJ1ZSBDYXVzZSEnLFxuICAgICAgICBzdGFsbFJlYXNvbjpcbiAgICAgICAgICBwbGFjZWRDYXJkLnJlZEhlcnJpbmdSZWFzb24gfHxcbiAgICAgICAgICBgXCIke3BsYWNlZENhcmQubGFiZWx9XCIgaGFwcGVuZWQgYXJvdW5kIHRoZSBzYW1lIHRpbWUsIGJ1dCBpdCBkaWRuJ3QgY2F1c2UgdGhlIG5leHQgc3RlcCEgTW92ZSBpdCBiYWNrIHRvIHRoZSB0cmF5LmAsXG4gICAgICAgIHZhbGlkU2xvdENvdW50OiBpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBWYWxpZCBldmVudCB0aWxlLCBidXQgcGxhY2VkIGluIHRoZSB3cm9uZyBvcmRlclxuICAgIGNvbnN0IHRydWVJbmRleCA9IGxldmVsLnNvbHV0aW9uLmZpbmRJbmRleCgocykgPT4gcy5pZCA9PT0gcGxhY2VkSWQpO1xuICAgIGlmICh0cnVlSW5kZXggPiBpKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBvazogZmFsc2UsXG4gICAgICAgIHN0YWxsU2xvdEluZGV4OiBpLFxuICAgICAgICBzdGFsbFRhZzogJ1NraXBwZWQgU3RlcCcsXG4gICAgICAgIHN0YWxsVGl0bGU6ICdcdUQ4M0RcdURDQTggTWlzc2luZyBNaWRkbGUgU3RlcCEnLFxuICAgICAgICBzdGFsbFJlYXNvbjogYFwiJHtwcmV2TGFiZWx9XCIgZG9lc24ndCBqdW1wIHN0cmFpZ2h0IHRvIFwiJHtwbGFjZWRDYXJkLmxhYmVsfVwiLiBTb21ldGhpbmcgbmVlZHMgdG8gaGFwcGVuIGluIGJldHdlZW4gZmlyc3QhYCxcbiAgICAgICAgdmFsaWRTbG90Q291bnQ6IGksXG4gICAgICB9O1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICBvazogZmFsc2UsXG4gICAgICBzdGFsbFNsb3RJbmRleDogaSxcbiAgICAgIHN0YWxsVGFnOiAnT3V0IG9mIE9yZGVyJyxcbiAgICAgIHN0YWxsVGl0bGU6ICdcdUQ4M0RcdURDQTggQ2F1c2UgJiBFZmZlY3QgU3dhcHBlZCEnLFxuICAgICAgc3RhbGxSZWFzb246IGBDaGVjayB0aGUgb3JkZXIhIFwiJHtwbGFjZWRDYXJkLmxhYmVsfVwiIGhhcHBlbnMgZWFybGllciBpbiB0aGUgY2hhaW4sIG5vdCBhZnRlciBcIiR7cHJldkxhYmVsfVwiLmAsXG4gICAgICB2YWxpZFNsb3RDb3VudDogaSxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBvazogdHJ1ZSxcbiAgICBzdGFsbFNsb3RJbmRleDogLTEsXG4gICAgc3RhbGxUYWc6ICdDb21wbGV0ZScsXG4gICAgc3RhbGxUaXRsZTogJ1x1RDgzRFx1REQxNCBDaGFpbiBDb21wbGV0ZSEnLFxuICAgIHN0YWxsUmVhc29uOiBsZXZlbC5zdW1tYXJ5LFxuICAgIHZhbGlkU2xvdENvdW50OiBsZXZlbC5zb2x1dGlvbi5sZW5ndGgsXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQ2hhaW5FdmFsdWF0aW9uLFxuICBFdmVudENhcmREYXRhLFxuICBHYW1lU2NyZWVuLFxuICBMZXZlbERhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGV2YWx1YXRlQ2hhaW4sIGdldEFsbERvY2tDYXJkcywgTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IHJlZ2lzdGVyRXZlbnRJY29ucyB9IGZyb20gJy4uL2ljb25zJztcbmltcG9ydCB7IFdvcmtzaG9wQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmludGVyZmFjZSBUcmFja1Nsb3Qge1xuICBpbmRleDogbnVtYmVyO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgY2FyZElkOiBzdHJpbmcgfCBudWxsO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgbnVtVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpZ2hsaWdodDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xufVxuXG5pbnRlcmZhY2UgRG9taW5vVGlsZU9iaiB7XG4gIGNhcmQ6IEV2ZW50Q2FyZERhdGE7XG4gIGlzVHJpZ2dlcjogYm9vbGVhbjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzaGFkb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBnbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBpY29uOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZGl2aWRlcjogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYWRnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAvKiogLTEgd2hlbiBpbiBkb2NrLCAwLi5OLTEgd2hlbiBwbGFjZWQgaW4gdHJhY2sgc2xvdCAqL1xuICBzbG90SW5kZXg6IG51bWJlcjtcbiAgaG9tZVg6IG51bWJlcjtcbiAgaG9tZVk6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG4gIGlzRHJhZ2dpbmc6IGJvb2xlYW47XG4gIGRyYWdTdGFydFg6IG51bWJlcjtcbiAgZHJhZ1N0YXJ0WTogbnVtYmVyO1xuICBwb2ludGVyRG93blRpbWU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBUYWJsZXRvcFNjZW5lQ2FsbGJhY2tzIHtcbiAgYXVkaW86IFdvcmtzaG9wQXVkaW87XG4gIG9uUmVhZHk6ICgpID0+IHZvaWQ7XG4gIG9uU3RhdGVDaGFuZ2U6ICgpID0+IHZvaWQ7XG4gIG9uQ2hhaW5TdGFsbGVkOiAoZXZhbFJlc3VsdDogQ2hhaW5FdmFsdWF0aW9uKSA9PiB2b2lkO1xuICBvbkxldmVsQ29tcGxldGU6IChsZXZlbDogTGV2ZWxEYXRhKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgVGFibGV0b3BTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgY2FsbGJhY2tzITogVGFibGV0b3BTY2VuZUNhbGxiYWNrcztcblxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZG9ja0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRvY2tMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRyYWNrR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY29ubmVjdG9yQXJyb3dzOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3NbXSA9IFtdO1xuICBwcml2YXRlIGJyYXNzQmVsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZWxsU2hhZG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHByaXZhdGUgc21va2VQdWZmITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgc2xvdHM6IFRyYWNrU2xvdFtdID0gW107XG4gIHByaXZhdGUgdGlsZXM6IERvbWlub1RpbGVPYmpbXSA9IFtdO1xuICBwcml2YXRlIHRyaWdnZXJUaWxlOiBEb21pbm9UaWxlT2JqIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRDYXJkSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBjdXJyZW50TGV2ZWxJbmRleCA9IDA7XG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIGFjdGl2ZVRpbWVyczogUGhhc2VyLlRpbWUuVGltZXJFdmVudFtdID0gW107XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSBjYXJkVyA9IDExMjtcbiAgcHJpdmF0ZSBjYXJkSCA9IDE3ODtcbiAgcHJpdmF0ZSB0aWxlU3ByaXRlU2NhbGUgPSAwLjUyO1xuICBwcml2YXRlIHRyYWNrWSA9IDI0MDtcbiAgcHJpdmF0ZSBkb2NrWSA9IDU2MDtcbiAgcHJpdmF0ZSBkb2NrUmVjdCA9IHsgeDogNDAsIHk6IDQ2MCwgdzogMTIwMCwgaDogMjIwIH07XG4gIHByaXZhdGUgdHJpZ2dlclBvcyA9IHsgeDogMTQwLCB5OiAyNDAgfTtcbiAgcHJpdmF0ZSBiZWxsUG9zID0geyB4OiAxMTIwLCB5OiAyNDAgfTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RhYmxldG9wU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhPzogeyBjYWxsYmFja3M/OiBUYWJsZXRvcFNjZW5lQ2FsbGJhY2tzOyBsZXZlbEluZGV4PzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uY2FsbGJhY2tzKSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcyA9IGRhdGEuY2FsbGJhY2tzO1xuICAgIH1cbiAgICBpZiAodHlwZW9mIGRhdGE/LmxldmVsSW5kZXggPT09ICdudW1iZXInKSB7XG4gICAgICB0aGlzLmN1cnJlbnRMZXZlbEluZGV4ID0gZGF0YS5sZXZlbEluZGV4O1xuICAgIH1cbiAgICB0aGlzLnNsb3RzID0gW107XG4gICAgdGhpcy50aWxlcyA9IFtdO1xuICAgIHRoaXMuY29ubmVjdG9yQXJyb3dzID0gW107XG4gICAgdGhpcy50cmlnZ2VyVGlsZSA9IG51bGw7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVUaW1lcnMgPSBbXTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygndGFibGV0b3BfYmcnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCd0YWJsZXRvcF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvdGFibGV0b3BfYmcucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2RvbWlub190aWxlJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnZG9taW5vX3RpbGUnLCAnYXNzZXRzL3Nwcml0ZXMvZG9taW5vX3RpbGUucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2RvbWlub190cmlnZ2VyJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnZG9taW5vX3RyaWdnZXInLCAnYXNzZXRzL3Nwcml0ZXMvZG9taW5vX3RyaWdnZXIucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2JyYXNzX2JlbGwnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdicmFzc19iZWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2JyYXNzX2JlbGwucG5nJyk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3Ntb2tlX3B1ZmYnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdzbW9rZV9wdWZmJywgJ2Fzc2V0cy9zcHJpdGVzL3Ntb2tlX3B1ZmYucG5nJyk7XG4gICAgfVxuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHJlZ2lzdGVyRXZlbnRJY29ucyh0aGlzKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoIC8gMiwgJ3RhYmxldG9wX2JnJykuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy50cmFja0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmRvY2tHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICB0aGlzLmRvY2tMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgaCAtIDEwLCAnRVZFTlQgRE9NSU5PIFRSQVkgXHUyMDE0IERyYWcgb3IgdGFwIGEgdGlsZSB0byB3aXJlIHRoZSB0cmFjaycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmNWRmYTgnLFxuICAgICAgICBzdHJva2U6ICcjMjYxNDA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgdGhpcy5iZWxsU2hhZG93ID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAwLCA3NiwgMjIsIDB4MGQxZjE4LCAwLjQ1KS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmJyYXNzQmVsbCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdicmFzc19iZWxsJykuc2V0T3JpZ2luKDAuNSwgMC41NSkuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5zbW9rZVB1ZmYgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzbW9rZV9wdWZmJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNjApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXRBbHBoYSgwKTtcblxuICAgIC8vIEJhY2tncm91bmQgY2xpY2sgY2xlYXJzIHNlbGVjdGlvbiBvciByZWNvdmVycyBmcm9tIHN0YWxsZWQgc3RhdGVcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGN1cnJlbnRseU92ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10pID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnc3RhbGxlZCcgJiYgY3VycmVudGx5T3Zlci5sZW5ndGggPT09IDApIHtcbiAgICAgICAgdGhpcy5yZWNvdmVyRnJvbVN0YWxsKCk7XG4gICAgICB9IGVsc2UgaWYgKGN1cnJlbnRseU92ZXIubGVuZ3RoID09PSAwICYmIHRoaXMuc2VsZWN0ZWRDYXJkSWQpIHtcbiAgICAgICAgdGhpcy5zZXRTZWxlY3RlZENhcmQobnVsbCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgICAgdGhpcy5jbGVhclRpbWVycygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5jdXJyZW50TGV2ZWxJbmRleCwgdHJ1ZSk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uUmVhZHkoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50TGV2ZWwoKTogTGV2ZWxEYXRhIHtcbiAgICByZXR1cm4gTEVWRUxTW3RoaXMuY3VycmVudExldmVsSW5kZXhdIHx8IExFVkVMU1swXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQbGFjZWRJZHMoKTogKHN0cmluZyB8IG51bGwpW10ge1xuICAgIHJldHVybiB0aGlzLnNsb3RzLm1hcCgocykgPT4gcy5jYXJkSWQpO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHNjcmVlbjtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZSgpO1xuICB9XG5cbiAgcHVibGljIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCBrZWVwU2NyZWVuID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyVGltZXJzKCk7XG4gICAgdGhpcy50d2VlbnMua2lsbEFsbCgpO1xuICAgIHRoaXMuY3VycmVudExldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBpZiAoIWtlZXBTY3JlZW4pIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIH1cbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gbnVsbDtcbiAgICB0aGlzLnNtb2tlUHVmZi5zZXRWaXNpYmxlKGZhbHNlKS5zZXRBbHBoYSgwKTtcblxuICAgIC8vIERlc3Ryb3kgcHJldmlvdXMgbGV2ZWwgb2JqZWN0c1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBzLmJnLmRlc3Ryb3koKTtcbiAgICAgIHMuaGl0Wm9uZS5kZXN0cm95KCk7XG4gICAgICBzLm51bVRleHQuZGVzdHJveSgpO1xuICAgICAgcy5oaWdobGlnaHQuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnNsb3RzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5jb25uZWN0b3JBcnJvd3MpIHtcbiAgICAgIGEuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNvbm5lY3RvckFycm93cyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGlsZXMpIHtcbiAgICAgIHQuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy50aWxlcyA9IFtdO1xuICAgIGlmICh0aGlzLnRyaWdnZXJUaWxlKSB7XG4gICAgICB0aGlzLnRyaWdnZXJUaWxlLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICB0aGlzLnRyaWdnZXJUaWxlID0gbnVsbDtcbiAgICB9XG5cbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG5cbiAgICAvLyBDcmVhdGUgVHJhY2sgU2xvdHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxldmVsLnNvbHV0aW9uLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgICBjb25zdCBoaWdobGlnaHQgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgICAgY29uc3QgbnVtVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGBTVEVQICR7aSArIDF9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgY3Vyc2l2ZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmNWRmYTgnLFxuICAgICAgICAgIHN0cm9rZTogJyMxYzJiMjMnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKDAsIDAsIDEwMCwgMTUwKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzPy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdhbmltYXRpbmcnIHx8IHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnc3RhbGxlZCcpIHtcbiAgICAgICAgICB0aGlzLnJlY292ZXJGcm9tU3RhbGwoKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZENhcmRJZCkge1xuICAgICAgICAgIHRoaXMucGxhY2VDYXJkSW5TbG90KHRoaXMuc2VsZWN0ZWRDYXJkSWQsIGksIHRydWUpO1xuICAgICAgICAgIHRoaXMuc2V0U2VsZWN0ZWRDYXJkKG51bGwpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5zbG90cy5wdXNoKHtcbiAgICAgICAgaW5kZXg6IGksXG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIGNhcmRJZDogbnVsbCxcbiAgICAgICAgYmcsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICAgIG51bVRleHQsXG4gICAgICAgIGhpZ2hsaWdodCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENvbm5lY3RvciBhcnJvd3MgKFRyaWdnZXIgLT4gU2xvdCAwIC0+IC4uLiAtPiBCZWxsKVxuICAgIGNvbnN0IG51bUFycm93cyA9IGxldmVsLnNvbHV0aW9uLmxlbmd0aCArIDE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBudW1BcnJvd3M7IGkrKykge1xuICAgICAgdGhpcy5jb25uZWN0b3JBcnJvd3MucHVzaCh0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpKTtcbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgVHJpZ2dlciBEb21pbm9cbiAgICB0aGlzLnRyaWdnZXJUaWxlID0gdGhpcy5jcmVhdGVEb21pbm9UaWxlKGxldmVsLnRyaWdnZXIsIHRydWUpO1xuXG4gICAgLy8gQ3JlYXRlIERvY2sgRG9taW5vZXMgaW4gZGV0ZXJtaW5pc3RpYyBzaHVmZmxlZCBvcmRlciAobm90IGluIHNvbHV0aW9uIG9yZGVyISlcbiAgICBjb25zdCBkb2NrQ2FyZHMgPSB0aGlzLmRldGVybWluaXN0aWNTaHVmZmxlKGdldEFsbERvY2tDYXJkcyhsZXZlbCksIGxldmVsLmlkKTtcbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgZG9ja0NhcmRzKSB7XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy5jcmVhdGVEb21pbm9UaWxlKGNhcmQsIGZhbHNlKTtcbiAgICAgIHRoaXMudGlsZXMucHVzaCh0aWxlKTtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXRlcm1pbmlzdGljU2h1ZmZsZShjYXJkczogRXZlbnRDYXJkRGF0YVtdLCBzZWVkOiBudW1iZXIpOiBFdmVudENhcmREYXRhW10ge1xuICAgIGNvbnN0IGFyciA9IFsuLi5jYXJkc107XG4gICAgbGV0IHMgPSBzZWVkICogOTMwMSArIDQ5Mjk3O1xuICAgIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgcyA9IChzICogOTMwMSArIDQ5Mjk3KSAlIDIzMzI4MDtcbiAgICAgIGNvbnN0IGogPSBzICUgKGkgKyAxKTtcbiAgICAgIFthcnJbaV0sIGFycltqXV0gPSBbYXJyW2pdLCBhcnJbaV1dO1xuICAgIH1cbiAgICAvLyBFbnN1cmUgc29sdXRpb24gb3JkZXIgaXMgbmV2ZXIgYWNjaWRlbnRhbGx5IGFscmVhZHkgc29ydGVkIG9uIDMtY2FyZCBsZXZlbHNcbiAgICBpZiAoYXJyLmxlbmd0aCA+PSAzICYmIGFyclswXS5pZCA9PT0gY2FyZHNbMF0uaWQgJiYgYXJyWzFdLmlkID09PSBjYXJkc1sxXS5pZCkge1xuICAgICAgW2FyclswXSwgYXJyW2Fyci5sZW5ndGggLSAxXV0gPSBbYXJyW2Fyci5sZW5ndGggLSAxXSwgYXJyWzBdXTtcbiAgICB9XG4gICAgcmV0dXJuIGFycjtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRG9taW5vVGlsZShjYXJkOiBFdmVudENhcmREYXRhLCBpc1RyaWdnZXI6IGJvb2xlYW4pOiBEb21pbm9UaWxlT2JqIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoaXNUcmlnZ2VyID8gMTQgOiAxNik7XG5cbiAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZC5lbGxpcHNlKDQsIDE0LCA5MCwgMjYsIDB4MGIxYTE0LCAwLjQyKTtcbiAgICBjb25zdCBnbG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IHNwcml0ZUtleSA9IGlzVHJpZ2dlciA/ICdkb21pbm9fdHJpZ2dlcicgOiAnZG9taW5vX3RpbGUnO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgc3ByaXRlS2V5KVxuICAgICAgLnNldE9yaWdpbigwLjUsIGlzVHJpZ2dlciA/IDAuNjg4IDogMC42Nik7XG5cbiAgICBjb25zdCBpY29uID0gdGhpcy5hZGQuaW1hZ2UoMCwgLTM0LCBgaWNvbl8ke2NhcmQuaWNvbn1gKS5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBkaXZpZGVyID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDMyLCBjYXJkLmxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjMmIxNzA5JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogOTIsIHVzZUFkdmFuY2VkV3JhcDogdHJ1ZSB9LFxuICAgICAgICBsaW5lU3BhY2luZzogMSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBsYWJlbC5zZXRSZXNvbHV0aW9uKE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpKTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3NoYWRvdywgZ2xvdywgc3ByaXRlLCBpY29uLCBkaXZpZGVyLCBsYWJlbF0pO1xuXG4gICAgbGV0IGJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IHVuZGVmaW5lZDtcbiAgICBpZiAoaXNUcmlnZ2VyKSB7XG4gICAgICBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC03OCwgJ1RSSUdHRVInLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBjdXJzaXZlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjllNicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2I4MzAyMCcsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGJhZGdlLnNldFJlc29sdXRpb24oTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMikpO1xuICAgICAgY29udGFpbmVyLmFkZChiYWRnZSk7XG4gICAgfVxuXG4gICAgY29uc3QgdGlsZTogRG9taW5vVGlsZU9iaiA9IHtcbiAgICAgIGNhcmQsXG4gICAgICBpc1RyaWdnZXIsXG4gICAgICBjb250YWluZXIsXG4gICAgICBzaGFkb3csXG4gICAgICBnbG93LFxuICAgICAgc3ByaXRlLFxuICAgICAgaWNvbixcbiAgICAgIGxhYmVsLFxuICAgICAgZGl2aWRlcixcbiAgICAgIGJhZGdlLFxuICAgICAgc2xvdEluZGV4OiAtMSxcbiAgICAgIGhvbWVYOiAwLFxuICAgICAgaG9tZVk6IDAsXG4gICAgICBiYXNlU2NhbGU6IDEsXG4gICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICAgIGRyYWdTdGFydFg6IDAsXG4gICAgICBkcmFnU3RhcnRZOiAwLFxuICAgICAgcG9pbnRlckRvd25UaW1lOiAwLFxuICAgIH07XG5cbiAgICBpZiAoIWlzVHJpZ2dlcikge1xuICAgICAgdGhpcy5iaW5kVGlsZUludGVyYWN0aW9ucyh0aWxlKTtcbiAgICB9XG5cbiAgICByZXR1cm4gdGlsZTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFRpbGVJbnRlcmFjdGlvbnModGlsZTogRG9taW5vVGlsZU9iaik6IHZvaWQge1xuICAgIGNvbnN0IGhpdEFyZWEgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC02MCwgLTk2LCAxMjAsIDE5Mik7XG4gICAgdGlsZS5jb250YWluZXIuc2V0SW50ZXJhY3RpdmUoaGl0QXJlYSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICBpZiAodGlsZS5jb250YWluZXIuaW5wdXQpIHtcbiAgICAgIHRpbGUuY29udGFpbmVyLmlucHV0LmN1cnNvciA9ICdncmFiJztcbiAgICB9XG4gICAgdGhpcy5pbnB1dC5zZXREcmFnZ2FibGUodGlsZS5jb250YWluZXIpO1xuXG4gICAgdGlsZS5jb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2FuaW1hdGluZycgfHwgdGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnc3RhbGxlZCcpIHtcbiAgICAgICAgdGhpcy5yZWNvdmVyRnJvbVN0YWxsKCk7XG4gICAgICB9XG4gICAgICB0aWxlLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICB0aWxlLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgICB0aWxlLnBvaW50ZXJEb3duVGltZSA9IHRoaXMudGltZS5ub3c7XG4gICAgICB0aWxlLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRpbGUuY29udGFpbmVyLm9uKCdkcmFnc3RhcnQnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdhbmltYXRpbmcnIHx8IHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHJldHVybjtcbiAgICAgIHRpbGUuaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aWxlLmNvbnRhaW5lci5zZXREZXB0aCg1MCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8ucGxheVBpY2t1cCgpO1xuICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRpbGUuY29udGFpbmVyKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRpbGUuY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IDEuMDgsXG4gICAgICAgIHNjYWxlWTogMS4wOCxcbiAgICAgICAgYW5nbGU6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAxMTAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgICB0aWxlLnNoYWRvdy5zZXRQb3NpdGlvbigxMCwgMjYpLnNldEFscGhhKDAuMjgpO1xuICAgIH0pO1xuXG4gICAgdGlsZS5jb250YWluZXIub24oJ2RyYWcnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBkcmFnWDogbnVtYmVyLCBkcmFnWTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdhbmltYXRpbmcnIHx8IHRoaXMuc2NyZWVuID09PSAndmljdG9yeScpIHJldHVybjtcbiAgICAgIHRpbGUuY29udGFpbmVyLnNldFBvc2l0aW9uKGRyYWdYLCBkcmFnWSk7XG4gICAgICB0aGlzLnVwZGF0ZVNsb3RIb3ZlckhpZ2hsaWdodChkcmFnWCwgZHJhZ1kpO1xuICAgIH0pO1xuXG4gICAgdGlsZS5jb250YWluZXIub24oJ2RyYWdlbmQnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2FuaW1hdGluZycgfHwgdGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JykgcmV0dXJuO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGlsZS5kcmFnU3RhcnRYLCB0aWxlLmRyYWdTdGFydFksIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuY2xlYXJTbG90SG92ZXJIaWdobGlnaHRzKCk7XG4gICAgICB0aWxlLnNoYWRvdy5zZXRQb3NpdGlvbig0LCAxNCkuc2V0QWxwaGEoMC40Mik7XG5cbiAgICAgIC8vIFRyZWF0IHNob3J0IHRhcHMgKDwgMTJweCkgYXMgY2xpY2stdG8tc2VsZWN0IC8gY2xpY2stdG8tc3dhcFxuICAgICAgaWYgKGRpc3QgPCAxMikge1xuICAgICAgICB0aWxlLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5oYW5kbGVUaWxlVGFwKHRpbGUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHRpbGUuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgY29uc3QgdGFyZ2V0U2xvdCA9IHRoaXMuZmluZE5lYXJlc3RTbG90KHRpbGUuY29udGFpbmVyLngsIHRpbGUuY29udGFpbmVyLnkpO1xuICAgICAgaWYgKHRhcmdldFNsb3QgIT09IC0xKSB7XG4gICAgICAgIHRoaXMucGxhY2VDYXJkSW5TbG90KHRpbGUuY2FyZC5pZCwgdGFyZ2V0U2xvdCwgdHJ1ZSk7XG4gICAgICAgIHRoaXMuc2V0U2VsZWN0ZWRDYXJkKG51bGwpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRHJvcHBlZCBvdXRzaWRlIHNsb3RzIC0+IHJldHVybiB0byBkb2NrXG4gICAgICAgIHRoaXMucmV0dXJuVGlsZVRvRG9jayh0aWxlLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVGlsZVRhcCh0aWxlOiBEb21pbm9UaWxlT2JqKTogdm9pZCB7XG4gICAgLy8gSWYgYW5vdGhlciB0aWxlIGlzIHNlbGVjdGVkIGFuZCB1c2VyIHRhcHMgYSBwbGFjZWQgdGlsZSwgc3dhcCB0aGVtIVxuICAgIGlmICh0aGlzLnNlbGVjdGVkQ2FyZElkICYmIHRoaXMuc2VsZWN0ZWRDYXJkSWQgIT09IHRpbGUuY2FyZC5pZCAmJiB0aWxlLnNsb3RJbmRleCAhPT0gLTEpIHtcbiAgICAgIHRoaXMucGxhY2VDYXJkSW5TbG90KHRoaXMuc2VsZWN0ZWRDYXJkSWQsIHRpbGUuc2xvdEluZGV4LCB0cnVlKTtcbiAgICAgIHRoaXMuc2V0U2VsZWN0ZWRDYXJkKG51bGwpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIElmIHVzZXIgdGFwcyB0aGUgYWxyZWFkeS1zZWxlY3RlZCBwbGFjZWQgdGlsZSwgc2VuZCBpdCBiYWNrIHRvIGRvY2tcbiAgICBpZiAodGhpcy5zZWxlY3RlZENhcmRJZCA9PT0gdGlsZS5jYXJkLmlkKSB7XG4gICAgICBpZiAodGlsZS5zbG90SW5kZXggIT09IC0xKSB7XG4gICAgICAgIHRoaXMucmV0dXJuVGlsZVRvRG9jayh0aWxlLCB0cnVlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2V0U2VsZWN0ZWRDYXJkKG51bGwpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE90aGVyd2lzZSBzZWxlY3QgdGhpcyB0aWxlIChvciBpZiBpdCdzIGluIGRvY2sgYW5kIHRoZXJlJ3MgYW4gZW1wdHkgc2xvdCwgc2VsZWN0IGl0IHNvIHVzZXIgY2FuIHRhcCBhIHNsb3QpXG4gICAgdGhpcy5jYWxsYmFja3M/LmF1ZGlvLnBsYXlQaWNrdXAoKTtcbiAgICB0aGlzLnNldFNlbGVjdGVkQ2FyZCh0aWxlLmNhcmQuaWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTZWxlY3RlZENhcmQoY2FyZElkOiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IGNhcmRJZDtcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50aWxlcykge1xuICAgICAgY29uc3QgaXNTZWwgPSB0LmNhcmQuaWQgPT09IGNhcmRJZDtcbiAgICAgIHQuZ2xvdy5jbGVhcigpO1xuICAgICAgaWYgKGlzU2VsKSB7XG4gICAgICAgIHQuZ2xvdy5maWxsU3R5bGUoMHhmZmRmNzAsIDAuMzUpO1xuICAgICAgICB0Lmdsb3cubGluZVN0eWxlKDQsIDB4ZmZlNDg0LCAxKTtcbiAgICAgICAgdC5nbG93LmZpbGxSb3VuZGVkUmVjdCgtdGhpcy5jYXJkVyAqIDAuNTQsIC10aGlzLmNhcmRIICogMC41MywgdGhpcy5jYXJkVyAqIDEuMDgsIHRoaXMuY2FyZEggKiAxLjA2LCAxNCk7XG4gICAgICAgIHQuZ2xvdy5zdHJva2VSb3VuZGVkUmVjdCgtdGhpcy5jYXJkVyAqIDAuNTQsIC10aGlzLmNhcmRIICogMC41MywgdGhpcy5jYXJkVyAqIDEuMDgsIHRoaXMuY2FyZEggKiAxLjA2LCAxNCk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdC5jb250YWluZXIsXG4gICAgICAgICAgc2NhbGVYOiAxLjA2LFxuICAgICAgICAgIHNjYWxlWTogMS4wNixcbiAgICAgICAgICBkdXJhdGlvbjogMTIwLFxuICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgICAgdC5jb250YWluZXIuc2V0RGVwdGgoMzUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0LmNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZVg6IDEsXG4gICAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgICB0LmNvbnRhaW5lci5zZXREZXB0aCh0LnNsb3RJbmRleCAhPT0gLTEgPyAxOCA6IDE2KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJlc3RTbG90KHg6IG51bWJlciwgeTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBsZXQgYmVzdElkeCA9IC0xO1xuICAgIGxldCBiZXN0RGlzdCA9IE1hdGgubWF4KHRoaXMuY2FyZFcgKiAwLjk1LCA5Mik7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgsIHksIHMueCwgcy55KTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0SWR4ID0gcy5pbmRleDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3RJZHg7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNsb3RIb3ZlckhpZ2hsaWdodCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhvdmVySWR4ID0gdGhpcy5maW5kTmVhcmVzdFNsb3QoeCwgeSk7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIHMuaGlnaGxpZ2h0LmNsZWFyKCk7XG4gICAgICBpZiAocy5pbmRleCA9PT0gaG92ZXJJZHgpIHtcbiAgICAgICAgcy5oaWdobGlnaHQubGluZVN0eWxlKDQsIDB4ZmZkZjcwLCAwLjk1KTtcbiAgICAgICAgcy5oaWdobGlnaHQuZmlsbFN0eWxlKDB4ZmZkZjcwLCAwLjE0KTtcbiAgICAgICAgcy5oaWdobGlnaHQuZmlsbFJvdW5kZWRSZWN0KHMueCAtIHRoaXMuY2FyZFcgKiAwLjUyLCBzLnkgLSB0aGlzLmNhcmRIICogMC41MiwgdGhpcy5jYXJkVyAqIDEuMDQsIHRoaXMuY2FyZEggKiAxLjA0LCAxNCk7XG4gICAgICAgIHMuaGlnaGxpZ2h0LnN0cm9rZVJvdW5kZWRSZWN0KHMueCAtIHRoaXMuY2FyZFcgKiAwLjUyLCBzLnkgLSB0aGlzLmNhcmRIICogMC41MiwgdGhpcy5jYXJkVyAqIDEuMDQsIHRoaXMuY2FyZEggKiAxLjA0LCAxNCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclNsb3RIb3ZlckhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIHMuaGlnaGxpZ2h0LmNsZWFyKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYWNlQ2FyZEluU2xvdChjYXJkSWQ6IHN0cmluZywgc2xvdEluZGV4OiBudW1iZXIsIGFuaW1hdGUgPSB0cnVlKTogYm9vbGVhbiB7XG4gICAgaWYgKHNsb3RJbmRleCA8IDAgfHwgc2xvdEluZGV4ID49IHRoaXMuc2xvdHMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgdGlsZSA9IHRoaXMudGlsZXMuZmluZCgodCkgPT4gdC5jYXJkLmlkID09PSBjYXJkSWQpO1xuICAgIGlmICghdGlsZSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgcHJldlNsb3RJbmRleCA9IHRpbGUuc2xvdEluZGV4O1xuICAgIGNvbnN0IHRhcmdldFNsb3QgPSB0aGlzLnNsb3RzW3Nsb3RJbmRleF07XG4gICAgY29uc3QgZGlzcGxhY2VkQ2FyZElkID0gdGFyZ2V0U2xvdC5jYXJkSWQ7XG5cbiAgICAvLyBDbGVhciBwcmV2aW91cyBzbG90IGlmIHRpbGUgd2FzIGFscmVhZHkgcGxhY2VkXG4gICAgaWYgKHByZXZTbG90SW5kZXggIT09IC0xICYmIHByZXZTbG90SW5kZXggIT09IHNsb3RJbmRleCkge1xuICAgICAgdGhpcy5zbG90c1twcmV2U2xvdEluZGV4XS5jYXJkSWQgPSBudWxsO1xuICAgIH1cblxuICAgIC8vIEhhbmRsZSBvY2N1cGFudCBpbiB0YXJnZXRTbG90IChzd2FwIGlmIG1vdmluZyBmcm9tIGFub3RoZXIgc2xvdCwgb3IgcmV0dXJuIHRvIGRvY2spXG4gICAgaWYgKGRpc3BsYWNlZENhcmRJZCAmJiBkaXNwbGFjZWRDYXJkSWQgIT09IGNhcmRJZCkge1xuICAgICAgY29uc3QgZGlzcGxhY2VkVGlsZSA9IHRoaXMudGlsZXMuZmluZCgodCkgPT4gdC5jYXJkLmlkID09PSBkaXNwbGFjZWRDYXJkSWQpO1xuICAgICAgaWYgKGRpc3BsYWNlZFRpbGUpIHtcbiAgICAgICAgaWYgKHByZXZTbG90SW5kZXggIT09IC0xICYmIHByZXZTbG90SW5kZXggIT09IHNsb3RJbmRleCkge1xuICAgICAgICAgIHRoaXMuc2xvdHNbcHJldlNsb3RJbmRleF0uY2FyZElkID0gZGlzcGxhY2VkQ2FyZElkO1xuICAgICAgICAgIGRpc3BsYWNlZFRpbGUuc2xvdEluZGV4ID0gcHJldlNsb3RJbmRleDtcbiAgICAgICAgICB0aGlzLm1vdmVUaWxlVG8oZGlzcGxhY2VkVGlsZSwgdGhpcy5zbG90c1twcmV2U2xvdEluZGV4XS54LCB0aGlzLnNsb3RzW3ByZXZTbG90SW5kZXhdLnksIGFuaW1hdGUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGRpc3BsYWNlZFRpbGUuc2xvdEluZGV4ID0gLTE7XG4gICAgICAgICAgdGhpcy5tb3ZlVGlsZVRvKGRpc3BsYWNlZFRpbGUsIGRpc3BsYWNlZFRpbGUuaG9tZVgsIGRpc3BsYWNlZFRpbGUuaG9tZVksIGFuaW1hdGUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGFyZ2V0U2xvdC5jYXJkSWQgPSBjYXJkSWQ7XG4gICAgdGlsZS5zbG90SW5kZXggPSBzbG90SW5kZXg7XG4gICAgdGlsZS5jb250YWluZXIuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMubW92ZVRpbGVUbyh0aWxlLCB0YXJnZXRTbG90LngsIHRhcmdldFNsb3QueSwgYW5pbWF0ZSk7XG5cbiAgICBpZiAoYW5pbWF0ZSkge1xuICAgICAgdGhpcy5jYWxsYmFja3M/LmF1ZGlvLnBsYXlQbGFjZSgpO1xuICAgICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlKDEyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSByZXR1cm5UaWxlVG9Eb2NrKHRpbGU6IERvbWlub1RpbGVPYmosIGFuaW1hdGUgPSB0cnVlKTogdm9pZCB7XG4gICAgaWYgKHRpbGUuc2xvdEluZGV4ICE9PSAtMSkge1xuICAgICAgdGhpcy5zbG90c1t0aWxlLnNsb3RJbmRleF0uY2FyZElkID0gbnVsbDtcbiAgICAgIHRpbGUuc2xvdEluZGV4ID0gLTE7XG4gICAgfVxuICAgIHRpbGUuY29udGFpbmVyLnNldERlcHRoKDE2KTtcbiAgICB0aGlzLm1vdmVUaWxlVG8odGlsZSwgdGlsZS5ob21lWCwgdGlsZS5ob21lWSwgYW5pbWF0ZSk7XG4gICAgaWYgKGFuaW1hdGUpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5hdWRpby5wbGF5UGxhY2UoKTtcbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgbW92ZVRpbGVUbyh0aWxlOiBEb21pbm9UaWxlT2JqLCB4OiBudW1iZXIsIHk6IG51bWJlciwgYW5pbWF0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aWxlLmNvbnRhaW5lcik7XG4gICAgaWYgKCFhbmltYXRlKSB7XG4gICAgICB0aWxlLmNvbnRhaW5lci5zZXRQb3NpdGlvbih4LCB5KS5zZXRTY2FsZSgxKS5zZXRBbmdsZSgwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRpbGUuY29udGFpbmVyLFxuICAgICAgeCxcbiAgICAgIHksXG4gICAgICBzY2FsZVg6IDEsXG4gICAgICBzY2FsZVk6IDEsXG4gICAgICBhbmdsZTogMCxcbiAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFRyYWNrKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJUaW1lcnMoKTtcbiAgICB0aGlzLnR3ZWVucy5raWxsQWxsKCk7XG4gICAgdGhpcy5zbW9rZVB1ZmYuc2V0VmlzaWJsZShmYWxzZSkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5zZXRTZWxlY3RlZENhcmQobnVsbCk7XG4gICAgdGhpcy5zdGFuZEFsbERvbWlub2VzVXByaWdodCgpO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIHMuY2FyZElkID0gbnVsbDtcbiAgICB9XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudGlsZXMpIHtcbiAgICAgIHQuc2xvdEluZGV4ID0gLTE7XG4gICAgICB0aGlzLm1vdmVUaWxlVG8odCwgdC5ob21lWCwgdC5ob21lWSwgdHJ1ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5jYWxsYmFja3M/LmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVjb3ZlckZyb21TdGFsbCgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyVGltZXJzKCk7XG4gICAgdGhpcy5zbW9rZVB1ZmYuc2V0VmlzaWJsZShmYWxzZSkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5zdGFuZEFsbERvbWlub2VzVXByaWdodCgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0YW5kQWxsRG9taW5vZXNVcHJpZ2h0KCk6IHZvaWQge1xuICAgIGNvbnN0IGFsbCA9IHRoaXMudHJpZ2dlclRpbGUgPyBbdGhpcy50cmlnZ2VyVGlsZSwgLi4udGhpcy50aWxlc10gOiBbLi4udGhpcy50aWxlc107XG4gICAgZm9yIChjb25zdCB0IG9mIGFsbCkge1xuICAgICAgdC5nbG93LmNsZWFyKCk7XG4gICAgICB0LnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgIGNvbnN0IHRhcmdldFggPSB0LmlzVHJpZ2dlclxuICAgICAgICA/IHRoaXMudHJpZ2dlclBvcy54XG4gICAgICAgIDogdC5zbG90SW5kZXggIT09IC0xXG4gICAgICAgICAgPyB0aGlzLnNsb3RzW3Quc2xvdEluZGV4XS54XG4gICAgICAgICAgOiB0LmhvbWVYO1xuICAgICAgY29uc3QgdGFyZ2V0WSA9IHQuaXNUcmlnZ2VyXG4gICAgICAgID8gdGhpcy50cmlnZ2VyUG9zLnlcbiAgICAgICAgOiB0LnNsb3RJbmRleCAhPT0gLTFcbiAgICAgICAgICA/IHRoaXMuc2xvdHNbdC5zbG90SW5kZXhdLnlcbiAgICAgICAgICA6IHQuaG9tZVk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0LmNvbnRhaW5lcixcbiAgICAgICAgeDogdGFyZ2V0WCxcbiAgICAgICAgeTogdGFyZ2V0WSxcbiAgICAgICAgYW5nbGU6IDAsXG4gICAgICAgIHNjYWxlWDogMSxcbiAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLmRyYXdDb25uZWN0b3JzKC0xLCAtMSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYnJhc3NCZWxsLFxuICAgICAgYW5nbGU6IDAsXG4gICAgICBzY2FsZVg6IHRoaXMuYnJhc3NCZWxsLmdldERhdGEoJ2Jhc2VTY2FsZScpIHx8IDAuNDUsXG4gICAgICBzY2FsZVk6IHRoaXMuYnJhc3NCZWxsLmdldERhdGEoJ2Jhc2VTY2FsZScpIHx8IDAuNDUsXG4gICAgICBkdXJhdGlvbjogMTYwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHJ1bkNoYWluKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2FuaW1hdGluZycgfHwgdGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JykgcmV0dXJuO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2V0U2VsZWN0ZWRDYXJkKG51bGwpO1xuICAgIHRoaXMuY2xlYXJUaW1lcnMoKTtcbiAgICB0aGlzLnNtb2tlUHVmZi5zZXRWaXNpYmxlKGZhbHNlKS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLnN0YW5kQWxsRG9taW5vZXNVcHJpZ2h0KCk7XG5cbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgZXZhbHVhdGlvbiA9IGV2YWx1YXRlQ2hhaW4obGV2ZWwsIHRoaXMuZ2V0UGxhY2VkSWRzKCkpO1xuICAgIHRoaXMuc2NyZWVuID0gJ2FuaW1hdGluZyc7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcblxuICAgIGNvbnN0IFNURVBfTVMgPSAzNDA7XG5cbiAgICAvLyBTdGVwIDA6IFRvcHBsZSBUcmlnZ2VyIERvbWlubyFcbiAgICB0aGlzLnNjaGVkdWxlVGltZXIoODAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnRyaWdnZXJUaWxlKSB7XG4gICAgICAgIHRoaXMuYW5pbWF0ZURvbWlub1RvcHBsZSh0aGlzLnRyaWdnZXJUaWxlLCAwKTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrV2F2ZSh0aGlzLnRyaWdnZXJQb3MueCArIHRoaXMuY2FyZFcgKiAwLjQ1LCB0aGlzLnRyYWNrWSwgdGhpcy5zbG90c1swXS54IC0gdGhpcy5jYXJkVyAqIDAuNDUsIHRoaXMudHJhY2tZKTtcbiAgICAgICAgdGhpcy5kcmF3Q29ubmVjdG9ycygwLCAtMSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTZXF1ZW50aWFsbHkgYW5pbWF0ZSB2YWxpZCBzbG90c1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXZhbHVhdGlvbi52YWxpZFNsb3RDb3VudDsgaSsrKSB7XG4gICAgICB0aGlzLnNjaGVkdWxlVGltZXIoODAgKyAoaSArIDEpICogU1RFUF9NUywgKCkgPT4ge1xuICAgICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tpXTtcbiAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMudGlsZXMuZmluZCgodCkgPT4gdC5jYXJkLmlkID09PSBzbG90LmNhcmRJZCk7XG4gICAgICAgIGlmICh0aWxlKSB7XG4gICAgICAgICAgdGhpcy5hbmltYXRlRG9taW5vVG9wcGxlKHRpbGUsIGkgKyAxKTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBuZXh0WCA9IGkgKyAxIDwgdGhpcy5zbG90cy5sZW5ndGggPyB0aGlzLnNsb3RzW2kgKyAxXS54IC0gdGhpcy5jYXJkVyAqIDAuNDUgOiB0aGlzLmJlbGxQb3MueCAtIDM2O1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtXYXZlKHNsb3QueCArIHRoaXMuY2FyZFcgKiAwLjQ1LCB0aGlzLnRyYWNrWSwgbmV4dFgsIHRoaXMudHJhY2tZKTtcbiAgICAgICAgdGhpcy5kcmF3Q29ubmVjdG9ycyhpICsgMSwgLTEpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKGV2YWx1YXRpb24ub2spIHtcbiAgICAgIC8vIFJpbmcgdGhlIEJyYXNzIEZpbmlzaCBCZWxsICYgQ2VsZWJyYXRlIVxuICAgICAgdGhpcy5zY2hlZHVsZVRpbWVyKDgwICsgKGV2YWx1YXRpb24udmFsaWRTbG90Q291bnQgKyAxKSAqIFNURVBfTVMsICgpID0+IHtcbiAgICAgICAgdGhpcy5yaW5nRmluaXNoQmVsbCgpO1xuICAgICAgICB0aGlzLnNwYXduQ29uZmV0dGlCdXJzdCgpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8uYXVkaW8ucGxheUJlbGwoKTtcbiAgICAgICAgdGhpcy5zY2hlZHVsZVRpbWVyKDI2MCwgKCkgPT4gdGhpcy5jYWxsYmFja3M/LmF1ZGlvLnBsYXlXaW4oKSk7XG4gICAgICAgIHRoaXMuc2NoZWR1bGVUaW1lcig3MDAsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25MZXZlbENvbXBsZXRlKGxldmVsKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZSgpO1xuICAgICAgICB9KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTdGFsbCBhdCB0aGUgYnJva2VuIGxpbmsgd2l0aCBjb21pY2FsIHNtb2tlIHB1ZmYhXG4gICAgICBjb25zdCBzdGFsbElkeCA9IGV2YWx1YXRpb24uc3RhbGxTbG90SW5kZXg7XG4gICAgICB0aGlzLnNjaGVkdWxlVGltZXIoODAgKyAoc3RhbGxJZHggKyAxKSAqIFNURVBfTVMsICgpID0+IHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbc3RhbGxJZHhdO1xuICAgICAgICBjb25zdCBzdGFsbGVkVGlsZSA9IHNsb3QuY2FyZElkID8gdGhpcy50aWxlcy5maW5kKCh0KSA9PiB0LmNhcmQuaWQgPT09IHNsb3QuY2FyZElkKSA6IG51bGw7XG4gICAgICAgIHRoaXMuZHJhd0Nvbm5lY3RvcnMoc3RhbGxJZHggLSAxLCBzdGFsbElkeCk7XG4gICAgICAgIHRoaXMuYW5pbWF0ZVN0YWxsKHNsb3QueCwgc2xvdC55LCBzdGFsbGVkVGlsZSB8fCBudWxsKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/LmF1ZGlvLnBsYXlTdGFsbCgpO1xuICAgICAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZShbMzAsIDQwLCAzMF0pO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3N0YWxsZWQnO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25DaGFpblN0YWxsZWQoZXZhbHVhdGlvbik7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFuaW1hdGVEb21pbm9Ub3BwbGUodGlsZTogRG9taW5vVGlsZU9iaiwgc3RlcElkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jYWxsYmFja3M/LmF1ZGlvLnBsYXlDbGFjayhzdGVwSWR4KTtcbiAgICB0aWxlLmdsb3cuY2xlYXIoKTtcbiAgICB0aWxlLmdsb3cuZmlsbFN0eWxlKDB4NDdkMThjLCAwLjM1KTtcbiAgICB0aWxlLmdsb3cubGluZVN0eWxlKDQsIDB4ZmZkZjcwLCAwLjk1KTtcbiAgICB0aWxlLmdsb3cuZmlsbFJvdW5kZWRSZWN0KC10aGlzLmNhcmRXICogMC41NCwgLXRoaXMuY2FyZEggKiAwLjUzLCB0aGlzLmNhcmRXICogMS4wOCwgdGhpcy5jYXJkSCAqIDEuMDYsIDE0KTtcbiAgICB0aWxlLmdsb3cuc3Ryb2tlUm91bmRlZFJlY3QoLXRoaXMuY2FyZFcgKiAwLjU0LCAtdGhpcy5jYXJkSCAqIDAuNTMsIHRoaXMuY2FyZFcgKiAxLjA4LCB0aGlzLmNhcmRIICogMS4wNiwgMTQpO1xuXG4gICAgY29uc3QgYmFzZVggPSB0aWxlLmNvbnRhaW5lci54O1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aWxlLmNvbnRhaW5lcixcbiAgICAgIGFuZ2xlOiAyNixcbiAgICAgIHg6IGJhc2VYICsgTWF0aC5taW4oMTgsIHRoaXMuY2FyZFcgKiAwLjE2KSxcbiAgICAgIHNjYWxlWDogMC45NCxcbiAgICAgIHNjYWxlWTogMC45NixcbiAgICAgIGR1cmF0aW9uOiAyMTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluJyxcbiAgICB9KTtcblxuICAgIC8vIExpdHRsZSBnb2xkZW4gc3BhcmsgcG9wIGF0IGltcGFjdFxuICAgIGNvbnN0IGVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXModGlsZS5jb250YWluZXIueCArIHRoaXMuY2FyZFcgKiAwLjI1LCB0aWxlLmNvbnRhaW5lci55IC0gMTAsICdwYXJ0aWNsZV9zcGFyaycsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogNDUsIG1heDogMTMwIH0sXG4gICAgICBhbmdsZTogeyBtaW46IC0xMjAsIG1heDogMzAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjY1LCBlbmQ6IDAgfSxcbiAgICAgIGxpZmVzcGFuOiAzODAsXG4gICAgICBxdWFudGl0eTogOCxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICBlbWl0dGVyLnNldERlcHRoKDU1KTtcbiAgICBlbWl0dGVyLmV4cGxvZGUoOCk7XG4gICAgdGhpcy5zY2hlZHVsZVRpbWVyKDQ1MCwgKCkgPT4gZW1pdHRlci5kZXN0cm95KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBhbmltYXRlU3RhbGwoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRpbGU6IERvbWlub1RpbGVPYmogfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHRpbGUpIHtcbiAgICAgIHRpbGUuZ2xvdy5jbGVhcigpO1xuICAgICAgdGlsZS5nbG93LmZpbGxTdHlsZSgweGUwNDgzOCwgMC4zNSk7XG4gICAgICB0aWxlLmdsb3cubGluZVN0eWxlKDQsIDB4ZmY2YjU3LCAxKTtcbiAgICAgIHRpbGUuZ2xvdy5maWxsUm91bmRlZFJlY3QoLXRoaXMuY2FyZFcgKiAwLjU0LCAtdGhpcy5jYXJkSCAqIDAuNTMsIHRoaXMuY2FyZFcgKiAxLjA4LCB0aGlzLmNhcmRIICogMS4wNiwgMTQpO1xuICAgICAgdGlsZS5nbG93LnN0cm9rZVJvdW5kZWRSZWN0KC10aGlzLmNhcmRXICogMC41NCwgLXRoaXMuY2FyZEggKiAwLjUzLCB0aGlzLmNhcmRXICogMS4wOCwgdGhpcy5jYXJkSCAqIDEuMDYsIDE0KTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGlsZS5jb250YWluZXIsXG4gICAgICAgIGFuZ2xlOiB7IGZyb206IC0xMiwgdG86IDEyIH0sXG4gICAgICAgIGR1cmF0aW9uOiA2NSxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgcmVwZWF0OiA0LFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGlsZS5jb250YWluZXIuc2V0QW5nbGUoLTQpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ29taWNhbCBTbW9rZSBQdWZmIHBvcCFcbiAgICBjb25zdCBwdWZmU2NhbGUgPSBNYXRoLm1heCgwLjM1LCBNYXRoLm1pbigwLjYyLCB0aGlzLmNhcmRXIC8gMTkwKSk7XG4gICAgdGhpcy5zbW9rZVB1ZmZcbiAgICAgIC5zZXRQb3NpdGlvbih4IC0gdGhpcy5jYXJkVyAqIDAuMzgsIHkgLSB0aGlzLmNhcmRIICogMC4yOClcbiAgICAgIC5zZXRTY2FsZSgwLjEpXG4gICAgICAuc2V0QWxwaGEoMClcbiAgICAgIC5zZXRBbmdsZSgtMTIpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnNtb2tlUHVmZixcbiAgICAgIHNjYWxlWDogcHVmZlNjYWxlLFxuICAgICAgc2NhbGVZOiBwdWZmU2NhbGUsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGFuZ2xlOiA2LFxuICAgICAgeTogeSAtIHRoaXMuY2FyZEggKiAwLjQyLFxuICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrV2F2ZSh4MTogbnVtYmVyLCB5MTogbnVtYmVyLCB4MjogbnVtYmVyLCB5MjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZG90ID0gdGhpcy5hZGQuaW1hZ2UoeDEsIHkxLCAncGFydGljbGVfc3BhcmsnKS5zZXRTY2FsZSgxLjApLnNldERlcHRoKDUyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgeDogeDIsXG4gICAgICB5OiB5MixcbiAgICAgIHNjYWxlWDogMC40LFxuICAgICAgc2NhbGVZOiAwLjQsXG4gICAgICBkdXJhdGlvbjogMjIwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBkb3QuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByaW5nRmluaXNoQmVsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlU2NhbGUgPSAodGhpcy5icmFzc0JlbGwuZ2V0RGF0YSgnYmFzZVNjYWxlJykgYXMgbnVtYmVyKSB8fCAwLjQ4O1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmJyYXNzQmVsbCxcbiAgICAgIGFuZ2xlOiB7IGZyb206IC0xNiwgdG86IDE2IH0sXG4gICAgICBzY2FsZVg6IGJhc2VTY2FsZSAqIDEuMTIsXG4gICAgICBzY2FsZVk6IGJhc2VTY2FsZSAqIDEuMTIsXG4gICAgICBkdXJhdGlvbjogOTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiA1LFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmJyYXNzQmVsbC5zZXRBbmdsZSgwKS5zZXRTY2FsZShiYXNlU2NhbGUpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIC8vIEV4cGFuZGluZyBnb2xkZW4gc291bmQgcmluZ3NcbiAgICBmb3IgKGxldCByID0gMDsgciA8IDI7IHIrKykge1xuICAgICAgdGhpcy5zY2hlZHVsZVRpbWVyKHIgKiAxNjAsICgpID0+IHtcbiAgICAgICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSh0aGlzLmJlbGxQb3MueCwgdGhpcy5iZWxsUG9zLnkgLSAxMCwgMjQpLnNldFN0cm9rZVN0eWxlKDQsIDB4ZmZkZjcwLCAwLjkpLnNldERlcHRoKDUwKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiByaW5nLFxuICAgICAgICAgIHNjYWxlWDogMy40LFxuICAgICAgICAgIHNjYWxlWTogMy40LFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiA1MjAsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHJpbmcuZGVzdHJveSgpLFxuICAgICAgICB9KTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Db25mZXR0aUJ1cnN0KCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGZmZGY3MCwgMHhmZjZiNTcsIDB4NDdkMThjLCAweDRkYWJmNywgMHhmNzgzYWNdO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGZvciAoY29uc3QgY3ggb2YgW3cgKiAwLjI1LCB3ICogMC41LCB3ICogMC43NV0pIHtcbiAgICAgIGNvbnN0IGVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoY3gsIHRoaXMudHJhY2tZIC0gMjAsICdwYXJ0aWNsZV9jb25mZXR0aScsIHtcbiAgICAgICAgc3BlZWQ6IHsgbWluOiAxNDAsIG1heDogMzYwIH0sXG4gICAgICAgIGFuZ2xlOiB7IG1pbjogMjE1LCBtYXg6IDMyNSB9LFxuICAgICAgICBncmF2aXR5WTogMzgwLFxuICAgICAgICByb3RhdGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgICBzY2FsZTogeyBzdGFydDogMS4xLCBlbmQ6IDAuNSB9LFxuICAgICAgICB0aW50OiBjb2xvcnMsXG4gICAgICAgIGxpZmVzcGFuOiAxNDAwLFxuICAgICAgICBxdWFudGl0eTogMjIsXG4gICAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgZW1pdHRlci5zZXREZXB0aCg2NSk7XG4gICAgICBlbWl0dGVyLmV4cGxvZGUoMjIpO1xuICAgICAgdGhpcy5zY2hlZHVsZVRpbWVyKDE1MDAsICgpID0+IGVtaXR0ZXIuZGVzdHJveSgpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNjaGVkdWxlVGltZXIoZGVsYXlNczogbnVtYmVyLCBjYjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLnRpbWUuZGVsYXllZENhbGwoZGVsYXlNcywgY2IpO1xuICAgIHRoaXMuYWN0aXZlVGltZXJzLnB1c2godCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyVGltZXJzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLmFjdGl2ZVRpbWVycykge1xuICAgICAgdC5yZW1vdmUoZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLmFjdGl2ZVRpbWVycyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG5cbiAgICAvLyBDb3ZlciB2aWV3cG9ydCB3aXRoIHRhYmxldG9wIGJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKTtcbiAgICBjb25zdCBzY2FsZVggPSB3IC8gMjA0ODtcbiAgICBjb25zdCBzY2FsZVkgPSBoIC8gMTAyNDtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpKTtcblxuICAgIGNvbnN0IG51bVNsb3RzID0gdGhpcy5zbG90cy5sZW5ndGg7XG4gICAgY29uc3QgdG90YWxUcmFja05vZGVzID0gbnVtU2xvdHMgKyAyOyAvLyBUcmlnZ2VyICsgTiBzbG90cyArIEJlbGxcblxuICAgIGNvbnN0IGlzQ29tcGFjdCA9IGggPCA0NjAgfHwgdyA8IDg2MDtcbiAgICBjb25zdCB0b3BTYWZlID0gaXNDb21wYWN0ID8gNTQgOiA3NDtcbiAgICBjb25zdCBkb2NrSGVpZ2h0ID0gTWF0aC5tYXgoMTE4LCBNYXRoLm1pbigyMDAsIGggKiAoaXNDb21wYWN0ID8gMC4zMCA6IDAuMzEpKSk7XG4gICAgY29uc3QgYWN0aW9uR2FwID0gaXNDb21wYWN0ID8gNDIgOiA1MjtcbiAgICBjb25zdCB0cmFja0FyZWFUb3AgPSB0b3BTYWZlICsgODtcbiAgICBjb25zdCB0cmFja0FyZWFCb3R0b20gPSBoIC0gZG9ja0hlaWdodCAtIGFjdGlvbkdhcDtcbiAgICBjb25zdCB0cmFja0FyZWFIZWlnaHQgPSBNYXRoLm1heCgxMTUsIHRyYWNrQXJlYUJvdHRvbSAtIHRyYWNrQXJlYVRvcCk7XG4gICAgdGhpcy50cmFja1kgPSB0cmFja0FyZWFUb3AgKyB0cmFja0FyZWFIZWlnaHQgKiAwLjUyO1xuXG4gICAgLy8gQ2FsY3VsYXRlIGNhcmQgc2l6ZSBzbyBhbGwgdHJhY2sgbm9kZXMgZml0IGNvbWZvcnRhYmx5IGhvcml6b250YWxseSBBTkQgdmVydGljYWxseVxuICAgIGNvbnN0IGhvcml6TWFyZ2luID0gTWF0aC5tYXgoMjYsIHcgKiAwLjA0KTtcbiAgICBjb25zdCBhdmFpbFcgPSB3IC0gaG9yaXpNYXJnaW4gKiAyO1xuICAgIGNvbnN0IGdhcFJhdGlvID0gMC4yODtcbiAgICBjb25zdCBtYXhDYXJkV0Zyb21UcmFjayA9IGF2YWlsVyAvICh0b3RhbFRyYWNrTm9kZXMgKyAodG90YWxUcmFja05vZGVzIC0gMSkgKiBnYXBSYXRpbyk7XG4gICAgY29uc3QgbWF4Q2FyZEhGcm9tVHJhY2sgPSB0cmFja0FyZWFIZWlnaHQgKiAwLjkyO1xuXG4gICAgLy8gQWxzbyBlbnN1cmUgYWxsIGRvY2sgY2FyZHMgZml0IGluIGEgc2luZ2xlIHJvdyBpbnNpZGUgdGhlIGRvY2sgdHJheVxuICAgIGNvbnN0IG51bURvY2tDYXJkcyA9IE1hdGgubWF4KDEsIHRoaXMudGlsZXMubGVuZ3RoKTtcbiAgICBjb25zdCBkb2NrQXZhaWxXID0gdyAtIGhvcml6TWFyZ2luICogMiAtIDI4O1xuICAgIGNvbnN0IG1heENhcmRXRnJvbURvY2sgPSBkb2NrQXZhaWxXIC8gKG51bURvY2tDYXJkcyArIChudW1Eb2NrQ2FyZHMgLSAxKSAqIDAuMTQpO1xuICAgIGNvbnN0IG1heENhcmRIRnJvbURvY2sgPSAoZG9ja0hlaWdodCAtIDI2KSAqIDAuOTI7XG5cbiAgICBjb25zdCBhc3BlY3QgPSAxODcgLyAzMzg7IC8vIGRvbWlub190aWxlIGJvZHkgYXNwZWN0IHJhdGlvICh+MC41NTMpXG4gICAgY29uc3QgcmF3SCA9IE1hdGgubWluKG1heENhcmRIRnJvbVRyYWNrLCBtYXhDYXJkSEZyb21Eb2NrLCAxOTYpO1xuICAgIGNvbnN0IHJhd1cgPSBNYXRoLm1pbihtYXhDYXJkV0Zyb21UcmFjaywgbWF4Q2FyZFdGcm9tRG9jaywgcmF3SCAqIGFzcGVjdCAqIDEuMTUpO1xuICAgIHRoaXMuY2FyZEggPSBNYXRoLm1heCg5NiwgTWF0aC5taW4ocmF3SCwgcmF3VyAvIGFzcGVjdCkpO1xuICAgIHRoaXMuY2FyZFcgPSB0aGlzLmNhcmRIICogYXNwZWN0O1xuICAgIHRoaXMudGlsZVNwcml0ZVNjYWxlID0gdGhpcy5jYXJkSCAvIDMzODtcblxuICAgIC8vIENvbXB1dGUgVHJhY2sgWCBwb3NpdGlvbnMgKFRyaWdnZXIgLT4gU2xvdHMgLT4gQmVsbClcbiAgICBjb25zdCBiZWxsVyA9IHRoaXMuY2FyZFcgKiAwLjg1O1xuICAgIGNvbnN0IHRvdGFsQ29udGVudFcgPSB0aGlzLmNhcmRXICogKG51bVNsb3RzICsgMSkgKyBiZWxsVztcbiAgICBjb25zdCByZW1haW5pbmdXID0gTWF0aC5tYXgoMjQgKiAodG90YWxUcmFja05vZGVzIC0gMSksIGF2YWlsVyAtIHRvdGFsQ29udGVudFcpO1xuICAgIGNvbnN0IHN0ZXBHYXAgPSBNYXRoLm1pbig1NCwgcmVtYWluaW5nVyAvICh0b3RhbFRyYWNrTm9kZXMgLSAxKSk7XG4gICAgY29uc3QgZnVsbFRyYWNrVyA9IHRvdGFsQ29udGVudFcgKyBzdGVwR2FwICogKHRvdGFsVHJhY2tOb2RlcyAtIDEpO1xuICAgIGNvbnN0IHN0YXJ0WCA9ICh3IC0gZnVsbFRyYWNrVykgLyAyO1xuXG4gICAgdGhpcy50cmlnZ2VyUG9zID0ge1xuICAgICAgeDogc3RhcnRYICsgdGhpcy5jYXJkVyAvIDIsXG4gICAgICB5OiB0aGlzLnRyYWNrWSxcbiAgICB9O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBudW1TbG90czsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9IHN0YXJ0WCArIHRoaXMuY2FyZFcgKiAoaSArIDEpICsgc3RlcEdhcCAqIChpICsgMSkgKyB0aGlzLmNhcmRXIC8gMjtcbiAgICAgIHRoaXMuc2xvdHNbaV0ueCA9IHN4O1xuICAgICAgdGhpcy5zbG90c1tpXS55ID0gdGhpcy50cmFja1k7XG4gICAgfVxuXG4gICAgdGhpcy5iZWxsUG9zID0ge1xuICAgICAgeDogc3RhcnRYICsgdGhpcy5jYXJkVyAqIChudW1TbG90cyArIDEpICsgc3RlcEdhcCAqIChudW1TbG90cyArIDEpICsgYmVsbFcgLyAyLFxuICAgICAgeTogdGhpcy50cmFja1kgKyA0LFxuICAgIH07XG5cbiAgICAvLyBEcmF3IEJyYXNzIFJhaWwgVHJhY2sgJiBTbG90IEZyYW1lc1xuICAgIHRoaXMuZHJhd1RyYWNrQmFzZSgpO1xuICAgIHRoaXMuZHJhd0Nvbm5lY3RvcnMoLTEsIC0xKTtcblxuICAgIC8vIFBvc2l0aW9uIEJlbGxcbiAgICBjb25zdCBiZWxsU2NhbGUgPSBNYXRoLm1heCgwLjI4LCBNYXRoLm1pbigwLjYyLCAodGhpcy5jYXJkSCAqIDAuOTIpIC8gMjAwKSk7XG4gICAgdGhpcy5icmFzc0JlbGwuc2V0UG9zaXRpb24odGhpcy5iZWxsUG9zLngsIHRoaXMuYmVsbFBvcy55KS5zZXRTY2FsZShiZWxsU2NhbGUpO1xuICAgIHRoaXMuYnJhc3NCZWxsLnNldERhdGEoJ2Jhc2VTY2FsZScsIGJlbGxTY2FsZSk7XG4gICAgdGhpcy5iZWxsU2hhZG93LnNldFBvc2l0aW9uKHRoaXMuYmVsbFBvcy54LCB0aGlzLmJlbGxQb3MueSArIHRoaXMuY2FyZEggKiAwLjM2KS5zZXRTaXplKHRoaXMuY2FyZFcgKiAwLjcyLCAxOCk7XG5cbiAgICAvLyBEcmF3IERvY2sgV29vZGVuIFRyYXlcbiAgICB0aGlzLmRvY2tSZWN0ID0ge1xuICAgICAgeDogTWF0aC5tYXgoMTYsIGhvcml6TWFyZ2luIC0gOCksXG4gICAgICB5OiBoIC0gZG9ja0hlaWdodCAtIDYsXG4gICAgICB3OiB3IC0gTWF0aC5tYXgoMTYsIGhvcml6TWFyZ2luIC0gOCkgKiAyLFxuICAgICAgaDogZG9ja0hlaWdodCxcbiAgICB9O1xuICAgIHRoaXMuZG9ja1kgPSB0aGlzLmRvY2tSZWN0LnkgKyB0aGlzLmRvY2tSZWN0LmggKiAwLjU2O1xuICAgIHRoaXMuZHJhd0RvY2tUcmF5KCk7XG5cbiAgICAvLyBMYXlvdXQgVHJpZ2dlciBEb21pbm9cbiAgICBpZiAodGhpcy50cmlnZ2VyVGlsZSkge1xuICAgICAgdGhpcy5hcHBseURvbWlub1NpemluZyh0aGlzLnRyaWdnZXJUaWxlKTtcbiAgICAgIHRoaXMudHJpZ2dlclRpbGUuaG9tZVggPSB0aGlzLnRyaWdnZXJQb3MueDtcbiAgICAgIHRoaXMudHJpZ2dlclRpbGUuaG9tZVkgPSB0aGlzLnRyaWdnZXJQb3MueTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ2FuaW1hdGluZycpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyVGlsZS5jb250YWluZXIuc2V0UG9zaXRpb24odGhpcy50cmlnZ2VyUG9zLngsIHRoaXMudHJpZ2dlclBvcy55KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMYXlvdXQgRG9jayBEb21pbm9lcyAmIFBsYWNlZCBEb21pbm9lc1xuICAgIGNvbnN0IGRvY2tTcGFjaW5nID0gTWF0aC5taW4odGhpcy5jYXJkVyArIDE4LCAodGhpcy5kb2NrUmVjdC53IC0gMzApIC8gTWF0aC5tYXgoMSwgdGhpcy50aWxlcy5sZW5ndGgpKTtcbiAgICBjb25zdCBkb2NrVG90YWxXID0gZG9ja1NwYWNpbmcgKiAodGhpcy50aWxlcy5sZW5ndGggLSAxKTtcbiAgICBjb25zdCBkb2NrU3RhcnRYID0gdyAvIDIgLSBkb2NrVG90YWxXIC8gMjtcblxuICAgIHRoaXMudGlsZXMuZm9yRWFjaCgodGlsZSwgaWR4KSA9PiB7XG4gICAgICB0aGlzLmFwcGx5RG9taW5vU2l6aW5nKHRpbGUpO1xuICAgICAgdGlsZS5ob21lWCA9IGRvY2tTdGFydFggKyBpZHggKiBkb2NrU3BhY2luZztcbiAgICAgIHRpbGUuaG9tZVkgPSB0aGlzLmRvY2tZO1xuXG4gICAgICBpZiAoIXRpbGUuaXNEcmFnZ2luZyAmJiB0aGlzLnNjcmVlbiAhPT0gJ2FuaW1hdGluZycpIHtcbiAgICAgICAgaWYgKHRpbGUuc2xvdEluZGV4ICE9PSAtMSAmJiB0aGlzLnNsb3RzW3RpbGUuc2xvdEluZGV4XSkge1xuICAgICAgICAgIHRpbGUuY29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuc2xvdHNbdGlsZS5zbG90SW5kZXhdLngsIHRoaXMuc2xvdHNbdGlsZS5zbG90SW5kZXhdLnkpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRpbGUuY29udGFpbmVyLnNldFBvc2l0aW9uKHRpbGUuaG9tZVgsIHRpbGUuaG9tZVkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5RG9taW5vU2l6aW5nKHRpbGU6IERvbWlub1RpbGVPYmopOiB2b2lkIHtcbiAgICBjb25zdCBzY2FsZSA9IHRoaXMudGlsZVNwcml0ZVNjYWxlO1xuICAgIHRpbGUuYmFzZVNjYWxlID0gc2NhbGU7XG4gICAgdGlsZS5zcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuXG4gICAgLy8gT2Zmc2V0IGZhY2UgY29udGVudCBzbGlnaHRseSBsZWZ0IG9uIGRvbWlub190aWxlIGJlY2F1c2UgaXRzIDNEIHdvb2QgYmV2ZWwgaXMgb24gdGhlIHJpZ2h0IGVkZ2VcbiAgICBjb25zdCBmYWNlT2Zmc2V0WCA9IHRpbGUuaXNUcmlnZ2VyID8gMCA6IC0xMyAqIHNjYWxlO1xuICAgIGNvbnN0IGZhY2VXID0gKHRpbGUuaXNUcmlnZ2VyID8gMTUwIDogMTM4KSAqIHNjYWxlO1xuICAgIGNvbnN0IGZhY2VIID0gKHRpbGUuaXNUcmlnZ2VyID8gMjc2IDogMjkyKSAqIHNjYWxlO1xuXG4gICAgdGlsZS5zaGFkb3cuc2V0U2l6ZSh0aGlzLmNhcmRXICogMC44OCwgTWF0aC5tYXgoMTQsIHRoaXMuY2FyZEggKiAwLjE0KSk7XG4gICAgdGlsZS5zaGFkb3cuc2V0UG9zaXRpb24oNCwgdGhpcy5jYXJkSCAqIDAuNDQpO1xuXG4gICAgY29uc3QgaWNvblNpemUgPSBNYXRoLm1heCgyNiwgTWF0aC5taW4oNjIsIGZhY2VXICogMC41OCwgZmFjZUggKiAwLjMwKSk7XG4gICAgdGlsZS5pY29uLnNldFBvc2l0aW9uKGZhY2VPZmZzZXRYLCAtZmFjZUggKiAwLjIzKS5zZXREaXNwbGF5U2l6ZShpY29uU2l6ZSwgaWNvblNpemUpO1xuXG4gICAgLy8gQ2xhc3NpYyBob3Jpem9udGFsIGJyYXNzIGRvbWlubyBkaXZpZGVyIGxpbmVcbiAgICB0aWxlLmRpdmlkZXIuY2xlYXIoKTtcbiAgICB0aWxlLmRpdmlkZXIubGluZVN0eWxlKDIsIDB4Yzk5MjJjLCAwLjc1KTtcbiAgICB0aWxlLmRpdmlkZXIuYmVnaW5QYXRoKCk7XG4gICAgdGlsZS5kaXZpZGVyLm1vdmVUbyhmYWNlT2Zmc2V0WCAtIGZhY2VXICogMC4zNiwgLWZhY2VIICogMC4wMyk7XG4gICAgdGlsZS5kaXZpZGVyLmxpbmVUbyhmYWNlT2Zmc2V0WCArIGZhY2VXICogMC4zNiwgLWZhY2VIICogMC4wMyk7XG4gICAgdGlsZS5kaXZpZGVyLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENyaXNwIHJlYWRhYmxlIHRleHQgaW4gbG93ZXIgaGFsZiBvZiBkb21pbm8gZmFjZSAobmV2ZXIgc3BsaXRzIHdvcmRzIG1pZC13b3JkKVxuICAgIGNvbnN0IGZvbnRTaXplID0gTWF0aC5tYXgoOC41LCBNYXRoLm1pbigxMi41LCBmYWNlVyAqIDAuMTMyKSk7XG4gICAgdGlsZS5sYWJlbC5zZXRGb250U2l6ZShgJHtmb250U2l6ZS50b0ZpeGVkKDEpfXB4YCk7XG4gICAgdGlsZS5sYWJlbC5zZXRXb3JkV3JhcFdpZHRoKGZhY2VXICogMC44NiwgZmFsc2UpO1xuICAgIHRpbGUubGFiZWwuc2V0UG9zaXRpb24oZmFjZU9mZnNldFgsIGZhY2VIICogMC4yMik7XG5cbiAgICBpZiAodGlsZS5iYWRnZSkge1xuICAgICAgY29uc3QgYmFkZ2VTaXplID0gTWF0aC5tYXgoOSwgTWF0aC5taW4oMTEsIE1hdGguZmxvb3IoZmFjZVcgKiAwLjEyKSkpO1xuICAgICAgdGlsZS5iYWRnZS5zZXRGb250U2l6ZShgJHtiYWRnZVNpemV9cHhgKTtcbiAgICAgIHRpbGUuYmFkZ2Uuc2V0UG9zaXRpb24oZmFjZU9mZnNldFgsIC1mYWNlSCAqIDAuNDYpO1xuICAgIH1cblxuICAgIGlmICghdGlsZS5pc1RyaWdnZXIgJiYgdGlsZS5jb250YWluZXIuaW5wdXQpIHtcbiAgICAgIGNvbnN0IGhpdEFyZWEgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC10aGlzLmNhcmRXICogMC41NiwgLXRoaXMuY2FyZEggKiAwLjU1LCB0aGlzLmNhcmRXICogMS4xMiwgdGhpcy5jYXJkSCAqIDEuMSk7XG4gICAgICB0aWxlLmNvbnRhaW5lci5pbnB1dC5oaXRBcmVhID0gaGl0QXJlYTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUcmFja0Jhc2UoKTogdm9pZCB7XG4gICAgdGhpcy50cmFja0dyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICAvLyBIb3Jpem9udGFsIHJlY2Vzc2VkIGJyYXNzIHJhaWwgYmVoaW5kIGFsbCB0cmFjayBzdGF0aW9uc1xuICAgIGNvbnN0IHJhaWxYMSA9IHRoaXMudHJpZ2dlclBvcy54O1xuICAgIGNvbnN0IHJhaWxYMiA9IHRoaXMuYmVsbFBvcy54O1xuICAgIGNvbnN0IHJhaWxIID0gTWF0aC5tYXgoMTYsIHRoaXMuY2FyZEggKiAwLjE0KTtcblxuICAgIHRoaXMudHJhY2tHcmFwaGljcy5maWxsU3R5bGUoMHgxNDMzMjgsIDAuNzUpO1xuICAgIHRoaXMudHJhY2tHcmFwaGljcy5maWxsUm91bmRlZFJlY3QocmFpbFgxIC0gMTIsIHRoaXMudHJhY2tZIC0gcmFpbEggLyAyLCByYWlsWDIgLSByYWlsWDEgKyAyNCwgcmFpbEgsIDgpO1xuICAgIHRoaXMudHJhY2tHcmFwaGljcy5saW5lU3R5bGUoMi41LCAweGM5OTIyYywgMC43NSk7XG4gICAgdGhpcy50cmFja0dyYXBoaWNzLnN0cm9rZVJvdW5kZWRSZWN0KHJhaWxYMSAtIDEyLCB0aGlzLnRyYWNrWSAtIHJhaWxIIC8gMiwgcmFpbFgyIC0gcmFpbFgxICsgMjQsIHJhaWxILCA4KTtcblxuICAgIC8vIERyYXcgZWFjaCByZWNlc3NlZCBzbG90XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIHMuYmcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IHN3ID0gdGhpcy5jYXJkVyAqIDEuMDQ7XG4gICAgICBjb25zdCBzaCA9IHRoaXMuY2FyZEggKiAxLjA0O1xuXG4gICAgICAvLyBEYXJrIGZlbHQgcmVjZXNzXG4gICAgICBzLmJnLmZpbGxTdHlsZSgweDEwMmUyNCwgMC42NSk7XG4gICAgICBzLmJnLmZpbGxSb3VuZGVkUmVjdChzLnggLSBzdyAvIDIsIHMueSAtIHNoIC8gMiwgc3csIHNoLCAxNCk7XG5cbiAgICAgIC8vIERhc2hlZC1sb29rIGJyYXNzIGNvcm5lciBmcmFtZVxuICAgICAgcy5iZy5saW5lU3R5bGUoMi41LCAweGUwYjI0YywgMC44KTtcbiAgICAgIHMuYmcuc3Ryb2tlUm91bmRlZFJlY3Qocy54IC0gc3cgLyAyLCBzLnkgLSBzaCAvIDIsIHN3LCBzaCwgMTQpO1xuXG4gICAgICBzLm51bVRleHQuc2V0UG9zaXRpb24ocy54LCBzLnkpO1xuICAgICAgcy5udW1UZXh0LnNldEZvbnRTaXplKGAke01hdGgubWF4KDEyLCBNYXRoLm1pbigxNiwgTWF0aC5mbG9vcih0aGlzLmNhcmRXICogMC4xNSkpKX1weGApO1xuICAgICAgcy5oaXRab25lLnNldFBvc2l0aW9uKHMueCwgcy55KS5zZXRTaXplKHN3LCBzaCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29ubmVjdG9ycyhsaXRVcFRvSW5kZXg6IG51bWJlciwgc3RhbGxJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhdGlvbnM6IHsgeDogbnVtYmVyOyBoYWxmVzogbnVtYmVyIH1bXSA9IFtcbiAgICAgIHsgeDogdGhpcy50cmlnZ2VyUG9zLngsIGhhbGZXOiB0aGlzLmNhcmRXICogMC41NCB9LFxuICAgICAgLi4udGhpcy5zbG90cy5tYXAoKHMpID0+ICh7IHg6IHMueCwgaGFsZlc6IHRoaXMuY2FyZFcgKiAwLjU0IH0pKSxcbiAgICAgIHsgeDogdGhpcy5iZWxsUG9zLngsIGhhbGZXOiB0aGlzLmNhcmRXICogMC40MiB9LFxuICAgIF07XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY29ubmVjdG9yQXJyb3dzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5jb25uZWN0b3JBcnJvd3NbaV07XG4gICAgICBnLmNsZWFyKCk7XG4gICAgICBjb25zdCBsZWZ0ID0gc3RhdGlvbnNbaV07XG4gICAgICBjb25zdCByaWdodCA9IHN0YXRpb25zW2kgKyAxXTtcbiAgICAgIGlmICghbGVmdCB8fCAhcmlnaHQpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCB4MSA9IGxlZnQueCArIGxlZnQuaGFsZlcgKyAzO1xuICAgICAgY29uc3QgeDIgPSByaWdodC54IC0gcmlnaHQuaGFsZlcgLSAzO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLnRyYWNrWTtcbiAgICAgIGlmICh4MiAtIHgxIDwgOCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGlzTGl0ID0gaSA8PSBsaXRVcFRvSW5kZXg7XG4gICAgICBjb25zdCBpc1N0YWxsZWQgPSBpID09PSBzdGFsbEluZGV4O1xuICAgICAgY29uc3QgY29sb3IgPSBpc1N0YWxsZWQgPyAweGZmNWE0NyA6IGlzTGl0ID8gMHg1MmUwOWIgOiAweGYyYzg1YjtcblxuICAgICAgZy5saW5lU3R5bGUoaXNMaXQgPyA1IDogMy41LCBjb2xvciwgaXNMaXQgPyAxIDogMC45KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh4MSwgY3kpO1xuICAgICAgZy5saW5lVG8oeDIgLSA4LCBjeSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQ3Jpc3AgZGlyZWN0aW9uYWwgYXJyb3doZWFkXG4gICAgICBnLmZpbGxTdHlsZShjb2xvciwgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oeDIsIGN5KTtcbiAgICAgIGcubGluZVRvKHgyIC0gMTEsIGN5IC0gNyk7XG4gICAgICBnLmxpbmVUbyh4MiAtIDExLCBjeSArIDcpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEb2NrVHJheSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHksIHcsIGggfSA9IHRoaXMuZG9ja1JlY3Q7XG4gICAgdGhpcy5kb2NrR3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIFdhcm0gZGFyayB3YWxudXQgcmVjZXNzZWQgZG9ja1xuICAgIHRoaXMuZG9ja0dyYXBoaWNzLmZpbGxTdHlsZSgweDJlMTkwZCwgMC45KTtcbiAgICB0aGlzLmRvY2tHcmFwaGljcy5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgMTYpO1xuXG4gICAgLy8gQnJhc3MgdHJpbSBib3JkZXJcbiAgICB0aGlzLmRvY2tHcmFwaGljcy5saW5lU3R5bGUoMywgMHhjOTkyMmMsIDAuOTIpO1xuICAgIHRoaXMuZG9ja0dyYXBoaWNzLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIDE2KTtcblxuICAgIC8vIElubmVyIGZlbHQgc3RyaXBcbiAgICB0aGlzLmRvY2tHcmFwaGljcy5maWxsU3R5bGUoMHgxYzEwMDgsIDAuNTUpO1xuICAgIHRoaXMuZG9ja0dyYXBoaWNzLmZpbGxSb3VuZGVkUmVjdCh4ICsgOCwgeSArIDIyLCB3IC0gMTYsIGggLSAzMCwgMTApO1xuXG4gICAgY29uc3QgaXNDb2Fyc2UgPSB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5kb2NrTGFiZWwuc2V0VGV4dChcbiAgICAgIGlzQ29hcnNlXG4gICAgICAgID8gJ0VWRU5UIERPTUlOTyBUUkFZIFx1MjAxNCBEcmFnIG9yIHRhcCBhIHRpbGUsIHRoZW4gdGFwIGEgc2xvdCdcbiAgICAgICAgOiAnRVZFTlQgRE9NSU5PIFRSQVkgXHUyMDE0IERyYWcgb3IgY2xpY2sgYSB0aWxlIHRvIHdpcmUgdGhlIHRyYWNrJ1xuICAgICk7XG4gICAgdGhpcy5kb2NrTGFiZWwuc2V0UG9zaXRpb24oeCArIHcgLyAyLCB5ICsgNSk7XG4gICAgdGhpcy5kb2NrTGFiZWwuc2V0Rm9udFNpemUoaCA8IDEzNSA/ICcxMXB4JyA6ICcxM3B4Jyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBJY29uSWQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgSUNPTl9TSVpFID0gMTI4O1xuXG5mdW5jdGlvbiBkcmF3Q2lyY2xlKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHI6IG51bWJlcixcbiAgZmlsbDogc3RyaW5nLFxuICBzdHJva2UgPSAnIzJjMWEwZScsXG4gIGx3ID0gNFxuKTogdm9pZCB7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyh4LCB5LCByLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsU3R5bGUgPSBmaWxsO1xuICBjdHguZmlsbCgpO1xuICBpZiAobHcgPiAwKSB7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSBsdztcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd1JvdW5kZWRSZWN0KFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHc6IG51bWJlcixcbiAgaDogbnVtYmVyLFxuICByOiBudW1iZXIsXG4gIGZpbGw6IHN0cmluZyxcbiAgc3Ryb2tlID0gJyMyYzFhMGUnLFxuICBsdyA9IDRcbik6IHZvaWQge1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5yb3VuZFJlY3QoeCwgeSwgdywgaCwgcik7XG4gIGN0eC5maWxsU3R5bGUgPSBmaWxsO1xuICBjdHguZmlsbCgpO1xuICBpZiAobHcgPiAwKSB7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSBsdztcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0Nsb3VkKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCBzY2FsZTogbnVtYmVyLCBmaWxsOiBzdHJpbmcpOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICBjdHguc2NhbGUoc2NhbGUsIHNjYWxlKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKC0yMiwgNiwgMTgsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmFyYygwLCAtNiwgMjMsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmFyYygyNCwgNSwgMTcsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LnJlY3QoLTIyLCAyLCA0NiwgMjIpO1xuICBjdHguZmlsbFN0eWxlID0gZmlsbDtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICBjdHgubGluZVdpZHRoID0gNCAvIHNjYWxlO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoLTIyLCA2LCAxOCwgTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDEuNjUpO1xuICBjdHguYXJjKDAsIC02LCAyMywgTWF0aC5QSSAqIDEuMDUsIE1hdGguUEkgKiAxLjk1KTtcbiAgY3R4LmFyYygyNCwgNSwgMTcsIE1hdGguUEkgKiAxLjM1LCBNYXRoLlBJICogMC41KTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbFN0eWxlID0gZmlsbDtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiByZW5kZXJJY29uKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBpZDogSWNvbklkKTogdm9pZCB7XG4gIGN0eC5jbGVhclJlY3QoMCwgMCwgSUNPTl9TSVpFLCBJQ09OX1NJWkUpO1xuICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG5cbiAgLy8gU29mdCBjaXJjdWxhciBzdG9yeWJvb2sgYmFja2luZyBtZWRhbGxpb25cbiAgZHJhd0NpcmNsZShjdHgsIDY0LCA2NCwgNTYsICcjZjRlN2M2JywgJyNjNjlhNDcnLCA0KTtcblxuICBzd2l0Y2ggKGlkKSB7XG4gICAgY2FzZSAnc3VuX29jZWFuJzoge1xuICAgICAgLy8gU3VuIHJheXMgKyBicmlnaHQgc3VuXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2U1OGUxYSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gNDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDY0ICsgTWF0aC5jb3MoYSkgKiAyNCwgNDIgKyBNYXRoLnNpbihhKSAqIDI0KTtcbiAgICAgICAgY3R4LmxpbmVUbyg2NCArIE1hdGguY29zKGEpICogMzMsIDQyICsgTWF0aC5zaW4oYSkgKiAzMyk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgNDIsIDE4LCAnI2ZmZDIzZicsICcjMmMxYTBlJywgNCk7XG4gICAgICAvLyBPY2VhbiB3YXZlc1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygyMiwgODIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMzYsIDcwLCA1MCwgODIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNjQsIDk0LCA3OCwgODIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oOTIsIDcwLCAxMDYsIDgyKTtcbiAgICAgIGN0eC5saW5lVG8oMTA2LCAxMDIpO1xuICAgICAgY3R4LmxpbmVUbygyMiwgMTAyKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzJiOTVkNic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd2YXBvcic6IHtcbiAgICAgIC8vIFdhdGVyIHB1ZGRsZSBhdCBib3R0b21cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDY0LCA5NiwgMzYsIDEwLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzOGEzZTAnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmMxYTBlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBSaXNpbmcgd2F2eSBzdGVhbSBhcnJvd3NcbiAgICAgIGZvciAoY29uc3Qgb3ggb2YgWzQyLCA2NCwgODZdKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhveCwgODQpO1xuICAgICAgICBjdHguYmV6aWVyQ3VydmVUbyhveCAtIDEwLCA2OCwgb3ggKyAxMCwgNTQsIG94LCAzNCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNGFhOGM5JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgLy8gQXJyb3doZWFkXG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhveCAtIDcsIDQyKTtcbiAgICAgICAgY3R4LmxpbmVUbyhveCwgMzApO1xuICAgICAgICBjdHgubGluZVRvKG94ICsgNywgNDIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjbG91ZHMnOiB7XG4gICAgICBkcmF3Q2xvdWQoY3R4LCA1NiwgNTQsIDAuOTUsICcjZDllZWY3Jyk7XG4gICAgICBkcmF3Q2xvdWQoY3R4LCA3NCwgNzQsIDAuODUsICcjZmZmZmZmJyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdyYWluX2dhcmRlbic6IHtcbiAgICAgIGRyYXdDbG91ZChjdHgsIDY0LCAzOCwgMC44LCAnIzllYzRkOScpO1xuICAgICAgLy8gUmFpbmRyb3BzXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJiODhjOSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNC41O1xuICAgICAgZm9yIChjb25zdCByeCBvZiBbNDQsIDY0LCA4NF0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHJ4LCA2MCk7XG4gICAgICAgIGN0eC5saW5lVG8ocnggLSA0LCA3NCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIC8vIExpdHRsZSBncmVlbiBzcHJvdXQgYXQgYm90dG9tXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJiOGEzZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDEwNCk7XG4gICAgICBjdHgubGluZVRvKDY0LCA4Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM1MWNmNjYnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg1NCwgODYsIDEwLCA2LCAtMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNzQsIDg2LCAxMCwgNiwgMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAndGltZXInOiB7XG4gICAgICAvLyBLaXRjaGVuIHRpbWVyIGNsb2NrIHdpdGggcmVkIFhcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgNjYsIDMyLCAnI2ZmZjhlOCcsICcjMmMxYTBlJywgNC41KTtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDU0LCAyNCwgMjAsIDEwLCA0LCAnI2Q5NDgzYicpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDY2KTtcbiAgICAgIGN0eC5saW5lVG8oNjQsIDQ2KTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDY2KTtcbiAgICAgIGN0eC5saW5lVG8oODAsIDY2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFJlZCBzbGFzaC9YIGJhZGdlXG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgOTAsIDkwLCAxNiwgJyNkOTQ4M2InLCAnIzJjMWEwZScsIDMuNSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oODMsIDgzKTtcbiAgICAgIGN0eC5saW5lVG8oOTcsIDk3KTtcbiAgICAgIGN0eC5tb3ZlVG8oOTcsIDgzKTtcbiAgICAgIGN0eC5saW5lVG8oODMsIDk3KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Nvb2tpZXNfb3Zlbic6IHtcbiAgICAgIC8vIE92ZW4gZG9vclxuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMjYsIDM2LCA3NiwgNjIsIDEwLCAnI2NmNmEzYScpO1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMzYsIDUyLCA1NiwgMzYsIDYsICcjM2IyNDE2Jyk7XG4gICAgICAvLyBHbG93aW5nIHdhcm0gaW50ZXJpb3IgKyBkYXJrIGNvb2tpZXNcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDQwLCA1NiwgNDgsIDI4LCA0LCAnI2ZmOTIyYicsICcjMmMxYTBlJywgMi41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NCwgNzIsIDcsICcjNGEyYjE4JywgJyMyYzFhMGUnLCAyKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA3NCwgNzIsIDcsICcjNGEyYjE4JywgJyMyYzFhMGUnLCAyKTtcbiAgICAgIC8vIFdpc3Agb2Ygc21va2VcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNzc3JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg1NiwgMzQpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNDgsIDI0LCA1OCwgMTgpO1xuICAgICAgY3R4Lm1vdmVUbyg3NCwgMzQpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oODIsIDI0LCA3MiwgMTgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc21va2VfYWxhcm0nOiB7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDY0LCAyOCwgJyNmMWYzZjUnLCAnIzJjMWEwZScsIDQuNSk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDY0LCAxMCwgJyNlMDMxMzEnLCAnIzJjMWEwZScsIDMpO1xuICAgICAgLy8gTG91ZCBzb3VuZCB3YXZlc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlMDMxMzEnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgIGZvciAoY29uc3QgciBvZiBbMzgsIDQ3XSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoNjQsIDY0LCByLCAtMC41LCAwLjUpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyg2NCwgNjQsIHIsIE1hdGguUEkgLSAwLjUsIE1hdGguUEkgKyAwLjUpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdvcGVuX3dpbmRvdyc6IHtcbiAgICAgIC8vIFNreSBmcmFtZVxuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMzAsIDI4LCA2OCwgNzAsIDYsICcjOGNlMGZmJyk7XG4gICAgICAvLyBXaW5kb3cgc2h1dHRlcnMgb3BlbmVkIHdpZGVcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDIwLCAyOCwgMTgsIDcwLCA0LCAnI2I4NmIzNScpO1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgOTAsIDI4LCAxOCwgNzAsIDQsICcjYjg2YjM1Jyk7XG4gICAgICAvLyBGcmVzaCBicmVlemUgc3dpcmxzXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDIsIDUyKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDY0LCA0MiwgODIsIDUyKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDIsIDcyKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDY0LCA2MiwgODIsIDcyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Zsb3dlcic6IHtcbiAgICAgIC8vIEdyZWVuIHN0ZW1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmY5ZTQ0JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgNjgpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgMTA0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFBldGFsc1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyAzO1xuICAgICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQgKyBNYXRoLmNvcyhhKSAqIDIwLCA1MiArIE1hdGguc2luKGEpICogMjAsIDEzLCAnI2ZmNmI5ZCcsICcjMmMxYTBlJywgMy41KTtcbiAgICAgIH1cbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgNTIsIDEzLCAnI2ZmZDQzYicsICcjMmMxYTBlJywgMy41KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2JlZSc6IHtcbiAgICAgIC8vIFdpbmdzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNlN2Y1ZmYnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDU0LCA0NCwgMTQsIDEwLCAtMC40LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNzIsIDQ0LCAxNCwgMTAsIDAuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFN0cmlwZWQgYm9keVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNjQsIDY4LCAyOCwgMjAsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZjYzQxOSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMmMxYTBlJztcbiAgICAgIGN0eC5maWxsUmVjdCg1NCwgNTAsIDcsIDM2KTtcbiAgICAgIGN0eC5maWxsUmVjdCg2OCwgNTAsIDcsIDM2KTtcbiAgICAgIC8vIEV5ZVxuICAgICAgZHJhd0NpcmNsZShjdHgsIDQ2LCA2NCwgMy41LCAnIzJjMWEwZScsICcjMmMxYTBlJywgMCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwb2xsZW4nOiB7XG4gICAgICAvLyBHb2xkZW4gcG9sbGVuIHB1ZmZzICsgc3BhcmtsZXNcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgNjQsIDE2LCAnI2ZmZDQzYicsICcjMmMxYTBlJywgMy41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA0MCwgNTQsIDExLCAnI2ZhYjAwNScsICcjMmMxYTBlJywgMyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgODgsIDU2LCAxMiwgJyNmZmUwNjYnLCAnIzJjMWEwZScsIDMpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDUwLCA4NiwgMTAsICcjZmZlMDY2JywgJyMyYzFhMGUnLCAzKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA4MCwgODQsIDExLCAnI2ZhYjAwNScsICcjMmMxYTBlJywgMyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDM4LCA5LCAnI2ZmZjNiZicsICcjMmMxYTBlJywgMi41KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2FwcGxlJzoge1xuICAgICAgLy8gUmVkIGFwcGxlXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDU0LCA3MCwgMjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoNzQsIDcwLCAyNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZTAzMTMxJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDQ4KTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDQ0LCAzOCwgMjYsIDU2LCAzNiwgODQpO1xuICAgICAgY3R4LmJlemllckN1cnZlVG8oNDQsIDEwMiwgNTgsIDk4LCA2NCwgOTIpO1xuICAgICAgY3R4LmJlemllckN1cnZlVG8oNzAsIDk4LCA4NCwgMTAyLCA5MiwgODQpO1xuICAgICAgY3R4LmJlemllckN1cnZlVG8oMTAyLCA1NiwgODQsIDM4LCA2NCwgNDgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZTAzMTMxJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBTdGVtICYgbGVhZlxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM1YzM0MWQnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA0OCk7XG4gICAgICBjdHgubGluZVRvKDY2LCAzMCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM0MGMwNTcnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNzgsIDM2LCAxMSwgNiwgLTAuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmMxYTBlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncGFzc2luZ19jbG91ZCc6IHtcbiAgICAgIGRyYXdDbG91ZChjdHgsIDY0LCA2MiwgMS4wNSwgJyNlOWVjZWYnKTtcbiAgICAgIC8vIE1vdGlvbiBsaW5lc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM4NjhlOTYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDIwLCA1Nik7XG4gICAgICBjdHgubGluZVRvKDM0LCA1Nik7XG4gICAgICBjdHgubW92ZVRvKDE2LCA2OCk7XG4gICAgICBjdHgubGluZVRvKDMwLCA2OCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzcXVpcnJlbCc6IHtcbiAgICAgIC8vIEZsdWZmeSB0YWlsXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg4MiwgNTgsIDE4LCAyOCwgMC4zNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYjg1ZDI4JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEJvZHkgJiBoZWFkXG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNTYsIDc2LCAxOCwgJyNjZjcwMzgnLCAnIzJjMWEwZScsIDQpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDUyLCA0OCwgMTQsICcjY2Y3MDM4JywgJyMyYzFhMGUnLCA0KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA0NywgNDUsIDMsICcjMmMxYTBlJywgJyMyYzFhMGUnLCAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3JhaW5faGlsbCc6IHtcbiAgICAgIC8vIEJhcmUgYnJvd24gaGlsbFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygyMCwgMTAwKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDY0LCA0NiwgMTA4LCAxMDApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYTg2YjNjJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEhlYXZ5IHJhaW5cbiAgICAgIGRyYXdDbG91ZChjdHgsIDY0LCAzNCwgMC43MiwgJyM4MjlhYjEnKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMWM3ZWQ2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgZm9yIChjb25zdCByeCBvZiBbNDIsIDU2LCA3MCwgODRdKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhyeCwgNTApO1xuICAgICAgICBjdHgubGluZVRvKHJ4IC0gNSwgNjYpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd3YXNoX3NvaWwnOiB7XG4gICAgICAvLyBTbG9wZWQgYnJvd24gZGlydCBzbGlkaW5nIGRvd24gd2l0aCB3YXRlciBzdHJlYWtzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDIyLCA0MCk7XG4gICAgICBjdHgubGluZVRvKDEwNCwgOTIpO1xuICAgICAgY3R4LmxpbmVUbygyMiwgOTYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOWM1YzJiJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFJvbGxpbmcgcGViYmxlc1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDY4LCA1NiwgOCwgJyM3YTQ0MWQnLCAnIzJjMWEwZScsIDMpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDg0LCA2OCwgOSwgJyM3YTQ0MWQnLCAnIzJjMWEwZScsIDMpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDk0LCA4MiwgNywgJyM0ZGFiZjcnLCAnIzJjMWEwZScsIDMpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbXVkZHlfc3RyZWFtJzoge1xuICAgICAgLy8gU3dpcmx5IGJyb3duLXRhbiByaXZlclxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygyMCwgNjIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNDQsIDQ4LCA2NCwgNjIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oODQsIDc2LCAxMDgsIDYyKTtcbiAgICAgIGN0eC5saW5lVG8oMTA4LCA5Mik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg4NCwgMTA2LCA2NCwgOTIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNDQsIDc4LCAyMCwgOTIpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOWM2NjMxJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIE11ZGR5IHJpcHBsZXNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZDRhMzczJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDM2LCA3NCk7XG4gICAgICBjdHgubGluZVRvKDU2LCA3NCk7XG4gICAgICBjdHgubW92ZVRvKDY4LCA4Mik7XG4gICAgICBjdHgubGluZVRvKDkwLCA4Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmaXNoJzoge1xuICAgICAgLy8gQ2xlYXIgYmx1ZSBwb29sICsgYnJpZ2h0IG9yYW5nZSBmaXNoXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg2NCwgNjQsIDQwLCAyOCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYTVkOGZmJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICAvLyBGaXNoIHRhaWxcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNzgsIDY0KTtcbiAgICAgIGN0eC5saW5lVG8oOTgsIDQ4KTtcbiAgICAgIGN0eC5saW5lVG8oOTgsIDgwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmOTIyYic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEZpc2ggYm9keVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNTgsIDY0LCAyNCwgMTYsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmOTIyYic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDQ2LCA2MCwgMy41LCAnIzJjMWEwZScsICcjMmMxYTBlJywgMCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmcm9nJzoge1xuICAgICAgLy8gQ3V0ZSBncmVlbiBmcm9nXG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNTAsIDQ2LCAxMCwgJyM1MWNmNjYnLCAnIzJjMWEwZScsIDMuNSk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNzgsIDQ2LCAxMCwgJyM1MWNmNjYnLCAnIzJjMWEwZScsIDMuNSk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNTAsIDQ2LCA0LCAnIzJjMWEwZScsICcjMmMxYTBlJywgMCk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNzgsIDQ2LCA0LCAnIzJjMWEwZScsICcjMmMxYTBlJywgMCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg2NCwgNzIsIDI4LCAyMiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNDBjMDU3JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3JhaW5jb2F0Jzoge1xuICAgICAgLy8gWWVsbG93IGhvb2RlZCByYWluY29hdFxuICAgICAgZHJhd0NpcmNsZShjdHgsIDY0LCA0MiwgMTYsICcjZmZkNDNiJywgJyMyYzFhMGUnLCA0KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDYsIDU0KTtcbiAgICAgIGN0eC5saW5lVG8oODIsIDU0KTtcbiAgICAgIGN0eC5saW5lVG8oOTIsIDk4KTtcbiAgICAgIGN0eC5saW5lVG8oMzYsIDk4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDQzYic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA1NCk7XG4gICAgICBjdHgubGluZVRvKDY0LCA5OCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmbG9vZF9yb2FkJzoge1xuICAgICAgLy8gUm9hZCBmbG9vZGVkIHdpdGggYmx1ZSBwdWRkbGVzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDQyLCAzMCk7XG4gICAgICBjdHgubGluZVRvKDg2LCAzMCk7XG4gICAgICBjdHgubGluZVRvKDEwNiwgOTgpO1xuICAgICAgY3R4LmxpbmVUbygyMiwgOTgpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOGI1ZTNjJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDY0LCA3NiwgMzQsIDE0LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzMzlhZjAnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3N0dWNrX3dhZ29uJzoge1xuICAgICAgLy8gV29vZGVuIHdhZ29uIHRpbHRlZCBpbiBicm93biBtdWRcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKDY0LCA2Mik7XG4gICAgICBjdHgucm90YXRlKC0wLjE4KTtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIC0zMCwgLTIwLCA2MCwgMjgsIDYsICcjYzk3YTNiJyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgLTE4LCAxMiwgMTIsICcjN2M0YTJhJywgJyMyYzFhMGUnLCA0KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxOCwgMTIsIDEyLCAnIzdjNGEyYScsICcjMmMxYTBlJywgNCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgLy8gTXVkIGJsb2Igb3ZlciBib3R0b21cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDY0LCA5MCwgMzgsIDEyLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM2ZTQyMjAnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmMxYTBlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmbGF0X3N0b25lcyc6IHtcbiAgICAgIC8vIE5lYXQgY29iYmxlc3RvbmUgcGF0dGVyblxuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMjYsIDQ0LCAzNCwgMjIsIDgsICcjYWRiNWJkJyk7XG4gICAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCA2NCwgNDQsIDM4LCAyMiwgOCwgJyNjZWQ0ZGEnKTtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDIyLCA3MCwgNDIsIDIyLCA4LCAnI2NlZDRkYScpO1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgNjgsIDcwLCAzNiwgMjIsIDgsICcjODY4ZTk2Jyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdtYXJrZXRfY2FydCc6IHtcbiAgICAgIC8vIFNtb290aCByb2xsaW5nIGNhcnQgd2l0aCBtb3Rpb24gbGluZXNcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDM0LCA0MCwgNTgsIDMwLCA2LCAnI2UwOTE0NScpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDQ4LCA3OCwgMTMsICcjN2M0YTJhJywgJyMyYzFhMGUnLCA0KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA3OCwgNzgsIDEzLCAnIzdjNGEyYScsICcjMmMxYTBlJywgNCk7XG4gICAgICAvLyBHcmVlbiByb2FkIGxpbmVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmY5ZTQ0JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA1O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygyMiwgOTQpO1xuICAgICAgY3R4LmxpbmVUbygxMDYsIDk0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3Rvd25fY2xvY2snOiB7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDY0LCAzNCwgJyNmZmY0ZDYnLCAnIzg3NWIxNCcsIDYpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA2NCk7XG4gICAgICBjdHgubGluZVRvKDY0LCAzOCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA2NCk7XG4gICAgICBjdHgubGluZVRvKDY0LCA0NCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd3YXJtX2JyZWFkJzoge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNjQsIDcwLCAzNiwgMjIsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2UwOWYzZSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBTY29yZSBtYXJrc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM5YzVjMWEnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBmb3IgKGNvbnN0IG94IG9mIFs0OCwgNjQsIDgwXSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ob3ggLSA1LCA1OCk7XG4gICAgICAgIGN0eC5saW5lVG8ob3ggKyA1LCA2OCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ21hcmJsZV9yYW1wJzoge1xuICAgICAgLy8gV29vZGVuIHJhbXBcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMjIsIDQyKTtcbiAgICAgIGN0eC5saW5lVG8oMTA0LCA4OCk7XG4gICAgICBjdHgubGluZVRvKDEwNCwgMTAwKTtcbiAgICAgIGN0eC5saW5lVG8oMjIsIDU2KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2I1NmUzNSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBTaGlueSBibHVlIGdsYXNzIG1hcmJsZVxuICAgICAgZHJhd0NpcmNsZShjdHgsIDU2LCA0NiwgMTUsICcjMzM5YWYwJywgJyMyYzFhMGUnLCA0KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1MSwgNDEsIDQsICcjZmZmZmZmJywgJyNmZmZmZmYnLCAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2xldmVyJzoge1xuICAgICAgLy8gVHJpYW5nbGUgZnVsY3J1bSArIGJyYXNzIGxldmVyIGJhclxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgNjQpO1xuICAgICAgY3R4LmxpbmVUbyg0NCwgOTYpO1xuICAgICAgY3R4LmxpbmVUbyg4NCwgOTYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzk5MjJjJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZTVhODMyJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxMDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMjYsIDc0KTtcbiAgICAgIGN0eC5saW5lVG8oMTAyLCA0Nik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMjYsIDc0KTtcbiAgICAgIGN0eC5saW5lVG8oMTAyLCA0Nik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd3YXRlcmluZ19jYW4nOiB7XG4gICAgICAvLyBUaWx0ZWQgd2F0ZXJpbmcgY2FuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZSg2NCwgNjQpO1xuICAgICAgY3R4LnJvdGF0ZSgtMC4zNSk7XG4gICAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCAtMjIsIC0xNiwgNDAsIDM0LCA4LCAnIzM4YjJhYycpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE4LCAtNCk7XG4gICAgICBjdHgubGluZVRvKDM4LCAtMTYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3dhdGVyX3NlZWRzJzoge1xuICAgICAgLy8gU29pbCBtb3VuZCArIHdhdGVyIGRyb3BzICsgc2VlZHNcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDY0LCA5MCwgMzgsIDE0LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3YzRhMmEnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmMxYTBlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBEcm9wc1xuICAgICAgZm9yIChjb25zdCByeCBvZiBbNDgsIDY0LCA4MF0pIHtcbiAgICAgICAgZHJhd0NpcmNsZShjdHgsIHJ4LCA0OCwgNywgJyMzMzlhZjAnLCAnIzJjMWEwZScsIDMpO1xuICAgICAgfVxuICAgICAgZHJhd0NpcmNsZShjdHgsIDUyLCA4OCwgNSwgJyNlOWM0NmEnLCAnIzJjMWEwZScsIDIpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDc0LCA4OCwgNSwgJyNlOWM0NmEnLCAnIzJjMWEwZScsIDIpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3Byb3V0cyc6IHtcbiAgICAgIC8vIEx1c2ggZ3JlZW4gc3Byb3V0cyBwb3BwaW5nIGZyb20gc29pbFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNjQsIDk2LCAzNiwgMTAsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzdjNGEyYSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyYzFhMGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmI4YTNlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgOTIpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgNDgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNTFjZjY2JztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmMxYTBlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg0OCwgNTYsIDE2LCAxMCwgLTAuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDgwLCA1NiwgMTYsIDEwLCAwLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICduYXBfY2F0Jzoge1xuICAgICAgLy8gQ3VybGVkIHNsZWVwaW5nIG9yYW5nZSBjYXRcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDY2LCA3NiwgMzAsIDE4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmNTlmMDAnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmMxYTBlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDQ4LCA2MiwgMTUsICcjZjU5ZjAwJywgJyMyYzFhMGUnLCA0KTtcbiAgICAgIC8vIFp6elxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNDk1MDU3JztcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgMjBweCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsVGV4dCgnWnp6JywgNjgsIDQ0KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3N0cmVldF9iZWxsJzoge1xuICAgICAgLy8gRGlzdGFudCBiZWxsXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCAzNCk7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbyg0MiwgMzYsIDM4LCA2NiwgMzIsIDgyKTtcbiAgICAgIGN0eC5saW5lVG8oOTYsIDgyKTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDkwLCA2NiwgODYsIDM2LCA2NCwgMzQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjVjOTVjJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJjMWEwZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgODYsIDgsICcjODc1YjE0JywgJyMyYzFhMGUnLCAzLjUpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckV2ZW50SWNvbnMoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICBjb25zdCBhbGxJY29uczogSWNvbklkW10gPSBbXG4gICAgJ3N1bl9vY2VhbicsICd2YXBvcicsICdjbG91ZHMnLCAncmFpbl9nYXJkZW4nLFxuICAgICd0aW1lcicsICdjb29raWVzX292ZW4nLCAnc21va2VfYWxhcm0nLCAnb3Blbl93aW5kb3cnLFxuICAgICdmbG93ZXInLCAnYmVlJywgJ3BvbGxlbicsICdhcHBsZScsICdwYXNzaW5nX2Nsb3VkJywgJ3NxdWlycmVsJyxcbiAgICAncmFpbl9oaWxsJywgJ3dhc2hfc29pbCcsICdtdWRkeV9zdHJlYW0nLCAnZmlzaCcsICdmcm9nJywgJ3JhaW5jb2F0JyxcbiAgICAnZmxvb2Rfcm9hZCcsICdzdHVja193YWdvbicsICdmbGF0X3N0b25lcycsICdtYXJrZXRfY2FydCcsICd0b3duX2Nsb2NrJywgJ3dhcm1fYnJlYWQnLFxuICAgICdtYXJibGVfcmFtcCcsICdsZXZlcicsICd3YXRlcmluZ19jYW4nLCAnd2F0ZXJfc2VlZHMnLCAnc3Byb3V0cycsICduYXBfY2F0JywgJ3N0cmVldF9iZWxsJyxcbiAgXTtcblxuICBmb3IgKGNvbnN0IGlkIG9mIGFsbEljb25zKSB7XG4gICAgY29uc3Qga2V5ID0gYGljb25fJHtpZH1gO1xuICAgIGlmIChzY2VuZS50ZXh0dXJlcy5leGlzdHMoa2V5KSkgY29udGludWU7XG4gICAgY29uc3QgY2FudmFzVGV4ID0gc2NlbmUudGV4dHVyZXMuY3JlYXRlQ2FudmFzKGtleSwgSUNPTl9TSVpFLCBJQ09OX1NJWkUpO1xuICAgIGlmICghY2FudmFzVGV4KSBjb250aW51ZTtcbiAgICBjb25zdCBjdHggPSBjYW52YXNUZXguZ2V0Q29udGV4dCgpO1xuICAgIHJlbmRlckljb24oY3R4LCBpZCk7XG4gICAgY2FudmFzVGV4LnJlZnJlc2goKTtcbiAgfVxuXG4gIC8vIFNvZnQgcGFydGljbGUgdGV4dHVyZXMgKHNwYXJrICYgY29uZmV0dGkpXG4gIGlmICghc2NlbmUudGV4dHVyZXMuZXhpc3RzKCdwYXJ0aWNsZV9zcGFyaycpKSB7XG4gICAgY29uc3QgYyA9IHNjZW5lLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygncGFydGljbGVfc3BhcmsnLCAzMiwgMzIpO1xuICAgIGlmIChjKSB7XG4gICAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoKTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTYsIDE2LCAyLCAxNiwgMTYsIDE1KTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjU1LCAyMjAsIDEpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsICdyZ2JhKDI1NSwgMjEwLCA4MCwgMC45KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAxNjAsIDIwLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMzIsIDMyKTtcbiAgICAgIGMucmVmcmVzaCgpO1xuICAgIH1cbiAgfVxuXG4gIGlmICghc2NlbmUudGV4dHVyZXMuZXhpc3RzKCdwYXJ0aWNsZV9jb25mZXR0aScpKSB7XG4gICAgY29uc3QgYyA9IHNjZW5lLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygncGFydGljbGVfY29uZmV0dGknLCAxNiwgMTYpO1xuICAgIGlmIChjKSB7XG4gICAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguZmlsbFJlY3QoMiwgNCwgMTIsIDgpO1xuICAgICAgYy5yZWZyZXNoKCk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3dvcmtzaG9wLm1wMycsXG4gIHBpY2t1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcGlja3VwLndhdicsXG4gIHBsYWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZS53YXYnLFxuICBjbGFjazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xhY2sud2F2JyxcbiAgYmVsbDogJ2Fzc2V0cy9hdWRpby9zZnhfYmVsbC53YXYnLFxuICB3aW46ICdhc3NldHMvYXVkaW8vc2Z4X3dpbi53YXYnLFxuICBzdGFsbDogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhbGwud2F2JyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgV29ya3Nob3BBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdyaXBwbGVfZG9taW5vZXNfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBBdWRpbyBkZWNvZGUgbWF5IGZhaWwgb24gaGVhZGxlc3MvcmVzdHJpY3RlZCBlbnZpcm9ubWVudHM7IGtlZXAgc2lsZW50IGdyYWNlZnVsbHlcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcGxheVBpY2t1cCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwaWNrdXAnLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcGxheVBsYWNlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3BsYWNlJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlDbGFjayhzdGVwSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJhdGUgPSAwLjkyICsgTWF0aC5taW4oc3RlcEluZGV4LCA2KSAqIDAuMDc1O1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsYWNrJywgeyB2b2x1bWU6IDAuODUsIHJhdGUsIGppdHRlcjogMC4wMiwgbWluR2FwTXM6IDIwIH0pO1xuICB9XG5cbiAgcGxheUJlbGwoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnYmVsbCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheVdpbigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd3aW4nLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHBsYXlTdGFsbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdzdGFsbCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNiwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAncmlwcGxlX2RvbWlub2VzX3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxuICBjdXJyZW50TGV2ZWxJbmRleDogMCxcbiAgdG90YWxDbGVhcnM6IDAsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZEdhbWVTYXZlKG1heExldmVsczogbnVtYmVyKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBjb21wbGV0ZWRMZXZlbHM6IFtdIH07XG4gICAgfVxuICAgIGNvbnN0IGNvbXBsZXRlZCA9IEFycmF5LmlzQXJyYXkocmF3LmNvbXBsZXRlZExldmVscylcbiAgICAgID8gcmF3LmNvbXBsZXRlZExldmVscy5maWx0ZXIoKG4pOiBuIGlzIG51bWJlciA9PiB0eXBlb2YgbiA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG4pKVxuICAgICAgOiBbXTtcbiAgICBjb25zdCBpZHggPVxuICAgICAgdHlwZW9mIHJhdy5jdXJyZW50TGV2ZWxJbmRleCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHJhdy5jdXJyZW50TGV2ZWxJbmRleClcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbihtYXhMZXZlbHMgLSAxLCBNYXRoLmZsb29yKHJhdy5jdXJyZW50TGV2ZWxJbmRleCkpKVxuICAgICAgICA6IDA7XG4gICAgY29uc3QgdG90YWxDbGVhcnMgPVxuICAgICAgdHlwZW9mIHJhdy50b3RhbENsZWFycyA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbENsZWFycylcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy50b3RhbENsZWFycykpXG4gICAgICAgIDogY29tcGxldGVkLmxlbmd0aDtcblxuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5mcm9tKG5ldyBTZXQoY29tcGxldGVkKSksXG4gICAgICBjdXJyZW50TGV2ZWxJbmRleDogaWR4LFxuICAgICAgdG90YWxDbGVhcnMsXG4gICAgfTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBjb21wbGV0ZWRMZXZlbHM6IFtdIH07XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RHYW1lU2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5vbi1mYXRhbCBpbiBzYW5kYm94ZWQgcHJldmlld3NcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gYXR0YWNoQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gZ2V0U25hcHNob3QoKSwge1xuICAgICAga2V5OiBTQVZFX0tFWSxcbiAgICAgIGludGVydmFsTXM6IDEyMDAwLFxuICAgIH0pO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gKCkgPT4ge307XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDRVosTUFBTSxTQUFzQjtBQUFBLElBQ2pDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixTQUFTO0FBQUEsUUFDUCxJQUFJO0FBQUEsUUFDSixPQUFPO0FBQUEsUUFDUCxNQUFNO0FBQUEsTUFDUjtBQUFBLE1BQ0EsVUFBVTtBQUFBLFFBQ1I7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsUUFDUjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLGFBQWEsQ0FBQztBQUFBLE1BQ2QsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixTQUFTO0FBQUEsUUFDUCxJQUFJO0FBQUEsUUFDSixPQUFPO0FBQUEsUUFDUCxNQUFNO0FBQUEsTUFDUjtBQUFBLE1BQ0EsVUFBVTtBQUFBLFFBQ1I7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsUUFDUjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLGFBQWEsQ0FBQztBQUFBLE1BQ2QsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixRQUFRO0FBQUEsTUFDUixTQUFTO0FBQUEsUUFDUCxJQUFJO0FBQUEsUUFDSixPQUFPO0FBQUEsUUFDUCxNQUFNO0FBQUEsTUFDUjtBQUFBLE1BQ0EsVUFBVTtBQUFBLFFBQ1I7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsUUFDUjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLGFBQWE7QUFBQSxRQUNYO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsVUFDZCxrQkFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixjQUFjO0FBQUEsVUFDZCxrQkFDRTtBQUFBLFFBQ0o7QUFBQSxNQUNGO0FBQUEsTUFDQSxTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLFFBQVE7QUFBQSxNQUNSLFNBQVM7QUFBQSxRQUNQLElBQUk7QUFBQSxRQUNKLE9BQU87QUFBQSxRQUNQLE1BQU07QUFBQSxNQUNSO0FBQUEsTUFDQSxVQUFVO0FBQUEsUUFDUjtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsUUFDUjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxRQUNSO0FBQUEsTUFDRjtBQUFBLE1BQ0EsYUFBYTtBQUFBLFFBQ1g7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxVQUNkLGtCQUNFO0FBQUEsUUFDSjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxVQUNkLGtCQUNFO0FBQUEsUUFDSjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsU0FBUztBQUFBLFFBQ1AsSUFBSTtBQUFBLFFBQ0osT0FBTztBQUFBLFFBQ1AsTUFBTTtBQUFBLE1BQ1I7QUFBQSxNQUNBLFVBQVU7QUFBQSxRQUNSO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsUUFDUjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFFBQ1I7QUFBQSxNQUNGO0FBQUEsTUFDQSxhQUFhO0FBQUEsUUFDWDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FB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
