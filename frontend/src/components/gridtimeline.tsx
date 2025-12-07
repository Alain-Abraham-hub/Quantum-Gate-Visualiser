import React from "react";

export type GateCell = {
  gate?: string | null;
};

type GridTimelineProps = {
  nQubits: number;
  nCols: number;
  grid: GateCell[][];
  setGrid: (g: GateCell[][]) => void;
};

export default function GridTimeline({ nQubits, nCols, grid, setGrid }: GridTimelineProps) {
  function allowDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>, row: number, col: number) {
    e.preventDefault();
    const gate = e.dataTransfer.getData("gate");
    if (!gate) return;

    const newGrid = grid.map((r, rIdx) =>
      r.map((cell, cIdx) => (rIdx === row && cIdx === col ? { gate } : cell))
    );

    setGrid(newGrid);
  }

  function clearCell(row: number, col: number) {
    const newGrid = grid.map((r, rIdx) =>
      r.map((cell, cIdx) => (rIdx === row && cIdx === col ? { gate: null } : cell))
    );
    setGrid(newGrid);
  }

  return (
    <div className="timeline">
      <div className="timeline-header">
        <div className="timeline-label">Qubits</div>
        <div className="timeline-columns">
          {Array.from({ length: nCols }).map((_, c) => (
            <div key={c} className="col-label">t{c}</div>
          ))}
        </div>
      </div>

      {grid.map((row, rowIndex) => (
        <div key={rowIndex} className="timeline-row">
          <div className="row-label">Q{rowIndex}</div>
          <div className="row-cells">
            {row.map((cell, colIndex) => (
              <div
                key={colIndex}
                className={`cell ${cell.gate ? "filled" : ""}`}
                onDragOver={allowDrop}
                onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
                onDoubleClick={() => clearCell(rowIndex, colIndex)}
                title="Drop a gate or double-click to clear"
              >
                {cell.gate || ""}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}