import React, { useState } from "react";
import CameraFeed from "./components/CameraFeed";
import ResultsDisplay from "./components/ResultsDisplay";
import { analyzePose } from "./components/PoseAnalyzer";

export default function App() {
  const [results, setResults] = useState(null);

  const handlePose = (pose) => {
    const analysis = analyzePose(pose);
    setResults(analysis);
  };

  return (
    <div className="bg-gray-900 min-h-screen flex flex-col items-center justify-center">
      <h1 className="text-white text-3xl font-bold mb-4">Genohouse Prototype</h1>
      <CameraFeed onPoseDetected={handlePose} />
      <ResultsDisplay results={results} />
    </div>
  );
}
