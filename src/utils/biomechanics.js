export function calculateJumpHeight(yStart, yEnd, frameRate = 30) {
  // Simple estimate based on time in air (placeholder)
  const g = 9.81;
  const airtime = (yEnd - yStart) / frameRate;
  const jumpHeight = (g * airtime * airtime) / 8;
  return jumpHeight;
}
