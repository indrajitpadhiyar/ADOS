import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aReveal;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vDepth;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha * aReveal;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = -mvPosition.z;
    vDepth = clamp((dist - 2.2) / 2.6, 0.0, 1.0);

    float sizeScale = 0.3 + 0.7 * aReveal;
    gl_PointSize = aSize * sizeScale * (320.0 / max(dist, 0.5));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vDepth;

  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 center = gl_PointCoord - vec2(0.5);
    float d = length(center);
    if (d > 0.5) discard;

    float edge = smoothstep(0.5, 0.3, d);
    float depthFade = mix(1.0, 0.45, vDepth);
    gl_FragColor = vec4(vColor, edge * vAlpha * depthFade);
  }
`;

function createFallbackSphereBuffers(count) {
  const basePositions = new Float32Array(count * 3);
  const startPositions = new Float32Array(count * 3);
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const revealDelays = new Float32Array(count);
  const reveals = new Float32Array(count);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  const palette = [
    new THREE.Color("#0b0c0f"),
    new THREE.Color("#1f2229"),
    new THREE.Color("#454b57"),
    new THREE.Color("#7b8290"),
  ];

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const baseRadius = 1.5;

  for (let i = 0; i < count; i++) {
    const yNorm = 1 - (i / Math.max(1, count - 1)) * 2;
    const rSlice = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;

    const x = Math.cos(theta) * rSlice * baseRadius;
    const y = yNorm * baseRadius;
    const z = Math.sin(theta) * rSlice * baseRadius;

    const i3 = i * 3;
    basePositions[i3] = x;
    basePositions[i3 + 1] = y;
    basePositions[i3 + 2] = z;

    startPositions[i3] = x * 1.25;
    startPositions[i3 + 1] = y * 1.25;
    startPositions[i3 + 2] = z + 0.5;

    positions[i3] = startPositions[i3];
    positions[i3 + 1] = startPositions[i3 + 1];
    positions[i3 + 2] = startPositions[i3 + 2];

    phases[i] = (i * 0.6180339887) % (Math.PI * 2);
    speeds[i] = 0.55 + ((i % 13) / 13) * 0.65;
    revealDelays[i] = (i / Math.max(1, count - 1)) * 1.8;
    reveals[i] = 0;
    sizes[i] = 0.055;
    alphas[i] = 0.78;

    const color = palette[i % palette.length];
    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;
  }

  return {
    count,
    basePositions,
    startPositions,
    positions,
    velocities,
    phases,
    speeds,
    revealDelays,
    reveals,
    sizes,
    alphas,
    colors,
  };
}

function sampleImageToParticles(img, targetCount) {
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const gridH = Math.round(Math.sqrt(targetCount / Math.max(0.4, aspect)) * 1.38);
  const gridW = Math.max(36, Math.round(gridH * aspect));

  const canvas = document.createElement("canvas");
  canvas.width = gridW;
  canvas.height = gridH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.clearRect(0, 0, gridW, gridH);
  ctx.drawImage(img, 0, 0, gridW, gridH);

  const data = ctx.getImageData(0, 0, gridW, gridH).data;
  const rawPoints = [];

  for (let y = 0; y < gridH; y++) {
    for (let x = 0; x < gridW; x++) {
      const idx = (y * gridW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a > 40) {
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const nx = (x / (gridW - 1) - 0.5) * 2 * aspect;
        const ny = -(y / (gridH - 1) - 0.5) * 2;
        rawPoints.push({ nx, ny, lum, a: a / 255 });
      }
    }
  }

  if (rawPoints.length === 0) {
    return createFallbackSphereBuffers(targetCount);
  }

  const maxPoints = Math.round(targetCount * 1.25);
  let selected = rawPoints;
  if (rawPoints.length > maxPoints) {
    const step = rawPoints.length / maxPoints;
    selected = [];
    for (let i = 0; i < maxPoints; i++) {
      selected.push(rawPoints[Math.floor(i * step)]);
    }
  }

  const count = selected.length;
  const basePositions = new Float32Array(count * 3);
  const startPositions = new Float32Array(count * 3);
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const revealDelays = new Float32Array(count);
  const reveals = new Float32Array(count);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  const scale = 1.66;
  const cDark = new THREE.Color("#0b0c0f");
  const cMid = new THREE.Color("#262a33");
  const cLight = new THREE.Color("#6b7280");
  const tempColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const p = selected[i];
    const hash1 = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const hash2 = ((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1;
    const hash3 = ((Math.sin(i * 45.164) * 19283.4712) % 1 + 1) % 1;

    const jitterX = (hash1 - 0.5) * 0.01;
    const jitterY = (hash2 - 0.5) * 0.01;

    const x = p.nx * scale + jitterX;
    const y = p.ny * scale + jitterY;
    const radial = Math.min(1, Math.sqrt(p.nx * p.nx + p.ny * p.ny));
    const z = (1 - radial * 0.75) * 0.28 + (p.lum - 0.5) * 0.22;

    const i3 = i * 3;
    basePositions[i3] = x;
    basePositions[i3 + 1] = y;
    basePositions[i3 + 2] = z;

    // Start slightly dispersed so each dot glides in one by one to form the agent image
    startPositions[i3] = x + (hash1 - 0.5) * 0.65;
    startPositions[i3 + 1] = y + (hash2 - 0.5) * 0.65 - 0.15;
    startPositions[i3 + 2] = z + 0.45 + hash3 * 0.55;

    positions[i3] = startPositions[i3];
    positions[i3 + 1] = startPositions[i3 + 1];
    positions[i3 + 2] = startPositions[i3 + 2];

    phases[i] = (i * 0.6180339887) % (Math.PI * 2);
    speeds[i] = 0.65 + ((i % 11) / 11) * 0.55;

    // Staggered one-by-one reveal sweeping from top to bottom with organic variation
    const topToBottom = (1 - (p.ny + 1) * 0.5);
    revealDelays[i] = Math.max(0, Math.min(2.1, topToBottom * 1.65 + hash3 * 0.45));
    reveals[i] = 0;

    const darkness = 1 - p.lum;
    sizes[i] = 0.036 + darkness * 0.046;
    alphas[i] = (0.55 + darkness * 0.43) * p.a;

    if (darkness > 0.55) {
      tempColor.lerpColors(cMid, cDark, (darkness - 0.55) / 0.45);
    } else {
      tempColor.lerpColors(cLight, cMid, darkness / 0.55);
    }
    colors[i3] = tempColor.r;
    colors[i3 + 1] = tempColor.g;
    colors[i3 + 2] = tempColor.b;
  }

  return {
    count,
    basePositions,
    startPositions,
    positions,
    velocities,
    phases,
    speeds,
    revealDelays,
    reveals,
    sizes,
    alphas,
    colors,
  };
}

function ParticleCloud({ buffers, isImageMode, pointerRef, reducedMotion }) {
  const pointsRef = useRef(null);
  const velocitiesRef = useRef(buffers.velocities);
  const revealsRef = useRef(buffers.reveals);
  const animClockRef = useRef({ startedAt: null });
  const { camera } = useThree();

  useEffect(() => {
    velocitiesRef.current = buffers.velocities;
    revealsRef.current = buffers.reveals;
    animClockRef.current.startedAt = null;
  }, [buffers]);

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  const scratchRef = useRef(null);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;

    if (!scratchRef.current) {
      scratchRef.current = {
        raycaster: new THREE.Raycaster(),
        ndc: new THREE.Vector2(),
        invMatrix: new THREE.Matrix4(),
        localRayOrigin: new THREE.Vector3(),
        localRayDir: new THREE.Vector3(),
      };
    }
    const scratch = scratchRef.current;

    const dt = Math.min(delta, 0.045);
    const elapsed = state.clock.elapsedTime;
    if (animClockRef.current.startedAt === null) {
      animClockRef.current.startedAt = elapsed;
    }
    const introElapsed = elapsed - animClockRef.current.startedAt;

    if (!reducedMotion) {
      if (isImageMode) {
        pts.rotation.y = Math.sin(elapsed * 0.55) * 0.13;
        pts.rotation.x = Math.cos(elapsed * 0.4) * 0.04;
        pts.position.y = Math.sin(elapsed * 1.05) * 0.035;
      } else {
        pts.rotation.y += dt * 0.11;
        pts.rotation.x = Math.sin(elapsed * 0.25) * 0.08;
      }
    }

    const posAttr = pts.geometry.attributes.position;
    const revealAttr = pts.geometry.attributes.aReveal;
    const posArr = posAttr.array;
    const revealArr = revealAttr.array;
    const { count, basePositions, startPositions, phases, speeds, revealDelays } = buffers;
    const velocities = velocitiesRef.current;

    const pointerActive = pointerRef.current.active;
    if (pointerActive) {
      scratch.ndc.set(pointerRef.current.x, pointerRef.current.y);
      scratch.raycaster.setFromCamera(scratch.ndc, camera);
      pts.updateMatrixWorld();
      scratch.invMatrix.copy(pts.matrixWorld).invert();

      scratch.localRayOrigin
        .copy(scratch.raycaster.ray.origin)
        .applyMatrix4(scratch.invMatrix);
      scratch.localRayDir
        .copy(scratch.raycaster.ray.direction)
        .transformDirection(scratch.invMatrix)
        .normalize();
    }

    const repulsionRadius = 0.68;
    const repulsionRadiusSq = repulsionRadius * repulsionRadius;
    const repulsionStrength = 4.8;
    const springStiffness = 20.0;
    const damping = 7.6;
    const maxDisplacement = 0.42;
    const maxDisplacementSq = maxDisplacement * maxDisplacement;
    const revealDuration = 0.55;

    let revealUpdated = false;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const bx = basePositions[i3];
      const by = basePositions[i3 + 1];
      const bz = basePositions[i3 + 2];

      // One-by-one progressive assembly on page load
      let reveal = 1;
      if (!reducedMotion) {
        const delay = revealDelays[i];
        if (introElapsed <= delay) {
          reveal = 0;
        } else if (introElapsed < delay + revealDuration) {
          const t = (introElapsed - delay) / revealDuration;
          reveal = 1 - Math.pow(1 - t, 3);
        }
      }

      if (revealArr[i] !== reveal) {
        revealArr[i] = reveal;
        revealUpdated = true;
      }

      if (reveal === 0) {
        posArr[i3] = startPositions[i3];
        posArr[i3 + 1] = startPositions[i3 + 1];
        posArr[i3 + 2] = startPositions[i3 + 2];
        continue;
      }

      let targetX = bx;
      let targetY = by;
      let targetZ = bz;

      if (reveal < 1) {
        const inv = 1 - reveal;
        targetX = bx + (startPositions[i3] - bx) * inv;
        targetY = by + (startPositions[i3 + 1] - by) * inv;
        targetZ = bz + (startPositions[i3 + 2] - bz) * inv;
      } else if (!reducedMotion) {
        const phase = phases[i];
        const speed = speeds[i];
        targetX = bx + Math.sin(elapsed * speed + phase) * 0.01;
        targetY = by + Math.cos(elapsed * (speed * 0.9) + phase) * 0.01;
        targetZ = bz + Math.sin(elapsed * (speed * 0.75) + phase * 1.3) * 0.012;
      }

      let px = posArr[i3];
      let py = posArr[i3 + 1];
      let pz = posArr[i3 + 2];

      let vx = velocities[i3];
      let vy = velocities[i3 + 1];
      let vz = velocities[i3 + 2];

      let ax = (targetX - px) * springStiffness - vx * damping;
      let ay = (targetY - py) * springStiffness - vy * damping;
      let az = (targetZ - pz) * springStiffness - vz * damping;

      if (pointerActive && reveal > 0.4) {
        const ox = px - scratch.localRayOrigin.x;
        const oy = py - scratch.localRayOrigin.y;
        const oz = pz - scratch.localRayOrigin.z;

        const proj =
          ox * scratch.localRayDir.x +
          oy * scratch.localRayDir.y +
          oz * scratch.localRayDir.z;

        const cx = scratch.localRayOrigin.x + scratch.localRayDir.x * proj;
        const cy = scratch.localRayOrigin.y + scratch.localRayDir.y * proj;
        const cz = scratch.localRayOrigin.z + scratch.localRayDir.z * proj;

        const dx = px - cx;
        const dy = py - cy;
        const dz = pz - cz;
        const distSq = dx * dx + dy * dy + dz * dz;

        if (distSq < repulsionRadiusSq && distSq > 0.00001) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / repulsionRadius;
          const force = falloff * falloff * repulsionStrength;
          const invDist = 1 / dist;

          ax += dx * invDist * force;
          ay += dy * invDist * force;
          az += dz * invDist * force;
        }
      }

      vx += ax * dt;
      vy += ay * dt;
      vz += az * dt;

      px += vx * dt;
      py += vy * dt;
      pz += vz * dt;

      const dispX = px - targetX;
      const dispY = py - targetY;
      const dispZ = pz - targetZ;
      const dispSq = dispX * dispX + dispY * dispY + dispZ * dispZ;

      if (dispSq > maxDisplacementSq) {
        const scale = maxDisplacement / Math.sqrt(dispSq);
        px = targetX + dispX * scale;
        py = targetY + dispY * scale;
        pz = targetZ + dispZ * scale;
        vx *= 0.65;
        vy *= 0.65;
        vz *= 0.65;
      }

      posArr[i3] = px;
      posArr[i3 + 1] = py;
      posArr[i3 + 2] = pz;

      velocities[i3] = vx;
      velocities[i3 + 1] = vy;
      velocities[i3 + 2] = vz;
    }

    posAttr.needsUpdate = true;
    if (revealUpdated) {
      revealAttr.needsUpdate = true;
    }
  });

  return (
    <points key={buffers.count} ref={pointsRef} material={shaderMaterial}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={buffers.count}
          array={buffers.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aColor"
          count={buffers.count}
          array={buffers.colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={buffers.count}
          array={buffers.sizes}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aAlpha"
          count={buffers.count}
          array={buffers.alphas}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aReveal"
          count={buffers.count}
          array={buffers.reveals}
          itemSize={1}
        />
      </bufferGeometry>
    </points>
  );
}

function StaticParticleFallback() {
  const dots = useMemo(() => {
    const pts = [];
    const total = 140;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      if (z >= -0.35) {
        pts.push({
          cx: 150 + x * 105,
          cy: 150 + y * 105,
          r: 1.3 + (z + 0.35) * 1.4,
          opacity: 0.25 + ((z + 0.35) / 1.35) * 0.65,
        });
      }
    }
    return pts;
  }, []);

  return (
    <svg
      viewBox="0 0 300 300"
      className="w-full h-full select-none pointer-events-none"
      aria-label="ADOS AI Agent Dotted Formation"
    >
      {dots.map((d, idx) => (
        <circle
          key={idx}
          cx={d.cx}
          cy={d.cy}
          r={d.r}
          fill="#111113"
          fillOpacity={d.opacity}
        />
      ))}
    </svg>
  );
}

export default function InteractiveParticleSphere({ imageSrc = null, className = "" }) {
  const containerRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  const [webglAvailable, setWebglAvailable] = useState(() => {
    if (typeof document === "undefined") return true;
    try {
      const canvas = document.createElement("canvas");
      return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    } catch {
      return false;
    }
  });
  const [particleCount, setParticleCount] = useState(4600);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === "undefined") return false;
    return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  });
  const [loadedImage, setLoadedImage] = useState(null);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    const updateCount = () => {
      const w = window.innerWidth;
      const cores = navigator.hardwareConcurrency || 4;
      const lowPower = cores <= 2;

      if (w < 640) {
        setParticleCount(lowPower ? 1700 : 2400);
      } else if (w < 1024) {
        setParticleCount(lowPower ? 2600 : 3500);
      } else {
        setParticleCount(lowPower ? 3200 : 4800);
      }
    };

    updateCount();
    window.addEventListener("resize", updateCount);
    return () => window.removeEventListener("resize", updateCount);
  }, []);

  useEffect(() => {
    if (!imageSrc) return;
    let active = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (active) setLoadedImage(img);
    };
    img.src = imageSrc;
    return () => {
      active = false;
    };
  }, [imageSrc]);

  const buffers = useMemo(() => {
    if (imageSrc && loadedImage) {
      return sampleImageToParticles(loadedImage, particleCount);
    }
    return createFallbackSphereBuffers(particleCount);
  }, [imageSrc, loadedImage, particleCount]);

  const updatePointerFromEvent = (clientX, clientY) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = ((clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((clientY - rect.top) / rect.height) * 2 - 1);

    pointerRef.current.x = x;
    pointerRef.current.y = y;
    pointerRef.current.active = true;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => updatePointerFromEvent(e.clientX, e.clientY)}
      onPointerEnter={(e) => updatePointerFromEvent(e.clientX, e.clientY)}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      onTouchStart={(e) => {
        if (e.touches?.[0]) {
          updatePointerFromEvent(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchMove={(e) => {
        if (e.touches?.[0]) {
          updatePointerFromEvent(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchEnd={() => {
        pointerRef.current.active = false;
      }}
      style={{ touchAction: "pan-y" }}
      className={`relative w-full h-full ${className}`}
    >
      {webglAvailable ? (
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 3.65], fov: 45, near: 0.1, far: 20 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              "webglcontextlost",
              (event) => {
                event.preventDefault();
                setWebglAvailable(false);
              },
              false
            );
          }}
        >
          <ambientLight intensity={0.8} />
          <ParticleCloud
            buffers={buffers}
            isImageMode={Boolean(imageSrc && loadedImage)}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      ) : (
        <StaticParticleFallback />
      )}
    </div>
  );
}
