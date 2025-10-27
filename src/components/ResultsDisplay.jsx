import React from "react";

export default function ResultsDisplay({ results }) {
  return (
    <div className="p-4 text-center text-white">
      <h2 className="text-lg font-semibold mb-2">Pose Analysis</h2>
      {results ? (
        <pre className="bg-black/50 p-2 rounded text-sm">
          {JSON.stringify(results, null, 2)}
        </pre>
      ) : (
        <p>Waiting for movement...</p>
      )}
    </div>
  );
}
