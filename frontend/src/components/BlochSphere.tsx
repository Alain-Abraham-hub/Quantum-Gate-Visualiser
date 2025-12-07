import React from "react";

interface BlochSphereProps {
  x: number;
  y: number;
  z: number;
  qubit: number;
}

export default function BlochSphere({ x, y, z, qubit }: BlochSphereProps) {
  const size = 200;
  const radius = 70;
  const center = size / 2;

  // Project 3D coordinates to 2D (simple orthographic projection)
  // Rotate for better viewing angle
  const angle = Math.PI / 6; // 30 degrees
  const x2d = center + radius * (x * Math.cos(angle) - y * Math.sin(angle));
  const y2d = center - radius * (x * Math.sin(angle) + y * Math.cos(angle)) * 0.5 - radius * z * 0.866;

  // Calculate arrow end point
  const arrowX = center + radius * x;
  const arrowY = center - radius * z;

  return (
    <div className="bloch-sphere-container">
      <div className="bloch-sphere-label">Qubit {qubit}</div>
      <svg width={size} height={size} className="bloch-sphere">
        {/* Sphere outline */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="rgba(99, 102, 241, 0.05)"
          stroke="rgba(99, 102, 241, 0.3)"
          strokeWidth="1.5"
        />

        {/* Equator */}
        <ellipse
          cx={center}
          cy={center}
          rx={radius}
          ry={radius * 0.3}
          fill="none"
          stroke="rgba(148, 163, 184, 0.2)"
          strokeWidth="1"
          strokeDasharray="3,3"
        />

        {/* Axes */}
        {/* Z-axis (vertical) */}
        <line
          x1={center}
          y1={center - radius}
          x2={center}
          y2={center + radius}
          stroke="rgba(148, 163, 184, 0.4)"
          strokeWidth="1.5"
        />
        <text x={center + 8} y={center - radius - 5} fill="#94a3b8" fontSize="12" fontWeight="600">|0⟩</text>
        <text x={center + 8} y={center + radius + 15} fill="#94a3b8" fontSize="12" fontWeight="600">|1⟩</text>

        {/* X-axis */}
        <line
          x1={center - radius}
          y1={center}
          x2={center + radius}
          y2={center}
          stroke="rgba(148, 163, 184, 0.4)"
          strokeWidth="1.5"
        />
        <text x={center + radius + 5} y={center + 5} fill="#94a3b8" fontSize="12" fontWeight="600">X</text>

        {/* Y-axis (diagonal for 3D effect) */}
        <line
          x1={center - radius * 0.5}
          y1={center + radius * 0.3}
          x2={center + radius * 0.5}
          y2={center - radius * 0.3}
          stroke="rgba(148, 163, 184, 0.4)"
          strokeWidth="1.5"
        />
        <text x={center + radius * 0.5 + 5} y={center - radius * 0.3} fill="#94a3b8" fontSize="12" fontWeight="600">Y</text>

        {/* State vector arrow */}
        <defs>
          <marker
            id={`arrowhead-${qubit}`}
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 10 3, 0 6" fill="#22c55e" />
          </marker>
        </defs>
        <line
          x1={center}
          y1={center}
          x2={arrowX}
          y2={arrowY}
          stroke="#22c55e"
          strokeWidth="3"
          markerEnd={`url(#arrowhead-${qubit})`}
        />
        
        {/* State vector endpoint */}
        <circle cx={arrowX} cy={arrowY} r="4" fill="#22c55e" />
      </svg>

      {/* Coordinates text outside SVG */}
      <div className="bloch-coords">
        ({x.toFixed(3)}, {y.toFixed(3)}, {z.toFixed(3)})
      </div>
    </div>
  );
}
