import React, { useState, useEffect } from "react";
import GatePalette from "./components/GatePalette";
import GridTimeline, { GateCell } from "./components/gridtimeline";

export default function App() {
  const [nQubits, setNQubits] = useState<number>(2);
  const [nCols, setNCols] = useState<number>(8);
  const [grid, setGrid] = useState<GateCell[][]>([]);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<any>(null);
  const [backendUrl, setBackendUrl] = useState<string>("http://localhost:8000");

  useEffect(() => {
    // initialize grid
    const g = Array.from({ length: nQubits }).map(() =>
      Array.from({ length: nCols }).map(() => ({ gate: null }))
    );
    setGrid(g);
  }, [nQubits, nCols]);

  async function onDone() {
    setRunning(true);
    setOutput(null);

    const payload = {
      n_qubits: nQubits,
      n_cols: nCols,
      grid: grid
    };

    try {
      const res = await fetch(`${backendUrl}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setOutput(data);
    } catch (err) {
      setOutput({ error: String(err) });
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="app">
      <div className="sidebar">
        <GatePalette />
        <div style={{ marginTop: 16 }}>
          <h3>Settings</h3>
          <div className="small">Number of qubits</div>
          <input
            type="number"
            min={1}
            max={8}
            value={nQubits}
            onChange={(e) => setNQubits(Number(e.target.value))}
          />
          <div className="small" style={{ marginTop: 8 }}>Number of time columns</div>
          <input
            type="number"
            min={1}
            max={20}
            value={nCols}
            onChange={(e) => setNCols(Number(e.target.value))}
          />
          <div style={{ marginTop: 12 }}>
            <div className="small">Backend URL</div>
            <input value={backendUrl} onChange={(e) => setBackendUrl(e.target.value)} style={{ width: "100%" }} />
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn primary" onClick={onDone} disabled={running}>
              {running ? "Running..." : "Done (simulate)"}
            </button>
          </div>
        </div>
      </div>

      <div className="main">
        <div className="controls">
          <div>
            <strong>Quantum Gate Visualizer</strong>
            <div className="small">Quirk-style grid — drag gates from left → drop onto the grid</div>
          </div>
        </div>

        <GridTimeline nQubits={nQubits} nCols={nCols} grid={grid} setGrid={setGrid} />

        <div style={{ marginTop: 20 }}>
          <h3>Output</h3>
          {output ? (
            <>
              {output.error ? (
                <div className="output">Error: {String(output.error)}</div>
              ) : (
                <>
                  <div className="small">Circuit (text):</div>
                  <div className="output">{output.circuit_text}</div>

                  <div style={{ marginTop: 12 }} className="small">Statevector (amplitudes [real, imag]):</div>
                  <div className="output">{JSON.stringify(output.statevector, null, 2)}</div>

                  <div style={{ marginTop: 12 }} className="small">Probabilities:</div>
                  <div className="output">{JSON.stringify(output.probabilities, null, 2)}</div>
                </>
              )}
            </>
          ) : (
            <div className="small">No simulation run yet. Press <strong>Done</strong> to run.</div>
          )}
        </div>
      </div>
    </div>
  );
}