import React, { useState } from "react";

export type GateCell = {
  gate?: string | null;
  params?: Record<string, any>;
};

type GridTimelineProps = {
  nQubits: number;
  nCols: number;
  grid: GateCell[][];
  setGrid: (g: GateCell[][]) => void;
};

const parametrizedGates = ["RX", "RY", "RZ"];

export default function GridTimeline({ nQubits, nCols, grid, setGrid }: GridTimelineProps) {
  const [editingCell, setEditingCell] = useState<{ row: number; col: number; gate: string } | null>(null);
  const [paramValue, setParamValue] = useState<string>("0");

  function allowDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>, row: number, col: number) {
    e.preventDefault();
    const gate = e.dataTransfer.getData("gate");
    if (!gate) return;

    if (parametrizedGates.includes(gate)) {
      setEditingCell({ row, col, gate });
      setParamValue("0");
    } else {
      const newGrid = grid.map((r, rIdx) =>
        r.map((cell, cIdx) => (rIdx === row && cIdx === col ? { gate, params: {} } : cell))
      );
      setGrid(newGrid);
    }
  }

  function confirmParameter() {
    if (!editingCell) return;
    const theta = parseFloat(paramValue) || 0;
    const newGrid = grid.map((r, rIdx) =>
      r.map((cell, cIdx) => 
        rIdx === editingCell.row && cIdx === editingCell.col 
          ? { gate: editingCell.gate, params: { theta } } 
          : cell
      )
    );
    setGrid(newGrid);
    setEditingCell(null);
  }

  function clearCell(row: number, col: number) {
    const newGrid = grid.map((r, rIdx) =>
      r.map((cell, cIdx) => (rIdx === row && cIdx === col ? { gate: null, params: {} } : cell))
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
                <div>{cell.gate || ""}</div>
                {cell.params?.theta !== undefined && (
                  <div className="cell-param">θ={(cell.params.theta as number).toFixed(2)}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {editingCell && (
        <div className="param-modal-overlay">
          <div className="param-modal">
            <div className="param-modal-header">Enter Parameter for {editingCell.gate}</div>
            <input
              type="number"
              step="0.1"
              value={paramValue}
              onChange={(e) => setParamValue(e.target.value)}
              placeholder="Enter theta (radians)"
              className="param-input"
              autoFocus
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  confirmParameter();
                }
              }}
            />
            <div className="param-modal-buttons">
              <button 
                className="btn-confirm"
                onClick={confirmParameter}
              >
                Set
              </button>
              <button 
                className="btn-cancel"
                onClick={() => setEditingCell(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}