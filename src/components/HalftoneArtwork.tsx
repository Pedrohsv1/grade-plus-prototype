import { useEffect, useRef } from "react"

export type HalftoneVariant = "campus" | "heart" | "crowd"

interface HalftoneArtworkProps {
  variant: HalftoneVariant
  className?: string
  ariaLabel?: string
}

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)

  const a = hash2d(ix, iy)
  const b = hash2d(ix + 1, iy)
  const c = hash2d(ix, iy + 1)
  const d = hash2d(ix + 1, iy + 1)

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

function fbm(x: number, y: number): number {
  return (
    smoothNoise(x, y) * 0.55 +
    smoothNoise(x * 2.1, y * 2.1) * 0.3 +
    smoothNoise(x * 4.3, y * 4.3) * 0.15
  )
}

function distToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax
  const dy = by - ay
  const lenSq = dx * dx + dy * dy
  const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq))
  const cx = ax + t * dx
  const cy = ay + t * dy
  return Math.hypot(px - cx, py - cy)
}

function drawCampus(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = "#040504"
  ctx.fillRect(0, 0, width, height)

  const step = Math.max(3, Math.round(Math.min(width, height) / 105))
  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ]

  for (let py = 0; py < height; py += step) {
    for (let px = 0; px < width; px += step) {
      const u = px / width
      const v = py / height

      const gx = Math.floor(px / step)
      const gy = Math.floor(py / step)
      const threshold = (bayer[gy & 3][gx & 3] + 0.5) / 16

      // Main white isometric campus building near top-center-left
      const inMainBldg =
        u > 0.24 &&
        u < 0.62 &&
        v > 0.12 &&
        v < 0.35 &&
        Math.abs((u - 0.43) * 0.8 + (v - 0.23) * 1.1) < 0.2

      // Secondary warm stone wing on upper right
      const inEastWing = u > 0.55 && u < 0.96 && v > 0.04 && v < 0.26

      // Curved campus road on right + diagonal walkways
      const curveX = 0.86 - Math.sin(v * Math.PI * 1.15) * 0.14
      const onCurveRoad = Math.abs(u - curveX) < 0.045
      const onPath1 = distToSegment(u, v, 0.04, 0.62, 0.68, 0.48) < 0.017
      const onPath2 = distToSegment(u, v, 0.18, 0.84, 0.68, 0.48) < 0.014
      const onPath3 = distToSegment(u, v, 0.5, 0.34, 0.77, 0.63) < 0.014
      const onBottomRoad = distToSegment(u, v, 0.0, 0.92, 1.0, 0.74) < 0.032

      const canopy = fbm(u * 9.5 + 1.2, v * 9.5 + 2.4)
      const micro = fbm(u * 26, v * 26)

      // Dark tree shadow clusters
      const shadowCluster =
        Math.hypot(u - 0.15, v - 0.45) < 0.13 ||
        Math.hypot(u - 0.2, v - 0.82) < 0.14 ||
        Math.hypot(u - 0.72, v - 0.76) < 0.13 ||
        Math.hypot(u - 0.42, v - 0.74) < 0.09

      let lum = canopy * 0.52 + micro * 0.2
      let color = "#8ca95c"

      if (inMainBldg) {
        const roofDetail = ((gx + gy) % 3 === 0 ? 0.12 : 0) + micro * 0.25
        lum = 0.76 + roofDetail * 0.2
        color = micro > 0.45 ? "#f4f5f0" : "#c7cbb8"
      } else if (inEastWing) {
        lum = 0.58 + micro * 0.24
        color = "#b8ae8e"
      } else if (onCurveRoad || onBottomRoad) {
        lum = 0.62 + micro * 0.16
        color = "#d4d5ce"
      } else if (onPath1 || onPath2 || onPath3) {
        lum = 0.72 + micro * 0.12
        color = "#e5e6de"
      } else if (shadowCluster && canopy < 0.62) {
        lum = 0.08
      } else {
        color = canopy > 0.54 ? "#a9c76b" : "#6c8c42"
      }

      if (lum > threshold) {
        const radius = step * (0.28 + Math.min(0.45, lum * 0.42))
        ctx.fillStyle = color
        ctx.fillRect(px, py, Math.max(1.5, radius * 1.45), Math.max(1.5, radius * 1.45))
      }
    }
  }
}

function drawHeart(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = "#110d0f"
  ctx.fillRect(0, 0, width, height)

  const step = Math.max(3, Math.round(Math.min(width, height) / 42))

  for (let py = 0; py < height; py += step) {
    for (let px = 0; px < width; px += step) {
      // Normalized heart coordinates centered slightly right/down like Figma card
      const nx = ((px / width) - 0.48) * 2.55
      const ny = -((py / height) - 0.58) * 2.35
      const eq = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny
      const inside = eq < 0.08

      if (inside) {
        const shade =
          0.55 +
          0.35 * Math.cos(nx * 1.4 - 0.5) * Math.cos(ny * 1.2 + 0.4) +
          (smoothNoise(px * 0.08, py * 0.08) - 0.5) * 0.25
        const highlight = Math.hypot(nx + 0.42, ny - 0.32) < 0.52
        const lum = Math.max(0.15, Math.min(1, shade + (highlight ? 0.26 : 0)))

        const size = Math.max(1.3, step * (0.24 + lum * 0.42))
        ctx.fillStyle = highlight
          ? "#e38b96"
          : lum > 0.62
            ? "#b94a58"
            : "#6d2732"
        ctx.fillRect(px, py, size, size)
      } else {
        const halo = Math.exp(-Math.max(0, eq) * 2.4)
        if (halo > 0.25 && hash2d(px, py) < halo * 0.55) {
          ctx.fillStyle = "#3a1b20"
          ctx.fillRect(px, py, 1.4, 1.4)
        }
      }
    }
  }
}

function drawCrowd(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = "#0b0b08"
  ctx.fillRect(0, 0, width, height)

  const step = Math.max(3, Math.round(Math.min(width, height) / 42))

  for (let py = 0; py < height; py += step) {
    for (let px = 0; px < width; px += step) {
      const u = px / width
      const v = py / height

      // Stylized busy auditorium / competitive queue rows with warm olive-yellow lighting
      const wave =
        Math.sin(u * 26 + v * 4) * 0.14 +
        Math.sin(u * 13 - v * 9) * 0.16 +
        fbm(u * 11, v * 8) * 0.62

      // Silhouetted people heads/shoulders band in lower half
      const silhouetteLine = 0.58 + Math.sin(u * 28) * 0.06 + Math.cos(u * 11) * 0.05
      const inSilhouette = v > silhouetteLine && fbm(u * 18, v * 14) < 0.58

      const lum = inSilhouette ? 0.12 + wave * 0.25 : 0.35 + (1 - v) * 0.42 + wave * 0.35
      if (lum > 0.32 && hash2d(px * 0.7, py * 0.7) < lum) {
        const size = Math.max(1.3, step * Math.min(0.68, lum * 0.62))
        ctx.fillStyle =
          lum > 0.82 ? "#d7c967" : lum > 0.58 ? "#9e9348" : "#56532c"
        ctx.fillRect(px, py, size, size)
      }
    }
  }
}

export function HalftoneArtwork({ variant, className, ariaLabel }: HalftoneArtworkProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const render = () => {
      const rect = canvas.getBoundingClientRect()
      const width = Math.max(160, Math.round(rect.width))
      const height = Math.max(100, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = width * dpr
      canvas.height = height * dpr

      const ctx = canvas.getContext("2d")
      if (!ctx) return
      ctx.scale(dpr, dpr)

      if (variant === "campus") {
        drawCampus(ctx, width, height)
      } else if (variant === "heart") {
        drawHeart(ctx, width, height)
      } else {
        drawCrowd(ctx, width, height)
      }
    }

    render()
    const observer = new ResizeObserver(render)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [variant])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    />
  )
}
