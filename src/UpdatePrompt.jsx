import { useEffect, useState } from "react";

export default function UpdatePrompt({ needRefresh, onRefresh }) {
  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-zinc-900 text-white px-6 py-3 rounded shadow-lg flex items-center gap-4 z-50">
      <span className="font-medium">
        A new version is available. Refresh now?
      </span>
      <button
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1 px-4 rounded"
        onClick={onRefresh}
      >
        Refresh
      </button>
    </div>
  );
}
