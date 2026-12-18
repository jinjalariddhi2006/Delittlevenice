import { useEffect, useRef, useState, useCallback } from "react";
import { Renderer, Camera, Transform, Geometry, Program, Mesh, Texture } from "ogl";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const GRID_COLS = 120;
const GRID_ROWS = 74;
const PARTICLE_COUNT = GRID_COLS * GRID_ROWS;
const HOLD_DURATION_MS = 2400;
const MORPH_DURATION_MS = 2300;
const FOV_DEG = 38;
const CAMERA_Z = 4.4;

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 position;
  attribute vec3 aSpherePos;
  attribute vec2 uv;
  attribute vec3 aRandom;

  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform vec2 uPlaneSize;
  uniform float uSphereMix;
  uniform float uTime;
  uniform float uRotY;
  uniform float uRotX;
  uniform float uPointSize;
  uniform float uOpacity;

  varying vec2 vUv;
  varying float vDepth;
  varying float vAlpha;

  mat3 rotateY(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
  }

  mat3 rotateX(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
  }

  void main() {
    vUv = uv;

    // Staggered per-particle morph so dots peel organically into the 3D sphere
    float delay = aRandom.x * 0.22;
    float localMix = clamp((uSphereMix * 1.22) - delay, 0.0, 1.0);
    localMix = localMix * localMix * (3.0 - 2.0 * localMix);

    vec3 flatPos = vec3(position.x * uPlaneSize.x, position.y * uPlaneSize.y, 0.0);
    vec3 sphereRotated = rotateX(uRotX) * rotateY(uRotY) * aSpherePos;

    // Gentle outward curl turbulence mid-flight
    float midFlight = sin(localMix * 3.14159265);
    vec3 swirl = vec3(
      sin(uTime * 1.7 + aRandom.y * 6.2831) * 0.20,
      cos(uTime * 1.5 + aRandom.z * 6.2831) * 0.20,
      sin(uTime * 1.9 + aRandom.x * 6.2831) * 0.26
    ) * midFlight;

    vec3 morphed = mix(flatPos, sphereRotated, localMix) + swirl;

    vec4 mvPosition = modelViewMatrix * vec4(morphed, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(0.5, -mvPosition.z);
    float sizeJitter = 0.86 + aRandom.z * 0.32;
    float stateScale = mix(1.0, 1.26 * sizeJitter, localMix);
    gl_PointSize = uPointSize * stateScale * (CAMERA_Z / dist);

    vDepth = clamp((sphereRotated.z + 1.35) / 2.7, 0.25, 1.0);
    vAlpha = uOpacity;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexFrom;
  uniform sampler2D uTexTo;
  uniform float uAspectFrom;
  uniform float uAspectTo;
  uniform float uContainerAspect;
  uniform float uColorMix;
  uniform float uSphereMix;

  varying vec2 vUv;
  varying float vDepth;
  varying float vAlpha;

  vec2 coverUv(vec2 uv, float imgAspect, float boxAspect) {
    vec2 res = uv;
    if (imgAspect > boxAspect) {
      float scale = boxAspect / imgAspect;
      res.x = (uv.x - 0.5) * scale + 0.5;
    } else {
      float scale = imgAspect / boxAspect;
      res.y = (uv.y - 0.5) * scale + 0.5;
    }
    return clamp(res, 0.0, 1.0);
  }

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float r = length(centered);
    if (r > 0.5) discard;

    float edge = smoothstep(0.5, 0.32, r);

    vec3 colA = texture2D(uTexFrom, coverUv(vUv, uAspectFrom, uContainerAspect)).rgb;
    vec3 colB = texture2D(uTexTo, coverUv(vUv, uAspectTo, uContainerAspect)).rgb;
    vec3 color = mix(colA, colB, uColorMix);

    float depthShade = mix(1.0, mix(0.68, 1.08, vDepth), uSphereMix);
    color *= depthShade;

    gl_FragColor = vec4(color, edge * vAlpha);
  }
`;

function seededHash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function buildParticleGeometry(gl) {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const spherePositions = new Float32Array(PARTICLE_COUNT * 3);
  const uvs = new Float32Array(PARTICLE_COUNT * 2);
  const randoms = new Float32Array(PARTICLE_COUNT * 3);

  const shuffled = new Uint32Array(PARTICLE_COUNT);
  for (let i = 0; i < PARTICLE_COUNT; i++) shuffled[i] = i;
  for (let i = PARTICLE_COUNT - 1; i > 0; i--) {
    const j = Math.floor(seededHash(i + 1) * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  const sphereRadius = 1.24;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const idx = row * GRID_COLS + col;
      const u = (col + 0.5) / GRID_COLS;
      const v = (row + 0.5) / GRID_ROWS;

      // Normalized [-0.5, 0.5] plane coordinates scaled by uPlaneSize in shader
      positions[idx * 3] = u - 0.5;
      positions[idx * 3 + 1] = v - 0.5;
      positions[idx * 3 + 2] = 0;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;

      const sIdx = shuffled[idx];
      const y = 1 - (sIdx / (PARTICLE_COUNT - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * sIdx;
      const rJitter = sphereRadius * (0.93 + seededHash(idx * 3 + 7) * 0.12);

      spherePositions[idx * 3] = Math.cos(theta) * radiusAtY * rJitter;
      spherePositions[idx * 3 + 1] = y * rJitter;
      spherePositions[idx * 3 + 2] = Math.sin(theta) * radiusAtY * rJitter;

      randoms[idx * 3] = seededHash(idx * 5 + 1);
      randoms[idx * 3 + 1] = seededHash(idx * 7 + 2);
      randoms[idx * 3 + 2] = seededHash(idx * 11 + 3);
    }
  }

  return new Geometry(gl, {
    position: { size: 3, data: positions },
    aSpherePos: { size: 3, data: spherePositions },
    uv: { size: 2, data: uvs },
    aRandom: { size: 3, data: randoms },
  });
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function ParticleMorphShowcase({ spaces }) {
  const canvasHostRef = useRef(null);
  const crispImgRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMorphing, setIsMorphing] = useState(false);
  const [webglReady, setWebglReady] = useState(() => {
    if (typeof window === "undefined") return true;
    return !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  });

  const stateRef = useRef({
    fromIndex: 0,
    toIndex: 0,
    morphing: false,
    morphStart: 0,
    holdStart: 0,
    isPlaying: true,
    rotY: 0,
    rotX: 0.14,
    velY: 0,
    velX: 0,
    dragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    dragDistance: 0,
    textures: [],
    program: null,
  });

  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
  }, [isPlaying]);

  const applyTexturePair = useCallback((program, textures, fromIdx, toIdx) => {
    const entryFrom = textures[fromIdx] || textures.find(Boolean);
    const entryTo = textures[toIdx] || entryFrom;
    if (entryFrom) {
      program.uniforms.uTexFrom.value = entryFrom.texture;
      program.uniforms.uAspectFrom.value = entryFrom.aspect;
    }
    if (entryTo) {
      program.uniforms.uTexTo.value = entryTo.texture;
      program.uniforms.uAspectTo.value = entryTo.aspect;
    }
  }, []);

  const triggerMorphTo = useCallback(
    (nextIdx) => {
      if (!spaces.length) return;
      const normalized = ((nextIdx % spaces.length) + spaces.length) % spaces.length;
      const s = stateRef.current;

      if (!webglReady || !s.program || !s.textures.some(Boolean)) {
        setActiveIndex(normalized);
        setDisplayIndex(normalized);
        return;
      }

      if (s.morphing) {
        s.toIndex = normalized;
        const entryTo = s.textures[normalized] || s.textures.find(Boolean);
        if (entryTo) {
          s.program.uniforms.uTexTo.value = entryTo.texture;
          s.program.uniforms.uAspectTo.value = entryTo.aspect;
        }
        setActiveIndex(normalized);
        return;
      }

      if (normalized === s.fromIndex) return;

      s.toIndex = normalized;
      s.morphing = true;
      s.morphStart = performance.now();
      applyTexturePair(s.program, s.textures, s.fromIndex, normalized);

      setActiveIndex(normalized);
      setIsMorphing(true);
    },
    [spaces.length, webglReady, applyTexturePair]
  );

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host || !spaces.length || !webglReady) return;

    let renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
    } catch {
      queueMicrotask(() => setWebglReady(false));
      return;
    }

    const gl = renderer.gl;
    if (!gl) {
      queueMicrotask(() => setWebglReady(false));
      return;
    }

    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.canvas.style.width = "100%";
    gl.canvas.style.height = "100%";
    gl.canvas.style.display = "block";
    host.appendChild(gl.canvas);

    const camera = new Camera(gl, { fov: FOV_DEG, near: 0.1, far: 100 });
    camera.position.set(0, 0, CAMERA_Z);

    const scene = new Transform();
    const geometry = buildParticleGeometry(gl);

    const placeholder = new Texture(gl, {
      image: new Uint8Array([23, 17, 14, 255]),
      width: 1,
      height: 1,
    });

    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms: {
        uTexFrom: { value: placeholder },
        uTexTo: { value: placeholder },
        uAspectFrom: { value: 1.6 },
        uAspectTo: { value: 1.6 },
        uContainerAspect: { value: 1.6 },
        uPlaneSize: { value: [4.85, 3.03] },
        uSphereMix: { value: 0 },
        uColorMix: { value: 0 },
        uTime: { value: 0 },
        uRotY: { value: 0 },
        uRotX: { value: 0.14 },
        uPointSize: { value: 9 },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthTest: true,
      depthWrite: true,
    });

    const points = new Mesh(gl, { mode: gl.POINTS, geometry, program });
    points.setParent(scene);

    const s = stateRef.current;
    s.program = program;
    s.textures = new Array(spaces.length).fill(null);
    s.holdStart = performance.now();

    let disposed = false;

    spaces.forEach((space, index) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (disposed) return;
        const tex = new Texture(gl, {
          image: img,
          generateMipmaps: false,
          minFilter: gl.LINEAR,
          magFilter: gl.LINEAR,
          wrapS: gl.CLAMP_TO_EDGE,
          wrapT: gl.CLAMP_TO_EDGE,
          flipY: true,
        });
        const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        s.textures[index] = { texture: tex, aspect };
        if (index === s.fromIndex) {
          program.uniforms.uTexFrom.value = tex;
          program.uniforms.uAspectFrom.value = aspect;
          if (!s.morphing) {
            program.uniforms.uTexTo.value = tex;
            program.uniforms.uAspectTo.value = aspect;
          }
        }
      };
      img.src = space.src;
    });

    const handleResize = () => {
      if (!host || disposed) return;
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const aspect = w / h;

      renderer.setSize(w, h);
      camera.perspective({ aspect });

      const visibleHeight = 2 * CAMERA_Z * Math.tan((FOV_DEG * Math.PI) / 180 / 2);
      const visibleWidth = visibleHeight * aspect;
      program.uniforms.uPlaneSize.value = [visibleWidth, visibleHeight];
      program.uniforms.uContainerAspect.value = aspect;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      program.uniforms.uPointSize.value = Math.max(4.5, (w / GRID_COLS) * 0.92 * dpr);
    };

    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(host);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      program.uniforms.uTime.value = now * 0.001;

      if (!s.dragging) {
        s.rotY += (0.58 + s.velY) * dt;
        s.rotX += s.velX * dt;
        s.velY *= 0.92;
        s.velX *= 0.92;
      }

      if (s.morphing) {
        const t = Math.min(1, (now - s.morphStart) / MORPH_DURATION_MS);

        let sphereMix = 0;
        if (t < 0.44) {
          sphereMix = easeInOutCubic(t / 0.44);
        } else if (t <= 0.56) {
          sphereMix = 1;
        } else {
          sphereMix = 1 - easeInOutCubic((t - 0.56) / 0.44);
        }

        const colorMix = easeInOutCubic(Math.min(1, Math.max(0, (t - 0.28) / 0.44)));

        let imgOpacity = 0;
        if (t < 0.14) {
          imgOpacity = 1 - t / 0.14;
        } else if (t > 0.86) {
          imgOpacity = (t - 0.86) / 0.14;
        }

        if (t >= 0.5) {
          setDisplayIndex((prev) => (prev !== s.toIndex ? s.toIndex : prev));
        }

        const particleOpacity = t < 0.12 ? t / 0.12 : t > 0.88 ? (1 - t) / 0.12 : 1;

        program.uniforms.uSphereMix.value = sphereMix;
        program.uniforms.uColorMix.value = colorMix;
        program.uniforms.uOpacity.value = particleOpacity;
        program.uniforms.uRotY.value = s.rotY;
        program.uniforms.uRotX.value = s.rotX;

        if (crispImgRef.current) {
          crispImgRef.current.style.opacity = String(imgOpacity);
        }

        if (t >= 1) {
          s.morphing = false;
          s.fromIndex = s.toIndex;
          s.holdStart = now;
          applyTexturePair(program, s.textures, s.fromIndex, s.fromIndex);
          program.uniforms.uSphereMix.value = 0;
          program.uniforms.uColorMix.value = 0;
          program.uniforms.uOpacity.value = 0;
          if (crispImgRef.current) {
            crispImgRef.current.style.opacity = "1";
          }
          setDisplayIndex(s.fromIndex);
          setIsMorphing(false);
        }
      } else {
        if (crispImgRef.current) {
          crispImgRef.current.style.opacity = "1";
        }
        program.uniforms.uOpacity.value = 0;

        if (
          s.isPlaying &&
          spaces.length > 1 &&
          s.textures.some(Boolean) &&
          now - s.holdStart >= HOLD_DURATION_MS
        ) {
          const next = (s.fromIndex + 1) % spaces.length;
          s.toIndex = next;
          s.morphing = true;
          s.morphStart = now;
          applyTexturePair(program, s.textures, s.fromIndex, next);
          setActiveIndex(next);
          setIsMorphing(true);
        }
      }

      renderer.render({ scene, camera });
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      s.program = null;
      if (gl.canvas.parentNode === host) {
        host.removeChild(gl.canvas);
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [spaces, webglReady, applyTexturePair]);

  useEffect(() => {
    if (webglReady || !isPlaying || spaces.length <= 1) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % spaces.length;
        setDisplayIndex(next);
        return next;
      });
    }, 3500);
    return () => clearInterval(id);
  }, [webglReady, isPlaying, spaces.length]);

  const handlePointerDown = (e) => {
    const s = stateRef.current;
    s.dragging = true;
    s.lastPointerX = e.clientX;
    s.lastPointerY = e.clientY;
    s.dragDistance = 0;
  };

  const handlePointerMove = (e) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastPointerX;
    const dy = e.clientY - s.lastPointerY;
    s.lastPointerX = e.clientX;
    s.lastPointerY = e.clientY;
    s.dragDistance += Math.abs(dx) + Math.abs(dy);
    s.rotY += dx * 0.012;
    s.rotX = Math.max(-0.85, Math.min(0.85, s.rotX + dy * 0.01));
    s.velY = dx * 0.12;
    s.velX = dy * 0.08;
  };

  const handlePointerUp = () => {
    const s = stateRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    if (s.dragDistance < 8 && !s.morphing) {
      triggerMorphTo(s.fromIndex + 1);
    }
  };

  const currentSpace = spaces[displayIndex] || spaces[0];

  return (
    <div className="space-y-5">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          stateRef.current.dragging = false;
        }}
        className="relative w-full h-[320px] sm:h-[440px] lg:h-[520px] rounded-2xl overflow-hidden border border-[#C5A477]/25 bg-[#0D0B09] shadow-2xl select-none cursor-grab active:cursor-grabbing group"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, rgba(197,164,119,0.14) 0%, rgba(23,17,14,0.65) 48%, #090807 100%)",
          }}
        />

        <img
          ref={crispImgRef}
          src={currentSpace?.src}
          alt={currentSpace?.alt}
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {webglReady && (
          <div
            ref={canvasHostRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />
        )}

        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{
            opacity: isMorphing ? 0.42 : 1,
            background:
              "linear-gradient(180deg, rgba(9,8,7,0.12) 0%, rgba(9,8,7,0.02) 45%, rgba(9,8,7,0.92) 100%)",
          }}
        />

        <div
          className="absolute top-4 right-4 z-10 flex items-center gap-2"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-[#090807]/75 backdrop-blur-md border border-[#C5A477]/30 text-[10px] uppercase tracking-[0.2em] text-[#D8C5A8]">
            {String(activeIndex + 1).padStart(2, "0")} / {String(spaces.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => triggerMorphTo(activeIndex - 1)}
            aria-label="Previous space"
            className="w-9 h-9 rounded-full bg-[#090807]/75 backdrop-blur-md border border-[#C5A477]/35 text-[#F4EBDD] hover:border-[#C5A477] hover:text-[#C5A477] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => triggerMorphTo(activeIndex + 1)}
            aria-label="Next space"
            className="w-9 h-9 rounded-full bg-[#090807]/75 backdrop-blur-md border border-[#C5A477]/35 text-[#F4EBDD] hover:border-[#C5A477] hover:text-[#C5A477] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              stateRef.current.holdStart = performance.now();
              setIsPlaying((p) => !p);
            }}
            aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
            className="w-9 h-9 rounded-full bg-[#090807]/75 backdrop-blur-md border border-[#C5A477]/35 text-[#F4EBDD] hover:border-[#C5A477] hover:text-[#C5A477] flex items-center justify-center transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-8 sm:right-8 z-10 flex items-end justify-between gap-4 pointer-events-none">
          <div className="transition-all duration-500">
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#C5A477]">
              {currentSpace?.eyebrow}
            </p>
            <h3 className="font-serif-display text-2xl sm:text-4xl text-[#F4EBDD] mt-1 leading-tight">
              {currentSpace?.title}
            </h3>
          </div>
          {currentSpace?.badge && (
            <span className="hidden sm:inline-block px-3.5 py-1.5 rounded-full bg-[#090807]/70 border border-[#C5A477]/35 text-[11px] uppercase tracking-[0.2em] text-[#C5A477] shrink-0">
              {currentSpace.badge}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
        {spaces.map((space, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={space.src}
              type="button"
              onClick={() => triggerMorphTo(idx)}
              className={`group relative rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                isActive
                  ? "border-[#C5A477] ring-1 ring-[#C5A477]/60 scale-[1.02]"
                  : "border-[#C5A477]/20 opacity-65 hover:opacity-100 hover:border-[#C5A477]/55"
              }`}
            >
              <div className="aspect-[16/10] bg-[#17110E] overflow-hidden">
                <img
                  src={space.src}
                  alt={space.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div
                className="absolute inset-0 flex items-end p-2"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(9,8,7,0.05) 35%, rgba(9,8,7,0.92) 100%)",
                }}
              >
                <p className="text-[10px] leading-tight text-[#F4EBDD] font-medium line-clamp-1">
                  {space.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
