"use client";

import { useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ConceptId } from "@/lib/types";
import {
  CONCEPT_3D_THEMES,
  type FloorplanModel,
  type FloorplanRoom,
} from "@/data/floorplans";

export type CameraMode = "maquete" | "walkthrough" | "top";
export type SceneMood = "day" | "golden" | "evening";

interface House3DViewerProps {
  model: FloorplanModel;
  conceptId: ConceptId;
  cameraMode: CameraMode;
  mood: SceneMood;
  activeRoomId: string | null;
  autoTour?: boolean;
}

function createWoodTexture(baseHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    // Plank lines & subtle grain variation
    const plankH = 64;
    for (let y = 0; y < 512; y += plankH) {
      ctx.fillStyle = y % 128 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.04)";
      ctx.fillRect(0, y, 512, plankH - 2);
      ctx.strokeStyle = "rgba(0,0,0,0.16)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();

      // Subtle fiber streaks
      for (let i = 0; i < 24; i++) {
        ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.035)";
        ctx.lineWidth = 1;
        const gy = y + Math.random() * plankH;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(512, gy + (Math.random() - 0.5) * 4);
        ctx.stroke();
      }
      // Vertical plank joint staggered
      const jointX = ((y / plankH) * 173 + 110) % 512;
      ctx.strokeStyle = "rgba(0,0,0,0.14)";
      ctx.beginPath();
      ctx.moveTo(jointX, y);
      ctx.lineTo(jointX, y + plankH);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMarbleTexture(baseHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    // Soft organic veins
    for (let i = 0; i < 16; i++) {
      ctx.strokeStyle =
        i % 3 === 0 ? "rgba(197,164,109,0.18)" : "rgba(90,82,74,0.12)";
      ctx.lineWidth = 1 + Math.random() * 2.5;
      ctx.beginPath();
      let x = Math.random() * 512;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < 512) {
        y += 32;
        x += (Math.random() - 0.5) * 48;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Tile grid
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.lineWidth = 2;
    for (let g = 0; g <= 512; g += 128) {
      ctx.beginPath();
      ctx.moveTo(g, 0);
      ctx.lineTo(g, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, g);
      ctx.lineTo(512, g);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMat(color: string, roughness = 0.72, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addBox(
  parent: THREE.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addPlant(parent: THREE.Group, x: number, z: number, metalMat: THREE.Material) {
  // Sculptural ceramic planter
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.38, 16),
    makeMat("#e8e1d5", 0.6, 0.05)
  );
  pot.position.set(x, 0.19, z);
  pot.castShadow = true;
  parent.add(pot);

  // Brass ring trim
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.012, 8, 24), metalMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(x, 0.36, z);
  parent.add(ring);

  // Stem & foliage clusters
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.025, 0.68, 8),
    makeMat("#4f3e2d", 0.9)
  );
  stem.position.set(x, 0.68, z);
  parent.add(stem);

  const leafMat = makeMat("#4a5e44", 0.85, 0.0);
  [
    [0, 1.05, 0, 0.22],
    [0.14, 0.92, 0.1, 0.16],
    [-0.14, 0.96, -0.08, 0.17],
    [0.06, 0.88, -0.14, 0.15],
  ].forEach(([ox, oy, oz, r]) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), leafMat);
    leaf.position.set(x + ox, oy, z + oz);
    leaf.scale.y = 0.72;
    leaf.castShadow = true;
    parent.add(leaf);
  });
}

function addFramedArt(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  metalMat: THREE.Material
) {
  addBox(parent, w + 0.08, h + 0.08, 0.03, x, y, z, metalMat, false);
  addBox(parent, w, h, 0.035, x, y, z + 0.01, makeMat("#dcd2c2", 0.9), false);
  addBox(parent, w * 0.6, h * 0.52, 0.04, x, y, z + 0.015, makeMat("#a68c65", 0.85), false);
}

function populateRoomFurniture(
  group: THREE.Group,
  room: FloorplanRoom,
  theme: (typeof CONCEPT_3D_THEMES)[ConceptId],
  mood: SceneMood,
  marbleTex: THREE.CanvasTexture
) {
  const cx = room.x;
  const cz = room.z;
  const lampIntensity = mood === "evening" ? 2.6 : mood === "golden" ? 1.4 : 0.6;

  const woodMat = makeMat(theme.wood, 0.48, 0.08);
  const beddingMat = makeMat(theme.bedding, 0.88, 0.0);
  const headboardMat = makeMat(theme.headboard, 0.85, 0.02);
  const sofaMat = makeMat(theme.sofa, 0.9, 0.0);
  const metalMat = makeMat(theme.accentMetal, 0.25, 0.88);
  const rugMat = makeMat(theme.rug, 0.96, 0.0);
  const marbleMat = new THREE.MeshStandardMaterial({
    map: marbleTex,
    roughness: 0.22,
    metalness: 0.08,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: "#fff5dc",
    emissive: "#ffc970",
    emissiveIntensity: mood === "evening" ? 2.8 : mood === "golden" ? 1.6 : 0.9,
    roughness: 0.25,
  });

  // Skip indoor framed art for exterior zones
  const isOutdoor =
    room.type === "pool" || room.type === "garden" || room.type === "balcony";
  if (!isOutdoor) {
    addFramedArt(
      group,
      cx,
      1.55,
      cz - room.depth / 2 + 0.1,
      Math.min(1.6, room.width * 0.36),
      0.72,
      metalMat
    );
  }

  if (room.type === "pool") {
    // Pool water basin with glowing turquoise water
    const waterMat = new THREE.MeshStandardMaterial({
      color: "#2b9eb3",
      emissive: mood === "evening" ? "#1d7a8c" : "#0e4f5c",
      emissiveIntensity: mood === "evening" ? 0.95 : 0.25,
      roughness: 0.1,
      metalness: 0.25,
      transparent: true,
      opacity: 0.88,
    });
    const pw = room.width * 0.62;
    const pd = room.depth * 0.62;
    addBox(group, pw, 0.08, pd, cx - 0.5, 0.05, cz, waterMat, false);
    // Raised stone coping rim
    addBox(group, pw + 0.28, 0.07, 0.14, cx - 0.5, 0.06, cz - pd / 2 - 0.07, marbleMat);
    addBox(group, pw + 0.28, 0.07, 0.14, cx - 0.5, 0.06, cz + pd / 2 + 0.07, marbleMat);
    // Sun loungers on deck
    const lx = cx + room.width * 0.32;
    [-0.75, 0.75].forEach((lz) => {
      addBox(group, 1.55, 0.22, 0.68, lx, 0.14, cz + lz, woodMat);
      addBox(group, 1.48, 0.08, 0.62, lx, 0.29, cz + lz, makeMat("#faf6ef", 0.9));
    });
    // Underwater warm glow light
    const pLight = new THREE.PointLight("#5fd3e6", mood === "evening" ? 2.2 : 0.7, 7);
    pLight.position.set(cx - 0.5, 0.7, cz);
    group.add(pLight);
    return;
  }

  if (room.type === "garden") {
    // Stepping stones path
    for (let i = -2; i <= 2; i++) {
      addBox(group, 0.8, 0.05, 0.55, cx, 0.04, cz + i * 1.15, marbleMat, false);
    }
    // Sculptural trees & greenery
    const spots = [
      [cx - room.width * 0.28, cz - room.depth * 0.34],
      [cx + room.width * 0.28, cz - room.depth * 0.26],
      [cx - room.width * 0.26, cz + room.depth * 0.28],
      [cx + room.width * 0.28, cz + room.depth * 0.34],
    ];
    spots.forEach(([tx, tz]) => addPlant(group, tx, tz, metalMat));
    // Bollard garden lights
    const bLight = new THREE.PointLight("#ffd699", mood === "evening" ? 2.0 : 0.5, 8);
    bLight.position.set(cx, 1.1, cz);
    group.add(bLight);
    return;
  }

  if (room.type === "balcony") {
    // Pergola shade structure (wooden columns + slatted roof for architectural shadows!)
    const colOffsets = [
      [-room.width / 2 + 0.25, -room.depth / 2 + 0.25],
      [room.width / 2 - 0.25, -room.depth / 2 + 0.25],
      [-room.width / 2 + 0.25, room.depth / 2 - 0.25],
      [room.width / 2 - 0.25, room.depth / 2 - 0.25],
    ];
    colOffsets.forEach(([ox, oz]) => {
      addBox(group, 0.16, 2.55, 0.16, cx + ox, 1.28, cz + oz, woodMat);
    });
    // Slatted shade beams overhead
    const slats = 7;
    for (let i = 0; i < slats; i++) {
      const sz = cz - room.depth / 2 + 0.35 + (i * (room.depth - 0.7)) / (slats - 1);
      addBox(group, room.width - 0.2, 0.1, 0.16, cx, 2.56, sz, woodMat);
    }
    // Outdoor lounge sofa & table under the shade
    addBox(group, 2.4, 0.36, 0.85, cx, 0.18, cz - 0.45, sofaMat);
    addBox(group, 1.2, 0.3, 0.65, cx, 0.15, cz + 0.65, marbleMat);
    addPlant(group, cx - room.width / 2 + 0.65, cz + room.depth / 2 - 0.65, metalMat);
    return;
  }

  if (room.type === "kids") {
    // Playful soft pastel rug
    addBox(group, Math.min(2.8, room.width * 0.66), 0.03, Math.min(2.4, room.depth * 0.6), cx, 0.025, cz, makeMat("#e8d9d0", 0.96), false);
    // Cozy child bed with soft rounded headboard
    addBox(group, 1.35, 0.24, 1.95, cx - 0.65, 0.12, cz - 0.25, woodMat);
    addBox(group, 1.28, 0.22, 1.88, cx - 0.65, 0.34, cz - 0.25, makeMat("#f8f3ee", 0.9));
    addBox(group, 1.45, 0.95, 0.14, cx - 0.65, 0.5, cz - 1.22, makeMat("#d8c2b4", 0.85));
    // Kids study desk & storage cube
    addBox(group, 1.0, 0.58, 0.52, cx + 0.9, 0.29, cz - 0.6, woodMat);
    addBox(group, 0.72, 0.7, 0.4, cx + 0.9, 0.35, cz + 0.7, makeMat("#e9e2d8", 0.8));
    addPlant(group, cx + room.width / 2 - 0.55, cz + room.depth / 2 - 0.55, metalMat);
    const kLight = new THREE.PointLight("#ffe5be", lampIntensity, 6.5);
    kLight.position.set(cx, 2.0, cz);
    group.add(kLight);
    return;
  }

  if (room.type === "corridor" || room.type === "hall") {
    // Long luxury runner carpet
    addBox(group, room.width * 0.78, 0.025, room.depth * 0.55, cx, 0.025, cz, rugMat, false);
    // Sculptural console table
    addBox(group, Math.min(1.6, room.width * 0.38), 0.78, 0.4, cx, 0.39, cz - room.depth / 2 + 0.36, marbleMat);
    addBox(group, 0.22, 0.36, 0.22, cx, 0.96, cz - room.depth / 2 + 0.36, metalMat);
    const hLight = new THREE.PointLight("#ffd699", lampIntensity * 0.85, 8);
    hLight.position.set(cx, 2.1, cz);
    group.add(hLight);
    return;
  }

  if (room.type === "bedroom") {
    const bw = Math.min(2.15, room.width * 0.46);
    const bd = Math.min(2.25, room.depth * 0.48);
    // Layered plush rug
    addBox(group, bw + 1.4, 0.03, bd + 1.0, cx, 0.025, cz, rugMat, false);
    // Platform bed & plush mattress
    addBox(group, bw + 0.1, 0.24, bd + 0.1, cx, 0.12, cz - 0.15, woodMat);
    addBox(group, bw - 0.04, 0.28, bd - 0.04, cx, 0.38, cz - 0.15, beddingMat);
    // Accent cashmere bed runner
    addBox(group, bw, 0.04, 0.56, cx, 0.53, cz + bd * 0.22, headboardMat, false);
    // Tall upholstered headboard with brass framing
    addBox(group, bw + 0.5, 1.45, 0.15, cx, 0.72, cz - bd / 2 - 0.15, headboardMat);
    addBox(group, bw + 0.54, 0.04, 0.17, cx, 1.45, cz - bd / 2 - 0.15, metalMat);
    // Pillows
    addBox(group, bw * 0.38, 0.15, 0.4, cx - bw * 0.22, 0.6, cz - bd * 0.3, makeMat("#ffffff", 0.94));
    addBox(group, bw * 0.38, 0.15, 0.4, cx + bw * 0.22, 0.6, cz - bd * 0.3, makeMat("#ffffff", 0.94));
    addBox(group, bw * 0.26, 0.12, 0.28, cx, 0.62, cz - bd * 0.16, metalMat);
    // Bench at foot of bed
    addBox(group, bw * 0.72, 0.4, 0.44, cx, 0.2, cz + bd / 2 + 0.22, headboardMat);
    // Nightstands + glowing bedside lamps
    const nsOffset = bw / 2 + 0.5;
    if (room.width > bw + 1.2) {
      [-nsOffset, nsOffset].forEach((ox) => {
        addBox(group, 0.52, 0.48, 0.46, cx + ox, 0.24, cz - bd / 2 + 0.12, marbleMat);
        addBox(group, 0.08, 0.34, 0.08, cx + ox, 0.65, cz - bd / 2 + 0.12, metalMat);
        const shade = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.16, 0.22, 16),
          glowMat
        );
        shade.position.set(cx + ox, 0.88, cz - bd / 2 + 0.12);
        group.add(shade);
      });
    }
    // Corner botanical plant
    addPlant(group, cx - room.width / 2 + 0.55, cz + room.depth / 2 - 0.6, metalMat);
    // Warm overhead chandelier ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 10, 32), metalMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cx, 2.08, cz);
    group.add(ring);

    const light = new THREE.PointLight("#ffd699", lampIntensity, 7.5);
    light.position.set(cx, 2.0, cz);
    group.add(light);
    return;
  }

  if (room.type === "living") {
    const rw = Math.min(3.5, room.width * 0.7);
    const rd = Math.min(2.7, room.depth * 0.58);
    addBox(group, rw, 0.03, rd, cx, 0.025, cz, rugMat, false);
    // Luxury L-shaped sofa
    addBox(group, Math.min(2.7, rw * 0.82), 0.42, 0.94, cx, 0.21, cz - 0.62, sofaMat);
    addBox(group, Math.min(2.7, rw * 0.82), 0.52, 0.22, cx, 0.62, cz - 1.0, sofaMat);
    addBox(group, 0.92, 0.42, 1.1, cx - Math.min(2.7, rw * 0.82) / 2 + 0.46, 0.21, cz + 0.3, sofaMat);
    // Accent cushions
    addBox(group, 0.4, 0.36, 0.16, cx - 0.8, 0.56, cz - 0.82, metalMat);
    addBox(group, 0.4, 0.36, 0.16, cx + 0.8, 0.56, cz - 0.82, headboardMat);
    // Marble coffee table with brass base
    addBox(group, 1.38, 0.07, 0.76, cx + 0.2, 0.34, cz + 0.45, marbleMat);
    addBox(group, 1.12, 0.28, 0.54, cx + 0.2, 0.14, cz + 0.45, metalMat);
    // TV Wall Panel
    addBox(group, Math.min(2.3, rw * 0.7), 0.46, 0.44, cx, 0.23, cz + rd / 2 - 0.24, woodMat);
    addBox(group, 1.55, 0.86, 0.05, cx, 1.24, cz + rd / 2 - 0.1, makeMat("#111111", 0.12, 0.5));
    // Floor lamp & sculptural plant
    addBox(group, 0.05, 1.62, 0.05, cx + rw / 2 - 0.32, 0.81, cz - 0.8, metalMat);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.22, 0.3, 18),
      glowMat
    );
    shade.position.set(cx + rw / 2 - 0.32, 1.68, cz - 0.8);
    group.add(shade);
    addPlant(group, cx - room.width / 2 + 0.55, cz - room.depth / 2 + 0.55, metalMat);

    const light = new THREE.PointLight("#ffe0ad", lampIntensity * 1.1, 8.5);
    light.position.set(cx, 2.2, cz);
    group.add(light);
    return;
  }

  if (room.type === "dining") {
    const tw = Math.min(2.5, room.width * 0.56);
    addBox(group, tw, 0.08, 1.14, cx, 0.76, cz, marbleMat);
    addBox(group, 0.18, 0.72, 0.7, cx - tw * 0.32, 0.36, cz, metalMat);
    addBox(group, 0.18, 0.72, 0.7, cx + tw * 0.32, 0.36, cz, metalMat);
    [-0.78, 0, 0.78].forEach((ox) => {
      if (Math.abs(ox) < tw * 0.44) {
        addBox(group, 0.46, 0.44, 0.46, cx + ox, 0.22, cz - 0.8, sofaMat);
        addBox(group, 0.46, 0.4, 0.08, cx + ox, 0.62, cz - 1.0, headboardMat);
        addBox(group, 0.46, 0.44, 0.46, cx + ox, 0.22, cz + 0.8, sofaMat);
        addBox(group, 0.46, 0.4, 0.08, cx + ox, 0.62, cz + 1.0, headboardMat);
      }
    });
    // Crystal-brass linear chandelier
    addBox(group, 1.35, 0.07, 0.18, cx, 2.04, cz, glowMat, false);
    addBox(group, 1.42, 0.03, 0.22, cx, 2.09, cz, metalMat, false);
    const light = new THREE.PointLight("#ffd699", lampIntensity * 1.25, 8);
    light.position.set(cx, 2.0, cz);
    group.add(light);
    return;
  }

  if (room.type === "bathroom") {
    addBox(group, Math.min(1.85, room.width * 0.56), 0.78, 0.56, cx, 0.39, cz - room.depth / 2 + 0.42, marbleMat);
    addBox(group, Math.min(1.55, room.width * 0.48), 0.92, 0.05, cx, 1.42, cz - room.depth / 2 + 0.12, glowMat, false);
    if (room.width >= 2.6 && room.depth >= 2.4) {
      addBox(group, 1.65, 0.58, 0.8, cx, 0.29, cz + 0.42, makeMat("#ffffff", 0.18, 0.06));
      addBox(group, 0.05, 0.78, 0.05, cx + 0.85, 0.39, cz + 0.42, metalMat);
    }
    const light = new THREE.PointLight("#fff2dd", lampIntensity * 0.9, 5.5);
    light.position.set(cx, 2.1, cz);
    group.add(light);
    return;
  }

  if (room.type === "kitchen") {
    addBox(group, Math.min(2.3, room.width * 0.68), 0.9, 0.88, cx, 0.45, cz, marbleMat);
    addBox(group, Math.min(2.3, room.width * 0.68), 0.9, 0.58, cx, 0.45, cz - room.depth / 2 + 0.42, woodMat);
    addBox(group, Math.min(2.3, room.width * 0.68), 0.05, 0.92, cx, 0.91, cz, metalMat, false);
    return;
  }

  if (room.type === "office") {
    addBox(group, Math.min(1.75, room.width * 0.64), 0.06, 0.78, cx, 0.74, cz, woodMat);
    addBox(group, 0.08, 0.72, 0.62, cx - 0.66, 0.36, cz, metalMat);
    addBox(group, 0.08, 0.72, 0.62, cx + 0.66, 0.36, cz, metalMat);
    addBox(group, 0.54, 0.44, 0.52, cx, 0.22, cz + 0.62, sofaMat);
    addBox(group, 0.18, 0.26, 0.18, cx + 0.54, 0.9, cz - 0.12, glowMat, false);
  }
}

export function House3DViewer({
  model,
  conceptId,
  cameraMode,
  mood,
  activeRoomId,
  autoTour = false,
}: House3DViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const zoomActionRef = useRef<{
    zoomIn: () => void;
    zoomOut: () => void;
    reset: () => void;
  } | null>(null);
  const [zoomPercent, setZoomPercent] = useState(100);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(
      mood === "evening" ? "#111114" : mood === "golden" ? "#ebdcc4" : "#e7e1d6"
    );
    scene.fog = new THREE.Fog(scene.background.getHex(), 20, 46);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = mood === "evening" ? 1.15 : 1.06;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.autoRotate = autoTour && cameraMode === "maquete";
    controls.autoRotateSpeed = 0.85;

    // Architectural three-point lighting
    const hemi = new THREE.HemisphereLight(
      mood === "evening" ? "#4e5672" : "#fffaf0",
      "#8b7d6b",
      mood === "evening" ? 0.5 : mood === "golden" ? 0.92 : 1.18
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(
      mood === "golden" ? "#ffc685" : mood === "evening" ? "#8fa4d8" : "#fffdf8",
      mood === "evening" ? 0.4 : 1.35
    );
    sun.position.set(12, 18, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.bias = -0.0004;
    scene.add(sun);

    const rim = new THREE.DirectionalLight("#c5a46d", mood === "evening" ? 0.45 : 0.25);
    rim.position.set(-10, 6, -12);
    scene.add(rim);

    // Ground platform
    const basePlate = new THREE.Mesh(
      new THREE.PlaneGeometry(54, 54),
      makeMat(mood === "evening" ? "#19191d" : "#dbd2c4", 0.94, 0)
    );
    basePlate.rotation.x = -Math.PI / 2;
    basePlate.position.y = -0.03;
    basePlate.receiveShadow = true;
    scene.add(basePlate);

    const theme = CONCEPT_3D_THEMES[conceptId];
    const woodTex = createWoodTexture(theme.floorPrimary);
    const marbleTex = createMarbleTexture(theme.floorBath);
    const wallMat = makeMat(theme.wallColor, 0.84, 0.02);
    const trimMat = makeMat(theme.wallTrim, 0.32, 0.65);
    const wallH = cameraMode === "walkthrough" ? 2.75 : 2.2;
    const wallT = 0.14;

    const houseGroup = new THREE.Group();
    scene.add(houseGroup);

    model.rooms.forEach((room) => {
      const isOutdoorRoom =
        room.type === "pool" || room.type === "garden" || room.type === "balcony";
      const floorMat =
        room.type === "garden"
          ? makeMat(mood === "evening" ? "#263624" : "#6c845b", 0.94, 0.0)
          : room.type === "pool" || room.type === "balcony"
            ? new THREE.MeshStandardMaterial({
                map: woodTex,
                roughness: 0.72,
                metalness: 0.02,
              })
            : room.type === "bathroom" || room.type === "kitchen"
              ? new THREE.MeshStandardMaterial({
                  map: marbleTex,
                  roughness: 0.24,
                  metalness: 0.08,
                })
              : new THREE.MeshStandardMaterial({
                  map: woodTex,
                  roughness: 0.56,
                  metalness: 0.05,
                });
      addBox(houseGroup, room.width, 0.06, room.depth, room.x, 0, room.z, floorMat, false);

      if (!isOutdoorRoom) {
        const hw = room.width / 2;
        const hd = room.depth / 2;
        // Back wall + brass crown trim + recessed baseboard
        addBox(houseGroup, room.width, wallH, wallT, room.x, wallH / 2, room.z - hd, wallMat);
        addBox(houseGroup, room.width + 0.02, 0.07, wallT + 0.03, room.x, wallH, room.z - hd, trimMat);
        addBox(houseGroup, room.width, 0.1, wallT + 0.02, room.x, 0.05, room.z - hd, trimMat, false);
        // Side walls
        addBox(houseGroup, wallT, wallH, room.depth, room.x - hw, wallH / 2, room.z, wallMat);
        addBox(houseGroup, wallT, wallH, room.depth, room.x + hw, wallH / 2, room.z, wallMat);
        // Front cutaway portals
        const frontSideW = Math.max(0.4, room.width * 0.22);
        addBox(
          houseGroup,
          frontSideW,
          wallH * 0.76,
          wallT,
          room.x - hw + frontSideW / 2,
          (wallH * 0.76) / 2,
          room.z + hd,
          wallMat
        );
        addBox(
          houseGroup,
          frontSideW,
          wallH * 0.76,
          wallT,
          room.x + hw - frontSideW / 2,
          (wallH * 0.76) / 2,
          room.z + hd,
          wallMat
        );
      }

      populateRoomFurniture(houseGroup, room, theme, mood, marbleTex);
    });

    // Camera target setup
    const activeRoom =
      model.rooms.find((r) => r.id === activeRoomId) ?? model.rooms[0];

    if (cameraMode === "top") {
      camera.position.set(0, 18.5, 0.01);
      controls.target.set(0, 0, 0);
      controls.maxPolarAngle = Math.PI / 6;
    } else if (cameraMode === "walkthrough" && activeRoom) {
      camera.position.set(activeRoom.x, 1.62, activeRoom.z + activeRoom.depth * 0.35);
      controls.target.set(activeRoom.x, 1.32, activeRoom.z - 0.9);
      controls.maxPolarAngle = Math.PI * 0.56;
      controls.minDistance = 0.35;
      controls.maxDistance = 8.5;
    } else {
      const distFactor = model.rooms.length > 7 ? 1.42 : 1.0;
      camera.position.set(11.5 * distFactor, 10.6 * distFactor, 13.0 * distFactor);
      controls.target.set(model.rooms.length > 7 ? 1.0 : 0, 0.5, model.rooms.length > 7 ? 1.0 : 0);
      controls.maxPolarAngle = Math.PI / 2 - 0.06;
      controls.minDistance = 4;
      controls.maxDistance = 42;
    }
    controls.update();

    const initialPos = camera.position.clone();
    const initialTarget = controls.target.clone();
    const baseDistance = Math.max(0.5, camera.position.distanceTo(controls.target));

    const updateZoomReadout = () => {
      const dist = Math.max(0.35, camera.position.distanceTo(controls.target));
      const pct = Math.round((baseDistance / dist) * 100);
      setZoomPercent(Math.max(30, Math.min(400, pct)));
    };

    const dollyBy = (factor: number) => {
      const offset = new THREE.Vector3().subVectors(camera.position, controls.target);
      const nextDist = Math.max(
        controls.minDistance,
        Math.min(controls.maxDistance, offset.length() * factor)
      );
      offset.setLength(nextDist);
      camera.position.copy(controls.target).add(offset);
      controls.update();
      updateZoomReadout();
    };

    zoomActionRef.current = {
      zoomIn: () => dollyBy(0.78),
      zoomOut: () => dollyBy(1.28),
      reset: () => {
        camera.position.copy(initialPos);
        controls.target.copy(initialTarget);
        controls.update();
        setZoomPercent(100);
      },
    };

    const onControlChange = () => updateZoomReadout();
    controls.addEventListener("change", onControlChange);
    setZoomPercent(100);

    // WASD / Arrow walkthrough movement
    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => keys.add(e.key.toLowerCase());
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (autoTour && cameraMode === "walkthrough") {
        // Gentle cinematic breathing sway inside the room
        controls.target.x = (activeRoom?.x ?? 0) + Math.sin(t * 0.35) * 1.4;
      }

      if (cameraMode === "walkthrough" && keys.size > 0) {
        const speed = 0.095;
        camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

        if (keys.has("w") || keys.has("arrowup")) {
          camera.position.addScaledVector(forward, speed);
          controls.target.addScaledVector(forward, speed);
        }
        if (keys.has("s") || keys.has("arrowdown")) {
          camera.position.addScaledVector(forward, -speed);
          controls.target.addScaledVector(forward, -speed);
        }
        if (keys.has("a") || keys.has("arrowleft")) {
          camera.position.addScaledVector(right, -speed);
          controls.target.addScaledVector(right, -speed);
        }
        if (keys.has("d") || keys.has("arrowright")) {
          camera.position.addScaledVector(right, speed);
          controls.target.addScaledVector(right, speed);
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      controls.removeEventListener("change", onControlChange);
      zoomActionRef.current = null;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      woodTex.dispose();
      marbleTex.dispose();
      controls.dispose();
      renderer.dispose();
    };
  }, [model, conceptId, cameraMode, mood, activeRoomId, autoTour]);

  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-sm border border-[#D8CBB8] bg-[#171717] shadow-inner">
      <div
        ref={mountRef}
        className="h-full w-full"
        aria-label="Visualizador 3D cinematográfico da planta decorada"
      />

      {/* Floating Zoom Controls HUD */}
      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1 rounded-sm border border-[#C5A46D]/45 bg-[#171717]/85 p-1 text-[#F6F3ED] shadow-lg backdrop-blur-sm">
        <button
          type="button"
          onClick={() => zoomActionRef.current?.zoomOut()}
          title="Afastar zoom"
          aria-label="Afastar zoom"
          className="rounded-sm p-2 transition-colors hover:bg-[#C5A46D]/20 hover:text-[#C5A46D] cursor-pointer"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <span className="min-w-[46px] text-center font-mono text-[11px] font-medium text-[#C5A46D]">
          {zoomPercent}%
        </span>
        <button
          type="button"
          onClick={() => zoomActionRef.current?.zoomIn()}
          title="Aproximar zoom"
          aria-label="Aproximar zoom"
          className="rounded-sm p-2 transition-colors hover:bg-[#C5A46D]/20 hover:text-[#C5A46D] cursor-pointer"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <div className="mx-0.5 h-5 w-px bg-white/15" aria-hidden="true" />
        <button
          type="button"
          onClick={() => zoomActionRef.current?.reset()}
          title="Repor zoom e câmara"
          aria-label="Repor zoom"
          className="rounded-sm p-2 transition-colors hover:bg-[#C5A46D]/20 hover:text-[#C5A46D] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
