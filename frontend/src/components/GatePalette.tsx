import React from "react";

const gates = [
  { id: "H", label: "H", cls: "h" },
  { id: "X", label: "X", cls: "x" },
  { id: "Z", label: "Z", cls: "z" },
  { id: "CNOT", label: "CNOT", cls: "cnot" },
  { id: "RX", label: "RX", cls: "x" },
];

export default function GatePalette() {
  function onDragStart(e: React.DragEvent, gateId: string) {
    e.dataTransfer.setData("application/gate", gateId);
    e.dataTransfer.effectAllowed = "copy";
  }

  return (
    <div>
      <h3>Gates</h3>
      <div className="small">Drag a gate onto the grid</div>

      <div style={{ marginTop: 8 }}>
        {gates.map((g) => (
          <div
            key={g.id}
            draggable
            onDragStart={(e) => onDragStart(e, g.id)}
            className={`gate ${g.cls}`}
          >
            {g.label}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10 }} className="small">
        Notes:
        <ul>
          <li className="small">
            Drop CNOT on control qubit cell; it will place the target on the next qubit.
          </li>
          <li className="small">RX defaults to θ = π/2.</li>
        </ul>
      </div>
    </div>
  );
}