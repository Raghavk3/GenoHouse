import React, { useRef, useEffect, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import * as poseDetection from "@tensorflow-models/pose-detection";

export default function CameraFeed({ onPoseDetected }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [detector, setDetector] = useState(null);

  useEffect(() => {
    async function initDetector() {
      await tf.setBackend("webgl");
      await tf.ready();

      const detectorConfig = {
        modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
      };
      const newDetector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        detectorConfig
      );
      setDetector(newDetector);
    }

    initDetector();
  }, []);

  useEffect(() => {
    async function initCamera() {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    }
    initCamera();
  }, []);

  useEffect(() => {
    if (!detector) return;

    const ctx = canvasRef.current.getContext("2d");

    async function detectPose() {
      if (videoRef.current.readyState === 4) {
        const poses = await detector.estimatePoses(videoRef.current);
        if (poses.length > 0) {
          const keypoints = poses[0].keypoints;
          drawSkeleton(keypoints, ctx, videoRef.current);
          onPoseDetected(keypoints);
        }
      }
      requestAnimationFrame(detectPose);
    }

    detectPose();
  }, [detector, onPoseDetected]);

  return (
    <div className="relative w-[480px] h-[360px]">
      <video ref={videoRef} className="absolute top-0 left-0 w-full h-full" />
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full"
      />
    </div>
  );
}

function drawSkeleton(keypoints, ctx, video) {
  // Sync canvas size with video resolution
  const width = video.videoWidth;
  const height = video.videoHeight;
  ctx.canvas.width = width;
  ctx.canvas.height = height;

  // Clear the frame
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "lime";
  ctx.fillStyle = "red";

  // Draw keypoints
  keypoints.forEach((keypoint) => {
    if (keypoint.score > 0.4) {
      const { x, y } = keypoint;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.fill();
    }
  });

  // Define connection pairs
  const adjacentPairs = [
    ["left_shoulder", "right_shoulder"],
    ["left_shoulder", "left_elbow"],
    ["left_elbow", "left_wrist"],
    ["right_shoulder", "right_elbow"],
    ["right_elbow", "right_wrist"],
    ["left_hip", "right_hip"],
    ["left_shoulder", "left_hip"],
    ["right_shoulder", "right_hip"],
    ["left_hip", "left_knee"],
    ["left_knee", "left_ankle"],
    ["right_hip", "right_knee"],
    ["right_knee", "right_ankle"],
  ];

  // Draw lines between keypoints
  adjacentPairs.forEach(([p1, p2]) => {
    const kp1 = keypoints.find((k) => k.name === p1);
    const kp2 = keypoints.find((k) => k.name === p2);
    if (kp1 && kp2 && kp1.score > 0.4 && kp2.score > 0.4) {
      ctx.beginPath();
      ctx.moveTo(kp1.x, kp1.y);
      ctx.lineTo(kp2.x, kp2.y);
      ctx.stroke();
    }
  });
}
