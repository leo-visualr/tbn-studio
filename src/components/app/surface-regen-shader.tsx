"use client";

import { useEffect, useRef } from "react";

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// A grid of tiny dots that independently blink in and out, as if many small
// agents are working across the surface. Each cell gets a pseudo-random phase,
// speed and lifetime so the field never reads as a synced pulse, plus a soft
// diagonal "work wave" that sweeps activity across the frame over time.
const FRAGMENT_SHADER = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec3 u_color;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;

  // Keep dots round regardless of frame aspect ratio.
  float aspect = u_resolution.x / u_resolution.y;

  // Density scales with the longer edge so dots stay a consistent size.
  float cells = max(u_resolution.x, u_resolution.y) / 26.0;
  vec2 grid = vec2(cells * aspect, cells);

  vec2 cell = floor(uv * grid);
  vec2 f = fract(uv * grid);

  float rnd = hash(cell);
  float rnd2 = hash(cell + 17.0);

  // Per-cell blink: each dot has its own speed and phase offset.
  float speed = 0.8 + rnd * 1.7;
  float phase = rnd2 * 6.2831;
  float blink = sin(u_time * speed + phase) * 0.5 + 0.5;

  // Sharpen the blink so dots feel like they snap on, then fade.
  blink = pow(blink, 3.0);

  // Only roughly half the cells are ever "active" workers at all.
  float active = step(0.45, rnd);

  // A slow diagonal wave so clusters of activity travel across the frame.
  float wave = sin((uv.x + uv.y) * 6.0 - u_time * 0.7) * 0.5 + 0.5;
  wave = mix(0.35, 1.0, wave);

  // Distance to the centre of the cell -> round dot with soft edge.
  vec2 d = (f - 0.5);
  d.x *= aspect;
  float dist = length(d);
  float radius = 0.16 + rnd * 0.06;
  float dot = smoothstep(radius, radius - 0.06, dist);

  float intensity = dot * blink * active * wave;

  // Subtle full-frame tint so the area reads as "in progress".
  float tint = 0.04;

  float alpha = clamp(intensity + tint, 0.0, 0.85);
  gl_FragColor = vec4(u_color, alpha);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function parseColor(value: string): [number, number, number] {
  if (typeof document === "undefined") return [0.18, 0.45, 1];
  const probe = document.createElement("span");
  probe.style.color = value;
  probe.style.display = "none";
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  document.body.removeChild(probe);
  const match = resolved.match(/rgba?\(([^)]+)\)/);
  if (!match) return [0.18, 0.45, 1];
  const [r, g, b] = match[1].split(",").map((part) => parseFloat(part.trim()));
  return [r / 255, g / 255, b / 255];
}

/**
 * Full-bleed WebGL overlay that paints a field of tiny blinking dots, used to
 * signal that a surface frame is being (re)generated. Falls back silently to
 * nothing if WebGL is unavailable.
 */
export function SurfaceRegenShader({
  className = "",
  color = "var(--primary)",
}: {
  className?: string;
  color?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const gl = canvas.getContext("webgl", {
      premultipliedAlpha: false,
      antialias: true,
    });
    if (!gl) return;

    const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vertex || !fragment) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const positionLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const timeLocation = gl.getUniformLocation(program, "u_time");
    const colorLocation = gl.getUniformLocation(program, "u_color");

    const [r, g, b] = parseColor(color);
    gl.uniform3f(colorLocation, r, g, b);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const nextWidth = Math.max(1, Math.floor(width * dpr));
      const nextHeight = Math.max(1, Math.floor(height * dpr));
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    let raf = 0;
    const start = performance.now();

    const render = (now: number) => {
      const elapsed = (now - start) / 1000;
      gl.uniform1f(timeLocation, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = window.requestAnimationFrame(render);
    };

    if (reduceMotion) {
      // Draw a single static frame so the area still reads as active.
      gl.uniform1f(timeLocation, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    } else {
      raf = window.requestAnimationFrame(render);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      gl.deleteBuffer(buffer);
    };
  }, [color]);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
