import React, { useState, useEffect, useMemo } from "react";
import GatePalette from "./components/GatePalette";
import GridTimeline, { GateCell } from "./components/gridtimeline";
import BlochSphere from "./components/BlochSphere";

export default function App() {
  const [nQubits, setNQubits] = useState<number>(2);
  const [nCols, setNCols] = useState<number>(4);
  const [grid, setGrid] = useState<GateCell[][]>([]);
  const [history, setHistory] = useState<GateCell[][][]>([]);
  const [backendPort, setBackendPort] = useState<string>("8000");
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState<any>(null);
  const [backendUrl, setBackendUrl] = useState<string>("http://localhost:8000");
  const [backendReachable, setBackendReachable] = useState<boolean>(true);

  // Initialize grid when qubits or columns change
  useEffect(() => {
    const g = Array.from({ length: nQubits }).map(() =>
      Array.from({ length: nCols }).map(() => ({ gate: null }))
    );
    setGrid(g);
    setHistory([]);
  }, [nQubits, nCols]);

  // Check backend availability
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch(`${backendUrl}/docs`);
        setBackendReachable(res.ok);
      } catch {
        setBackendReachable(false);
      }
    };
    checkBackend();
  }, [backendUrl]);

  const statusText = useMemo(
    () => (backendReachable ? "Backend reachable" : "Backend offline"),
    [backendReachable]
  );

  const updateGrid = (next: GateCell[][]) => {
    setHistory((h) => [...h.slice(-19), grid]);
    setGrid(next);
  };

  const undo = () => {
    setHistory((h) => {
      if (!h.length) return h;
      const prev = h[h.length - 1];
      setGrid(prev);
      return h.slice(0, -1);
    });
  };

  const handlePortChange = (port: string) => {
    setBackendPort(port);
    setBackendUrl(`http://localhost:${port}`);
  };

  // Run simulation
  async function onDone() {
    if (!backendReachable) {
      setOutput({ error: "Backend not reachable. Check URL or start backend." });
      return;
    }

    setRunning(true);
    setOutput(null);

    const payload = {
      n_qubits: nQubits,
      n_cols: nCols,
      grid,
    };

    try {
      const res = await fetch(`${backendUrl}/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Server responded with status ${res.status}`);
      }

      const data = await res.json();
      setOutput(data);
    } catch (err: any) {
      setOutput({ error: String(err) });
    } finally {
      setRunning(false);
    }
  }

  function formatStatevector(sv: any[]) {
    return sv.map((amp, idx) => {
      const real = amp[0] || 0;
      const imag = amp[1] || 0;
      
      // Format complex number
      let complexStr = '';
      if (Math.abs(real) > 1e-10) complexStr += real.toFixed(4);
      if (Math.abs(imag) > 1e-10) {
        complexStr += (imag >= 0 ? '+' : '') + imag.toFixed(4) + 'i';
      }
      if (!complexStr) complexStr = '0';
      
      const binary = idx.toString(2).padStart(nQubits, '0');
      return `|${binary}⟩: ${complexStr}`;
    }).join('\n');
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="logo">QGV</span>
          <div>
            <div className="title">Quantum Gate Visualiser</div>
            <div className="subtitle">Drag gates, build circuits, run simulation</div>
          </div>
        </div>
        <div className="status-pill" data-online={backendReachable}>
          <span className="dot" />
          {statusText}
        </div>
      </header>

      <div className="three-col">
        <section className="panel control-panel">
          <div className="panel-header">
            <div className="title-sm">Controls</div>
          </div>

          <div className="settings">
            <div className="setting">
              <label>Qubits</label>
              <input
                type="number"
                min={1}
                max={8}
                value={nQubits}
                onChange={(e) => setNQubits(Number(e.target.value))}
              />
            </div>
            <div className="setting">
              <label>Timeline cols</label>
              <input
                type="number"
                min={1}
                max={20}
                value={nCols}
                onChange={(e) => setNCols(Number(e.target.value))}
              />
            </div>
            <div className="setting">
              <label>Backend port</label>
              <input
                value={backendPort}
                onChange={(e) => handlePortChange(e.target.value)}
              />
              <div className="muted" style={{ marginTop: 4 }}>{backendUrl}</div>
              {!backendReachable && (
                <div className="alert">Backend not reachable. Start the API or update the port.</div>
              )}
            </div>
            <button className="btn success full" onClick={onDone} disabled={running || !backendReachable}>
              {running ? "Running..." : "Done"}
            </button>
            <button className="btn danger full" onClick={undo} disabled={!history.length}>
              Undo
            </button>
            <button className="btn info full" onClick={() => setOutput(null)} disabled={!output}>
              Clear Results
            </button>
          </div>
        </section>

        <section className="panel center-panel">
          <div className="panel-header">
            <div>
              <div className="title-sm">Timeline Grid</div>
              <div className="muted">Drop gates into cells; double-click to clear.</div>
            </div>
            <div className="badge">{nQubits} qubits × {nCols} cols</div>
          </div>
          <GridTimeline nQubits={nQubits} nCols={nCols} grid={grid} setGrid={updateGrid} />

          <div className="panel-header" style={{ marginTop: 16 }}>
            <div className="title-sm">Results</div>
          </div>
          {output ? (
            output.error ? (
              <div className="output error">Error: {String(output.error)}</div>
            ) : (
              <div className="output-stack">
                <div className="output-section">
                  <div className="output-section-header">Circuit (text)</div>
                  <pre className="output code">{output.circuit_text}</pre>
                </div>
                <div className="output-section">
                  <div className="output-section-header">Statevector</div>
                  <pre className="output code">{formatStatevector(output.statevector)}</pre>
                </div>
                <div className="output-section">
                  <div className="output-section-header">Probabilities</div>
                  <pre className="output code">{Object.entries(output.probabilities)
                    .map(([state, prob]: any) => `|${state}⟩: ${(prob * 100).toFixed(2)}%`)
                    .join('\n')}</pre>
                </div>
                <div className="output-section">
                  <div className="output-section-header">Bloch Spheres</div>
                  <div className="bloch-spheres-grid">
                    {output.bloch_vectors.map((bv: any) => (
                      <BlochSphere
                        key={bv.qubit}
                        qubit={bv.qubit}
                        x={bv.x}
                        y={bv.y}
                        z={bv.z}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )
          ) : (
            <div className="muted" style={{ textAlign: "center", marginTop: 12 }}>
              Run a simulation to see results.
            </div>
          )}
        </section>

        <section className="panel palette-panel">
          <div className="panel-header">
            <div className="title-sm">Gate Palette</div>
            <div className="muted">Drag to the grid</div>
          </div>
          <GatePalette />
        </section>
      </div>
    </div>
  );
}