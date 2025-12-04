import React from "react";

export type GateCell = {
  gate?: string | null;
  params?: any;
};

type Props = {
  nQubits: number;
  nCols: number;
  grid: GateCell[][];
  setGrid: (grid: GateCell[][]) => void;
};

export default function GridTimeline({ nQubits, nCols, grid, setGrid }: Props) {
  // Drag-and-drop handlers
  const allowDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const onDrop = (row: number, col: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const gate = e.dataTransfer.getData("gate");
    const newGrid = grid.map((r, rIdx) =>
      r.map((c, cIdx) => (rIdx === row && cIdx === col ? { gate } : c))
    );
    setGrid(newGrid);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {grid.map((row, rowIndex) => (
        <div key={rowIndex} style={{ display: "flex", gap: 4 }}>
          {row.map((cell, colIndex) => (
            <div
              key={colIndex}
              onDragOver={allowDrop}
              onDrop={(e) => onDrop(rowIndex, colIndex, e)}
              style={{
                width: 60,
                height: 40,
                border: "1px solid #999",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: cell.gate ? "#b3e5fc" : "#fff",
                cursor: "pointer",
              }}
            >
              {cell.gate || ""}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}