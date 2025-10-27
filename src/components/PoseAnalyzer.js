export function analyzePose(pose) {
  if (!pose || !pose.keypoints) return null;
  const keypoints = pose.keypoints.reduce((acc, kp) => {
    acc[kp.name] = { x: kp.x, y: kp.y, score: kp.score };
    return acc;
  }, {});
  return keypoints;
}
