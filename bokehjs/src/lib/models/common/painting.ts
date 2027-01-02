import type {Context2d} from "core/util/canvas"
import type {BBox, Corners, LRTB} from "core/util/bbox"

const {min} = Math

function scale_radii(bbox: BBox, border_radius: Corners<number>): Corners<number> {
  let {top_left, top_right, bottom_right, bottom_left} = border_radius
  if (top_left != 0 || top_right != 0 || bottom_right != 0 || bottom_left != 0) {
    const {width, height} = bbox
    const ratio = (span: number, r: number) => r > 0 ? span / r : Infinity
    const scale = min(
      ratio(width, top_left + top_right),
      ratio(height, top_right + bottom_right),
      ratio(width, bottom_right + bottom_left),
      ratio(height, top_left + bottom_left),
    )

    if (scale < 1.0) {
      top_left *= scale
      top_right *= scale
      bottom_right *= scale
      bottom_left *= scale
    }
  }
  return {top_left, top_right, bottom_right, bottom_left}
}

export function effective_border_radius(border_radius: Corners<number>, borders: LRTB<boolean>): Corners<number> {
  if (!borders.left && !borders.right && !borders.top && !borders.bottom) {
    return border_radius
  }
  return {
    top_left:     borders.top    && borders.left  ? border_radius.top_left     : 0,
    top_right:    borders.top    && borders.right ? border_radius.top_right    : 0,
    bottom_right: borders.bottom && borders.right ? border_radius.bottom_right : 0,
    bottom_left:  borders.bottom && borders.left  ? border_radius.bottom_left  : 0,
  }
}

export function round_rect(ctx: Context2d, bbox: BBox, border_radius: Corners<number>): void {
  /**
   * Create a path for a rect with rounded corners.
   *
   * From https://html.spec.whatwg.org/multipage/canvas.html#dom-context-2d-roundrect.
   */
  const {top_left, top_right, bottom_right, bottom_left} = scale_radii(bbox, border_radius)

  if (top_left != 0 || top_right != 0 || bottom_right != 0 || bottom_left != 0) {
    const {left, right, top, bottom} = bbox

    ctx.moveTo(left + top_left, top)
    ctx.lineTo(right - top_right, top)
    if (top_right != 0) {
      ctx.arcTo(right, top, right, top + top_right, top_right)
    }
    ctx.lineTo(right, bottom - bottom_right)
    if (bottom_right != 0) {
      ctx.arcTo(right, bottom, right - bottom_right, bottom, bottom_right)
    }
    ctx.lineTo(left + bottom_left, bottom)
    if (bottom_left != 0) {
      ctx.arcTo(left, bottom, left, bottom - bottom_left, bottom_left)
    }
    ctx.lineTo(left, top + top_left)
    if (top_left != 0) {
      ctx.arcTo(left, top, left + top_left, top, top_left)
    }
    ctx.closePath()
  } else {
    const {left, top, width, height} = bbox
    ctx.rect(left, top, width, height)
  }
}

export function round_rect_borders(ctx: Context2d, bbox: BBox, border_radius: Corners<number>, borders: LRTB<boolean>): boolean {
  const enabled = [borders.top, borders.right, borders.bottom, borders.left]
  const start = enabled.indexOf(false)
  if (start == -1) {
    round_rect(ctx, bbox, border_radius)
    return true
  }
  if (!borders.top && !borders.right && !borders.bottom && !borders.left) {
    return false
  }

  const {top_left, top_right, bottom_right, bottom_left} = scale_radii(bbox, effective_border_radius(border_radius, borders))
  const {left, right, top, bottom} = bbox

  const edges = [
    {x0: left + top_left, y0: top, x1: right - top_right, y1: top, cx: right, cy: top, nx: right, ny: top + top_right, r: top_right},
    {x0: right, y0: top + top_right, x1: right, y1: bottom - bottom_right, cx: right, cy: bottom, nx: right - bottom_right, ny: bottom, r: bottom_right},
    {x0: right - bottom_right, y0: bottom, x1: left + bottom_left, y1: bottom, cx: left, cy: bottom, nx: left, ny: bottom - bottom_left, r: bottom_left},
    {x0: left, y0: bottom - bottom_left, x1: left, y1: top + top_left, cx: left, cy: top, nx: left + top_left, ny: top, r: top_left},
  ]

  for (let k = 1; k < 4; k++) {
    const i = (start + k) % 4
    if (!enabled[i]) {
      continue
    }
    const edge = edges[i]
    if (!enabled[(i + 3) % 4]) {
      ctx.moveTo(edge.x0, edge.y0)
    }
    ctx.lineTo(edge.x1, edge.y1)
    if (enabled[(i + 1) % 4] && edge.r != 0) {
      ctx.arcTo(edge.cx, edge.cy, edge.nx, edge.ny, edge.r)
    }
  }
  return true
}
