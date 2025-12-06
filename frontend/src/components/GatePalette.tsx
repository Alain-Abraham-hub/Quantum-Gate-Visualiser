import React from "react";

const gates = [
  { id: "H", label: "H" },
  { id: "X", label: "X" },
  { id: "Z", label: "Z" },
  { id: "CNOT", label: "CNOT" },
  { id: "RX", label: "RX" },
];

type GatePaletteProps = {};

export default function GatePalette({}: GatePaletteProps) {
  // Called when dragging starts
  function onDragStart(e: React.DragEvent<HTMLDivElement>, gateId: string) {
    e.dataTransfer.setData("gate", gateId);
    console.log("Dragging gate:", gateId); // Debug
  }

  return (
    <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
      {gates.map((gate) => (
        <div
          key={gate.id}
          draggable
          onDragStart={(e) => onDragStart(e, gate.id)}
          style={{
            padding: "8px 12px",
            border: "1px solid black",
            borderRadius: "4px",
            cursor: "grab",
            backgroundColor: "#f0f0f0",
            userSelect: "none",
            textAlign: "center",
            width: "50px",
          }}
        >
          {gate.label}
        </div>
      ))}
    </div>
  );
}