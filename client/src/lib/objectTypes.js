export const OBJECT_TYPES = {
  stage: { label: "Stage", short: "STAGE", w: 10, h: 4, fill: "#ede9fe", stroke: "#7c3aed" },
  seating: { label: "Seating area", short: "SEATING", w: 12, h: 8, fill: "#dbeafe", stroke: "#2563eb" },
  registration: { label: "Registration counter", short: "REG", w: 3, h: 1, fill: "#fef3c7", stroke: "#d97706" },
  food: { label: "Food counter", short: "FOOD", w: 3, h: 1, fill: "#ffedd5", stroke: "#ea580c" },
  entrance: { label: "Entrance", short: "IN", w: 2, h: 0.6, fill: "#bbf7d0", stroke: "#16a34a" },
  exit: { label: "Exit", short: "OUT", w: 2, h: 0.6, fill: "#fecaca", stroke: "#dc2626" },
  wall: { label: "Wall", short: "", w: 10, h: 0.3, fill: "#475569", stroke: "#1e293b" },
  path: { label: "Walking path", short: "PATH", w: 8, h: 2, fill: "rgba(34,197,94,0.15)", stroke: "#22c55e" },
};

export const OBJECT_KINDS = Object.keys(OBJECT_TYPES);
export const MIN_SIZE = 0.3;