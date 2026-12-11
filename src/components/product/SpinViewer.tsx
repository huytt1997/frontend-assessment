import { useEffect, useMemo, useRef, useState } from 'react'
import { retainFrames } from '@/lib/preloadImage'
import type { ProductFrame } from '@/types/product'
import { SpinControls } from './SpinControls'
import { SpinLoadStatus } from './SpinLoadStatus'
import { SpinStage } from './SpinStage'
import { SpinZoomControls } from './SpinZoomControls'
import {
  FRAME_RETENTION_WINDOW,
  frameWindow,
  nearestLoadedFrame,
  wrapFrameIndex,
} from './spinMath'
import { useFramePreloader } from './useFramePreloader'
import { useSpinGestures } from './useSpinGestures'
import {
  CENTRE,
  ZOOM_IDENTITY,
  ZOOM_STEP,
  readStageBox,
  zoomAround,
  type ZoomState,
} from './zoomPan'

export type SpinViewerProps = {
  // Callers pass at least one frame. The product page shows its empty state for none.
  frames: readonly ProductFrame[]
  productName: string
  // Injected in tests. Defaults to the browser image preloader.
  loadFrame?: (url: string) => Promise<void>
}

// 360-degree viewer. Frames preload 4 at a time, starting with frame 0. The stage shows the
// nearest loaded frame to the current position, so rotation never waits on a download. Only the
// frames around the current position stay decoded (FRAME_RETENTION_WINDOW).
export function SpinViewer({
  frames,
  productName,
  loadFrame,
}: SpinViewerProps) {
  const [position, setPosition] = useState(0)
  const [zoom, setZoom] = useState<ZoomState>(ZOOM_IDENTITY)
  const stageRef = useRef<HTMLDivElement>(null)
  const count = frames.length
  const index = wrapFrameIndex(position, count)
  const urls = useMemo(() => frames.map((frame) => frame.url), [frames])
  const preloader = useFramePreloader(urls, loadFrame)

  // Runs on every move and every settled load, so a frame that finishes loading outside the
  // window is released right away.
  useEffect(() => {
    retainFrames(
      frameWindow(index, count, FRAME_RETENTION_WINDOW).map(
        (frame) => urls[frame] ?? '',
      ),
    )
  }, [index, count, urls, preloader.loadedCount])
  // Only a loaded frame is drawn. Until one loads, the stage stays empty.
  const shown = nearestLoadedFrame(index, preloader.states)
  const shownUrl = shown === null ? '' : (frames[shown]?.url ?? '')
  const angle = frames[index]?.angle ?? 0
  const gestures = useSpinGestures({
    stageRef,
    index,
    count,
    onIndexChange: setPosition,
    zoom,
    onZoomChange: setZoom,
  })

  // Zoom buttons scale about the stage centre, like the keys.
  const zoomBy = (factor: number) => {
    const box = readStageBox(stageRef.current)
    setZoom(zoomAround(zoom, factor, CENTRE, box))
  }

  return (
    <div className="flex flex-col gap-4">
      <SpinStage
        {...gestures}
        stageRef={stageRef}
        src={shownUrl}
        alt={`${productName}, viewed at ${angle}°`}
        zoom={zoom}
      />
      <SpinControls frames={frames} index={index} onIndexChange={setPosition} />
      <SpinZoomControls
        zoom={zoom}
        onZoomIn={() => {
          zoomBy(ZOOM_STEP)
        }}
        onZoomOut={() => {
          zoomBy(1 / ZOOM_STEP)
        }}
        onReset={() => {
          setZoom(ZOOM_IDENTITY)
        }}
      />
      <SpinLoadStatus
        total={count}
        loaded={preloader.loadedCount}
        failed={preloader.failedCount}
        onRetry={preloader.retryFailed}
      />
    </div>
  )
}
