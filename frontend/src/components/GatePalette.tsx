import React from "react";

const gates = [
  { id: "H", label: "Hadamard", tone: "gold" },
  { id: "X", label: "Pauli-X", tone: "red" },
  { id: "Z", label: "Pauli-Z", tone: "green" },
  { id: "CNOT", label: "CNOT", tone: "purple" },
  { id: "RX", label: "Rotation-X", tone: "blue" },
];

export default function GatePalette() {
  function onDragStart(e: React.DragEvent<HTMLDivElement>, gateId: string) {
    e.dataTransfer.setData("gate", gateId);
  }

  return (
    <div className="palette-list">
      {gates.map((gate) => (
        <div
          key={gate.id}
          draggable
          onDragStart={(e) => onDragStart(e, gate.id)}
          className={`gate-row gate-row-${gate.tone}`}
          title="Drag to add this gate"
        >
          <div className="gate-icon">{gate.id.charAt(0)}</div>
          <div className="gate-label">{gate.label}</div>
        </div>
      ))}
    </div>
  );
}