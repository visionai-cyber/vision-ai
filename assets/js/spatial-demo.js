/**
 * Vision::AI — Interactive 3D Spatial / Gaussian Splatting Digital Twin Viewport
 * Pure 60fps HTML5 Canvas 3D projection engine (zero heavy external runtime bloat).
 * Supports: 360-deg drag orbit, Gaussian Splats mode, Spatial Mesh mode, Depth Pass mode, & 3D-pinned IoT Telemetry.
 */
window.initSpatialViewport = function () {
  const canvas = document.getElementById("spatial-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const state = {
    mode: "splat", // 'splat' | 'mesh' | 'depth'
    telemetry: true,
    autoOrbit: true,
    yaw: 0.62,
    pitch: 0.34,
    dragging: false,
    lastX: 0,
    lastY: 0
  };

  // Build deterministic 3D architectural / industrial digital twin geometry + 900 volumetric Gaussian splats
  const splats = [];
  const meshVerts = [];
  const meshEdges = [];

  // Deterministic PRNG
  let seed = 42026;
  function rand() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // 1. Architectural core structure (tiered glass pavilion + central twin reactor prism)
  function addBox(cx, cy, cz, sx, sy, sz, colorTag) {
    const base = meshVerts.length;
    const dx = sx / 2, dy = sy / 2, dz = sz / 2;
    const pts = [
      [cx - dx, cy - dy, cz - dz], [cx + dx, cy - dy, cz - dz],
      [cx + dx, cy + dy, cz - dz], [cx - dx, cy + dy, cz - dz],
      [cx - dx, cy - dy, cz + dz], [cx + dx, cy - dy, cz + dz],
      [cx + dx, cy + dy, cz + dz], [cx - dx, cy + dy, cz + dz]
    ];
    pts.forEach((p) => meshVerts.push(p));
    const pairs = [
      [0,1],[1,2],[2,3],[3,0],
      [4,5],[5,6],[6,7],[7,4],
      [0,4],[1,5],[2,6],[3,7]
    ];
    pairs.forEach(([a, b]) => meshEdges.push([base + a, base + b, colorTag]));

    // Populate volumetric Gaussian splats along surface & edges of this volume
    const count = Math.round((sx * sy + sy * sz + sx * sz) * 28);
    for (let i = 0; i < count; i++) {
      const face = Math.floor(rand() * 6);
      let x = cx + (rand() - 0.5) * sx;
      let y = cy + (rand() - 0.5) * sy;
      let z = cz + (rand() - 0.5) * sz;
      if (face === 0) x = cx - dx;
      else if (face === 1) x = cx + dx;
      else if (face === 2) y = cy - dy;
      else if (face === 3) y = cy + dy;
      else if (face === 4) z = cz - dz;
      else z = cz + dz;

      splats.push({
        x: x + (rand() - 0.5) * 0.08,
        y: y + (rand() - 0.5) * 0.08,
        z: z + (rand() - 0.5) * 0.08,
        r: 2.4 + rand() * 5.2,
        tag: colorTag,
        alpha: 0.34 + rand() * 0.45
      });
    }
  }

  // Base platform plinth
  addBox(0, -1.05, 0, 3.6, 0.22, 3.6, "slate");
  // Main cantilevered glass-slate architectural wing
  addBox(-0.55, -0.35, 0.1, 1.9, 1.15, 1.7, "cyan");
  // Upper floating monolith gallery
  addBox(0.55, 0.42, -0.15, 1.75, 0.92, 1.45, "gold");
  // Vertical core tower
  addBox(0.0, 0.15, 0.0, 0.72, 2.1, 0.72, "indigo");

  // Orbital lidar/spatial scanning ring points
  for (let i = 0; i < 140; i++) {
    const a = (i / 140) * Math.PI * 2;
    const rad = 2.45 + (rand() - 0.5) * 0.16;
    splats.push({
      x: Math.cos(a) * rad,
      y: -1.12 + (rand() - 0.5) * 0.05,
      z: Math.sin(a) * rad,
      r: 1.8 + rand() * 2.2,
      tag: i % 5 === 0 ? "gold" : "cyan",
      alpha: 0.42
    });
  }

  // Ground reference grid lines
  const gridEdges = [];
  const gridBase = meshVerts.length;
  const gSteps = 8;
  const gExtent = 3.2;
  for (let i = 0; i <= gSteps; i++) {
    const t = -gExtent + (i / gSteps) * (gExtent * 2);
    const idx = meshVerts.length;
    meshVerts.push([t, -1.18, -gExtent], [t, -1.18, gExtent], [-gExtent, -1.18, t], [gExtent, -1.18, t]);
    gridEdges.push([idx, idx + 1], [idx + 2, idx + 3]);
  }

  // 3D-pinned IoT / Digital Twin telemetry anchors
  const sensors = [
    { x: 0.95, y: 0.95, z: 0.45, id: "TWIN_01", val: "3DGS · 148k splats", col: "#E5B869" },
    { x: -1.35, y: 0.2, z: 0.85, id: "LIDAR_SYNC", val: "DRIFT 0.02mm", col: "#38BDF8" },
    { x: 0.0, y: 1.32, z: 0.0, id: "THERMAL", val: "21.4°C · NOMINAL", col: "#34D399" }
  ];

  function project(x, y, z, w, h) {
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);

    // Rotate Y (yaw)
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    // Rotate X (pitch)
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;

    const camDist = 6.2;
    const depth = camDist + z2;
    const fov = Math.min(w, h) * 1.08;
    const scale = fov / Math.max(1.2, depth);
    return {
      sx: w * 0.5 + x1 * scale,
      sy: h * 0.54 - y2 * scale,
      depth,
      scale
    };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.round(rect.width * dpr));
    canvas.height = Math.max(220, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function depthColor(depth) {
    // Smooth depth ramp: near = bright amber/cyan, far = deep violet
    const t = Math.max(0, Math.min(1, (depth - 3.6) / 5.2));
    const r = Math.round(245 * (1 - t) + 46 * t);
    const g = Math.round(196 * (1 - t) + 16 * t);
    const b = Math.round(115 * (1 - t) + 128 * t);
    return `rgb(${r},${g},${b})`;
  }

  function tagRGB(tag) {
    if (tag === "gold") return "229, 184, 105";
    if (tag === "cyan") return "56, 189, 248";
    if (tag === "indigo") return "129, 140, 248";
    return "148, 163, 184";
  }

  function render() {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    if (state.autoOrbit && !state.dragging) {
      state.yaw += 0.0045;
    }

    // Background radial glow
    ctx.clearRect(0, 0, w, h);
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
    bgGrad.addColorStop(0, state.mode === "depth" ? "#151226" : "#11192a");
    bgGrad.addColorStop(1, "#06080d");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Draw subtle ground spatial grid
    ctx.lineWidth = 1;
    ctx.strokeStyle = state.mode === "depth" ? "rgba(167, 139, 250, 0.14)" : "rgba(56, 189, 248, 0.11)";
    ctx.beginPath();
    for (let i = 0; i < gridEdges.length; i++) {
      const [ia, ib] = gridEdges[i];
      const pa = project(meshVerts[ia][0], meshVerts[ia][1], meshVerts[ia][2], w, h);
      const pb = project(meshVerts[ib][0], meshVerts[ib][1], meshVerts[ib][2], w, h);
      ctx.moveTo(pa.sx, pa.sy);
      ctx.lineTo(pb.sx, pb.sy);
    }
    ctx.stroke();

    if (state.mode === "mesh") {
      // Crisp wireframe mesh + anchor vertices
      meshEdges.forEach(([ia, ib, tag]) => {
        const pa = project(meshVerts[ia][0], meshVerts[ia][1], meshVerts[ia][2], w, h);
        const pb = project(meshVerts[ib][0], meshVerts[ib][1], meshVerts[ib][2], w, h);
        ctx.strokeStyle = `rgba(${tagRGB(tag)}, 0.85)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      });

      // Vertex squares
      for (let i = 0; i < gridBase; i++) {
        const p = project(meshVerts[i][0], meshVerts[i][1], meshVerts[i][2], w, h);
        ctx.fillStyle = "#E5B869";
        ctx.fillRect(p.sx - 2.5, p.sy - 2.5, 5, 5);
      }
    } else {
      // Project & depth-sort all Gaussian splats back-to-front
      const projected = splats.map((s) => {
        const p = project(s.x, s.y, s.z, w, h);
        return { ...s, ...p };
      });
      projected.sort((a, b) => b.depth - a.depth);

      // Subtle internal architectural wireframe ghost underneath splats
      if (state.mode === "splat") {
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
        ctx.beginPath();
        meshEdges.forEach(([ia, ib]) => {
          const pa = project(meshVerts[ia][0], meshVerts[ia][1], meshVerts[ia][2], w, h);
          const pb = project(meshVerts[ib][0], meshVerts[ib][1], meshVerts[ib][2], w, h);
          ctx.moveTo(pa.sx, pa.sy);
          ctx.lineTo(pb.sx, pb.sy);
        });
        ctx.stroke();
      }

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const rad = Math.max(1.4, (p.r * p.scale) / 96);
        if (state.mode === "depth") {
          ctx.fillStyle = depthColor(p.depth);
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, rad * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Soft Gaussian radial splat
          const rgb = tagRGB(p.tag);
          const g = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, rad * 1.85);
          g.addColorStop(0, `rgba(${rgb}, ${p.alpha})`);
          g.addColorStop(0.55, `rgba(${rgb}, ${p.alpha * 0.35})`);
          g.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = g;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, rad * 1.85, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    // 3D-pinned IoT Telemetry callouts
    if (state.telemetry) {
      ctx.font = "600 11px 'JetBrains Mono', monospace";
      sensors.forEach((s) => {
        const p = project(s.x, s.y, s.z, w, h);
        const lx = p.sx + 26;
        const ly = p.sy - 24;

        ctx.strokeStyle = s.col;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = s.col;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(p.sx + 4, p.sy - 4);
        ctx.lineTo(lx, ly);
        ctx.lineTo(lx + 10, ly);
        ctx.stroke();

        const label = `${s.id} · ${s.val}`;
        const tw = ctx.measureText(label).width + 16;
        ctx.fillStyle = "rgba(8, 11, 18, 0.86)";
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.beginPath();
        ctx.roundRect(lx + 10, ly - 12, tw, 24, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = s.col;
        ctx.fillText(label, lx + 18, ly + 4);
      });
    }

    // HUD coordinates bottom-left
    ctx.font = "500 11px 'JetBrains Mono', monospace";
    ctx.fillStyle = "rgba(152, 164, 184, 0.8)";
    const yawDeg = (((state.yaw * 180) / Math.PI) % 360 + 360) % 360;
    const pitchDeg = ((state.pitch * 180) / Math.PI).toFixed(1);
    ctx.fillText(`CAM YAW ${yawDeg.toFixed(0)}°  PITCH ${pitchDeg}°  MODE ${state.mode.toUpperCase()}`, 14, h - 14);

    requestAnimationFrame(render);
  }

  // Pointer orbit controls
  canvas.addEventListener("pointerdown", (e) => {
    state.dragging = true;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.yaw += dx * 0.009;
    state.pitch = Math.max(-0.5, Math.min(1.05, state.pitch + dy * 0.007));
  });

  canvas.addEventListener("pointerup", () => {
    state.dragging = false;
  });

  // UI Control buttons
  document.querySelectorAll("[data-spatial-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.spatialMode;
      document.querySelectorAll("[data-spatial-mode]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  const telBtn = document.getElementById("spatial-telemetry-btn");
  if (telBtn) {
    telBtn.addEventListener("click", () => {
      state.telemetry = !state.telemetry;
      telBtn.classList.toggle("active", state.telemetry);
    });
  }

  const orbitBtn = document.getElementById("spatial-orbit-btn");
  if (orbitBtn) {
    orbitBtn.addEventListener("click", () => {
      state.autoOrbit = !state.autoOrbit;
      orbitBtn.classList.toggle("active", state.autoOrbit);
    });
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(render);
};
