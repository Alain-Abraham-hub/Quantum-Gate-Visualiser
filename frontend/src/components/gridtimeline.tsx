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

export default function GridTimeline({
  nQubits,
  nCols,
  grid,
  setGrid,
}: GridTimelineProps) {
  // Must call preventDefault to allow drop
  function allowDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>, row: number, col: number) {
    e.preventDefault();
    const gate = e.dataTransfer.getData("gate");
    if (!gate) return;

    console.log(`Dropped gate ${gate} at row ${row}, col ${col}`); // Debug

    // Create a new grid copy to update state
    const newGrid = grid.map((r, rIdx) =>
      r.map((cell, cIdx) => {
        if (rIdx === row && cIdx === col) return { gate };
        return cell;
      })
    );

    setGrid(newGrid);
  }

  return (
    <div>
      {grid.map((row, rowIndex) => (
        <div key={rowIndex} style={{ display: "flex", gap: "5px", marginBottom: "5px" }}>
          {row.map((cell, colIndex) => (
            <div
              key={colIndex}
              onDragOver={allowDrop}
              onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
              style={{
                width: "60px",
                height: "40px",
                border: "1px solid black",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: cell.gate ? "#d1e7dd" : "#fff",
                fontWeight: "bold",
                userSelect: "none",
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