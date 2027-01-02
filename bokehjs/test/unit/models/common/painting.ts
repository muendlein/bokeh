import {expect} from "#framework/assertions"

import {effective_border_radius, round_rect_borders} from "@bokehjs/models/common/painting"
import type {Context2d} from "@bokehjs/core/util/canvas"
import {BBox} from "@bokehjs/core/util/bbox"

type PathOp =
  | ["moveTo", number, number]
  | ["lineTo", number, number]
  | ["arcTo", number, number, number, number, number]
  | ["rect", number, number, number, number]
  | ["closePath"]

function make_spy_ctx(): {ctx: Context2d, ops: PathOp[]} {
  const ops: PathOp[] = []
  const spy = {
    moveTo(x: number, y: number) { ops.push(["moveTo", x, y]) },
    lineTo(x: number, y: number) { ops.push(["lineTo", x, y]) },
    arcTo(x1: number, y1: number, x2: number, y2: number, r: number) { ops.push(["arcTo", x1, y1, x2, y2, r]) },
    rect(x: number, y: number, w: number, h: number) { ops.push(["rect", x, y, w, h]) },
    closePath() { ops.push(["closePath"]) },
  }
  // Minimal spy implementing only the path-building methods used by round_rect and round_rect_borders.
  return {ctx: spy as unknown as Context2d, ops}
}

describe("models/common/painting module", () => {
  const radius = {top_left: 10, top_right: 10, bottom_right: 10, bottom_left: 10}
  const zero_radius = {top_left: 0, top_right: 0, bottom_right: 0, bottom_left: 0}
  const bbox = BBox.from_lrtb({left: 10, right: 110, top: 20, bottom: 80})

  describe("effective_border_radius()", () => {
    it("should keep all corners for all or none borders", () => {
      expect(effective_border_radius(radius, {left: true, right: true, top: true, bottom: true})).to.be.equal(radius)
      expect(effective_border_radius(radius, {left: false, right: false, top: false, bottom: false})).to.be.equal(radius)
    })

    it("should zero corners adjacent to omitted borders", () => {
      expect(effective_border_radius(radius, {left: true, right: true, top: false, bottom: false})).to.be.equal(zero_radius)
      expect(effective_border_radius(radius, {left: false, right: false, top: true, bottom: true})).to.be.equal(zero_radius)
      expect(effective_border_radius(radius, {left: true, right: false, top: true, bottom: false})).to.be.equal({
        top_left: 10, top_right: 0, bottom_right: 0, bottom_left: 0,
      })
      expect(effective_border_radius(radius, {left: true, right: true, top: true, bottom: false})).to.be.equal({
        top_left: 10, top_right: 10, bottom_right: 0, bottom_left: 0,
      })
    })
  })

  describe("round_rect_borders()", () => {
    it("should return false and emit no ops when all borders are disabled", () => {
      const {ctx, ops} = make_spy_ctx()
      const drew = round_rect_borders(ctx, bbox, radius, {left: false, right: false, top: false, bottom: false})
      expect(drew).to.be.false
      expect(ops).to.be.equal([])
    })

    it("should delegate to a closed rect when all borders are enabled", () => {
      const {ctx, ops} = make_spy_ctx()
      const drew = round_rect_borders(ctx, bbox, zero_radius, {left: true, right: true, top: true, bottom: true})
      expect(drew).to.be.true
      expect(ops).to.be.equal([["rect", 10, 20, 100, 60]])
    })

    it("should draw two vertical segments for x borders", () => {
      const {ctx, ops} = make_spy_ctx()
      const drew = round_rect_borders(ctx, bbox, radius, {left: true, right: true, top: false, bottom: false})
      expect(drew).to.be.true
      expect(ops).to.be.equal([
        ["moveTo", 110, 20],
        ["lineTo", 110, 80],
        ["moveTo", 10, 80],
        ["lineTo", 10, 20],
      ])
    })

    it("should draw two horizontal segments for y borders", () => {
      const {ctx, ops} = make_spy_ctx()
      const drew = round_rect_borders(ctx, bbox, radius, {left: false, right: false, top: true, bottom: true})
      expect(drew).to.be.true
      expect(ops).to.be.equal([
        ["moveTo", 110, 80],
        ["lineTo", 10, 80],
        ["moveTo", 10, 20],
        ["lineTo", 110, 20],
      ])
    })

    it("should join adjacent borders with a single continuous subpath and shared corner arc", () => {
      const {ctx, ops} = make_spy_ctx()
      const drew = round_rect_borders(ctx, bbox, radius, {left: true, right: false, top: true, bottom: false})
      expect(drew).to.be.true
      expect(ops).to.be.equal([
        ["moveTo", 10, 80],
        ["lineTo", 10, 30],
        ["arcTo", 10, 20, 20, 20, 10],
        ["lineTo", 110, 20],
      ])
    })

    it("should join three borders into a continuous U-shaped subpath", () => {
      const {ctx, ops} = make_spy_ctx()
      const drew = round_rect_borders(ctx, bbox, radius, {left: true, right: true, top: true, bottom: false})
      expect(drew).to.be.true
      expect(ops).to.be.equal([
        ["moveTo", 10, 80],
        ["lineTo", 10, 30],
        ["arcTo", 10, 20, 20, 20, 10],
        ["lineTo", 100, 20],
        ["arcTo", 110, 20, 110, 30, 10],
        ["lineTo", 110, 80],
      ])
    })

    it("should scale radii cleanly to zero when width or height is zero", () => {
      const {ctx, ops} = make_spy_ctx()
      const zero_width = BBox.from_lrtb({left: 10, right: 10, top: 20, bottom: 80})
      const drew = round_rect_borders(ctx, zero_width, radius, {left: true, right: true, top: true, bottom: false})
      expect(drew).to.be.true
      expect(ops).to.be.equal([
        ["moveTo", 10, 80],
        ["lineTo", 10, 20],
        ["lineTo", 10, 20],
        ["lineTo", 10, 80],
      ])
    })
  })
})
