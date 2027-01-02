import {expect} from "#framework/assertions"
import {actions, xy} from "#framework/interactive"
import {display} from "#framework/layouts"

import {BoxAnnotation, BoxSelectTool, ColumnDataSource, GlyphRenderer, Range1d, Scatter, Toolbar, XYPlot} from "@bokehjs/models"
import {Node} from "@bokehjs/models/coordinates/node"

describe("BoxSelectTool", () => {

  async function mkplot(tool: BoxSelectTool) {
    const source = ColumnDataSource.create({
      data: {x: [0.1, 0.3, 0.5, 0.7, 0.9], y: [0.1, 0.3, 0.5, 0.7, 0.9]},
    })
    const renderer = GlyphRenderer.create({
      data_source: source,
      glyph: Scatter.create({x: {field: "x"}, y: {field: "y"}, size: 10}),
    })
    const plot = XYPlot.create({
      width: 400,
      height: 400,
      min_border: 0,
      x_range: Range1d.create({start: 0, end: 1}),
      y_range: Range1d.create({start: 0, end: 1}),
      renderers: [renderer],
      toolbar: Toolbar.create({tools: [tool], active_drag: tool}),
    })
    const {view: plot_view} = await display(plot)
    return {plot_view, source}
  }

  it("should configure overlay borders from dimensions", () => {
    const both = BoxSelectTool.create({dimensions: "both"})
    expect(both.overlay.borders).to.be.equal("all")
    expect(both.overlay.resizable).to.be.equal("all")
    expect(both.overlay.movable).to.be.equal("both")

    const width = BoxSelectTool.create({dimensions: "width"})
    expect(width.overlay.borders).to.be.equal(["left", "right"])
    expect(width.overlay.resizable).to.be.equal("x")
    expect(width.overlay.movable).to.be.equal("x")

    const height = BoxSelectTool.create({dimensions: "height"})
    expect(height.overlay.borders).to.be.equal(["top", "bottom"])
    expect(height.overlay.resizable).to.be.equal("y")
    expect(height.overlay.movable).to.be.equal("y")
  })

  it("should update overlay borders when dimensions change dynamically", async () => {
    const tool = BoxSelectTool.create({dimensions: "both"})
    await mkplot(tool)

    tool.dimensions = "width"
    expect(tool.overlay.borders).to.be.equal(["left", "right"])
    expect(tool.overlay.resizable).to.be.equal("x")
    expect(tool.overlay.movable).to.be.equal("x")

    tool.dimensions = "height"
    expect(tool.overlay.borders).to.be.equal(["top", "bottom"])
    expect(tool.overlay.resizable).to.be.equal("y")
    expect(tool.overlay.movable).to.be.equal("y")
  })

  it("should pin full-span dimension to frame nodes in 1D mode and support persistent overlay drag", async () => {
    const tool = BoxSelectTool.create({dimensions: "width", persistent: true})
    const {plot_view, source} = await mkplot(tool)
    const ac = actions(plot_view, {units: "data"})

    await ac.pan(xy(0.2, 0.5), xy(0.6, 0.5))
    expect(tool.overlay.borders).to.be.equal(["left", "right"])
    expect(tool.overlay.top).to.be.structurally.equal(Node.frame.top)
    expect(tool.overlay.bottom).to.be.structurally.equal(Node.frame.bottom)
    expect(source.selected.indices).to.be.equal([1, 2])

    // Drag the persistent 1D overlay to the right and confirm selection updates.
    await ac.pan(xy(0.4, 0.5), xy(0.8, 0.5))
    expect(tool.overlay.top).to.be.structurally.equal(Node.frame.top)
    expect(tool.overlay.bottom).to.be.structurally.equal(Node.frame.bottom)
    expect(source.selected.indices).to.be.equal([3, 4])
  })

  it("should pin horizontal edges to frame nodes when dimensions is height", async () => {
    const tool = BoxSelectTool.create({dimensions: "height", persistent: true})
    const {plot_view, source} = await mkplot(tool)
    const ac = actions(plot_view, {units: "data"})

    await ac.pan(xy(0.5, 0.2), xy(0.5, 0.6))
    expect(tool.overlay.borders).to.be.equal(["top", "bottom"])
    expect(tool.overlay.left).to.be.structurally.equal(Node.frame.left)
    expect(tool.overlay.right).to.be.structurally.equal(Node.frame.right)
    expect(source.selected.indices).to.be.equal([1, 2])
  })

  it("should update selection when dragging a pre-populated 1D overlay with default frame nodes", async () => {
    const overlay = BoxAnnotation.create({
      left: 0.2,
      right: 0.6,
      visible: true,
      editable: true,
    })
    const tool = BoxSelectTool.create({dimensions: "width", persistent: true, overlay})
    const {plot_view, source} = await mkplot(tool)
    const ac = actions(plot_view, {units: "data"})

    await ac.pan(xy(0.4, 0.5), xy(0.8, 0.5))
    expect(source.selected.indices).to.be.equal([3, 4])
  })
})
