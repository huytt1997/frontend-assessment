import { fireEvent, render, screen } from '@testing-library/react'
import { useRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useSpinGestures } from './useSpinGestures'
import { ZOOM_IDENTITY, type ZoomState } from './zoomPan'

// Test-only harness: holds index and zoom as SpinViewer does, and prints them as readouts.
function GestureHarness({
  initialZoom = ZOOM_IDENTITY,
}: {
  initialZoom?: ZoomState
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(initialZoom)
  const gestures = useSpinGestures({
    stageRef,
    index,
    count: 36,
    onIndexChange: setIndex,
    zoom,
    onZoomChange: setZoom,
  })
  return (
    <div ref={stageRef}>
      <canvas role="img" aria-label="Stage" tabIndex={0} {...gestures} />
      <p>{`index ${index}`}</p>
      <p>{`zoom ${Math.round(zoom.scale * 100)}%`}</p>
      <p>{`pan ${zoom.x},${zoom.y}`}</p>
    </div>
  )
}

const stage = () => screen.getByRole('img', { name: 'Stage' })
const down = (pointerId: number, clientX: number, clientY = 200) =>
  fireEvent.pointerDown(stage(), { pointerId, clientX, clientY })
const move = (pointerId: number, clientX: number, clientY = 200) =>
  fireEvent.pointerMove(stage(), { pointerId, clientX, clientY })
// A 400 x 400 stage at the viewport origin, so pointer coordinates map directly to stage space.
function stubStageRect() {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    right: 400,
    bottom: 400,
    width: 400,
    height: 400,
    toJSON: () => ({}),
  })
}

afterEach(vi.restoreAllMocks)
describe('useSpinGestures', () => {
  it('drag pans when zoomed and rotates at 100%', () => {
    stubStageRect()
    const { unmount } = render(
      <GestureHarness initialZoom={{ scale: 2, x: 0, y: 0 }} />,
    )
    down(1, 200)
    move(1, 120)
    expect(screen.getByText('pan -80,0')).toBeInTheDocument()
    expect(screen.getByText('index 0')).toBeInTheDocument()
    unmount()

    render(<GestureHarness />)
    down(2, 200)
    move(2, 120)
    expect(screen.getByText('index 10')).toBeInTheDocument()
    expect(screen.getByText('zoom 100%')).toBeInTheDocument()
  })

  it('two-pointer pinch zooms to 200% around the midpoint', () => {
    stubStageRect()
    render(<GestureHarness />)
    down(1, 150)
    down(2, 250)
    // Apart from 100 px to 200 px: factor 2 around the midpoint.
    move(2, 350)
    expect(screen.getByText('zoom 200%')).toBeInTheDocument()
    expect(screen.getByText('index 0')).toBeInTheDocument()
  })

  it('moving the pointers together zooms out but never below 100%', () => {
    stubStageRect()
    render(<GestureHarness />)
    down(1, 150)
    down(2, 250)
    move(2, 200)
    expect(screen.getByText('zoom 100%')).toBeInTheDocument()
  })

  it('only ctrl+wheel zooms', () => {
    stubStageRect()
    render(<GestureHarness />)
    // fireEvent returns false when the event was cancelled.
    expect(fireEvent.wheel(stage(), { deltaY: -100 })).toBe(true)
    expect(screen.getByText('zoom 100%')).toBeInTheDocument()

    expect(fireEvent.wheel(stage(), { deltaY: -100, ctrlKey: true })).toBe(
      false,
    )
    expect(screen.getByText('zoom 110%')).toBeInTheDocument()
  })

  it('keyboard zoom, pan and rotate', () => {
    stubStageRect()
    render(<GestureHarness />)
    fireEvent.keyDown(stage(), { key: 'ArrowRight' })
    expect(screen.getByText('index 1')).toBeInTheDocument()

    fireEvent.keyDown(stage(), { key: '+' })
    expect(screen.getByText('zoom 150%')).toBeInTheDocument()
    fireEvent.keyDown(stage(), { key: 'ArrowRight' })
    expect(screen.getByText('pan 40,0')).toBeInTheDocument()
    expect(screen.getByText('index 1')).toBeInTheDocument()

    fireEvent.keyDown(stage(), { key: '0' })
    expect(screen.getByText('zoom 100%')).toBeInTheDocument()
    expect(screen.getByText('pan 0,0')).toBeInTheDocument()
  })

  it('lifting one finger continues smoothly', () => {
    stubStageRect()
    render(<GestureHarness />)
    down(1, 150)
    down(2, 250)
    move(2, 350)
    expect(screen.getByText('pan -50,0')).toBeInTheDocument()

    fireEvent.pointerUp(stage(), { pointerId: 2, clientX: 350, clientY: 200 })
    move(1, 160)

    // The remaining finger pans by its own movement only: no jump on lift.
    expect(screen.getByText('pan -40,0')).toBeInTheDocument()
  })

  it('pointercancel clears gesture', () => {
    stubStageRect()
    render(<GestureHarness />)
    down(1, 200)
    down(2, 250)
    fireEvent.pointerCancel(stage(), { pointerId: 1, clientX: 200 })
    move(2, 350)
    move(1, 120)
    expect(screen.getByText('zoom 100%')).toBeInTheDocument()
    expect(screen.getByText('index 0')).toBeInTheDocument()
  })
})
