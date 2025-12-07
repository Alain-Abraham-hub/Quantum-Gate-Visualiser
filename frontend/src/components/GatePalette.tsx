import React from "react";

const gates = [
  { id: "H", label: "Hadamard", tone: "gold", parametrized: false },
  { id: "X", label: "Pauli-X", tone: "red", parametrized: false },
  { id: "Y", label: "Pauli-Y", tone: "cyan", parametrized: false },
  { id: "Z", label: "Pauli-Z", tone: "green", parametrized: false },
  { id: "S", label: "S Gate", tone: "indigo", parametrized: false },
  { id: "T", label: "T Gate", tone: "pink", parametrized: false },
  { id: "RX", label: "Rotation-X", tone: "blue", parametrized: true },
  { id: "RY", label: "Rotation-Y", tone: "cyan", parametrized: true },
  { id: "RZ", label: "Rotation-Z", tone: "purple", parametrized: true },
  { id: "CNOT", label: "CNOT", tone: "orange", parametrized: false },
  { id: "SWAP", label: "SWAP", tone: "rose", parametrized: false },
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
          title={gate.parametrized ? "Drag to add (parameter required)" : "Drag to add this gate"}
        >
          <div className="gate-icon">{gate.id.charAt(0)}</div>
          <div className="gate-label">{gate.label}</div>
          {gate.parametrized && <div className="gate-param-badge">θ</div>}
        </div>
      ))}
    </div>
  );
}