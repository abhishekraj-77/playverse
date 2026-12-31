export function loadTrain() {
  const start = { engine: "#ef4444", coach: "#3b82f6", coaches: 2 };
  try {
    return { ...start, ...JSON.parse(localStorage.getItem("playverse-train")) };
  } catch {
    return start;
  }
}