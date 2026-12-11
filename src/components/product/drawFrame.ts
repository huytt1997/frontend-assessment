// Draws a frame across the canvas. The bitmap is sized to the canvas's CSS box times the device
// pixel ratio, so the frame stays sharp when it is zoomed (plan 04). Setting the size clears the
// bitmap, which is why every draw redraws. Does nothing when the canvas has no 2d context.
export function drawFrame(canvas: HTMLCanvasElement, image: CanvasImageSource) {
  const context = canvas.getContext('2d')
  if (context === null) return
  const box = canvas.getBoundingClientRect()
  canvas.width = Math.round(box.width * window.devicePixelRatio)
  canvas.height = Math.round(box.height * window.devicePixelRatio)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
}

// Empties the bitmap, for when no frame has loaded yet.
export function clearFrame(canvas: HTMLCanvasElement) {
  canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
}
