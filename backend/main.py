from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector, partial_trace, DensityMatrix
import numpy as np

app = FastAPI(title="Quantum Visualizer Backend")

# -----------------------------------------------------
#  CORS CONFIG — ALLOW FRONTEND ACCESS
# -----------------------------------------------------
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# -----------------------------------------------------

# ---------------------------
#   DATA MODELS
# ---------------------------
class GateCell(BaseModel):
    gate: Optional[str] = None
    params: Optional[Dict[str, Any]] = {}

class CircuitGrid(BaseModel):
    n_qubits: int
    n_cols: int
    grid: List[List[GateCell]]

# ---------------------------
#   BLOCH VECTOR CALC
# ---------------------------
def compute_bloch_vector(density_matrix):
    pauli_x = np.array([[0, 1], [1, 0]], dtype=complex)
    pauli_y = np.array([[0, -1j], [1j, 0]], dtype=complex)
    pauli_z = np.array([[1, 0], [0, -1]], dtype=complex)

    rho = density_matrix.data
    x = np.real(np.trace(rho @ pauli_x))
    y = np.real(np.trace(rho @ pauli_y))
    z = np.real(np.trace(rho @ pauli_z))

    return [float(x), float(y), float(z)]

# ---------------------------
#   SIMULATE CIRCUIT
# ---------------------------
@app.post("/simulate")
def simulate(grid_spec: CircuitGrid):
    try:
        n = grid_spec.n_qubits
        cols = grid_spec.n_cols
        grid = grid_spec.grid

        qc = QuantumCircuit(n)
        applied_targets = set()

        for col in range(cols):
            for row in range(n):
                cell = grid[row][col]
                if not cell or not cell.gate:
                    continue

                g = cell.gate.upper()

                if g == "CNOT":
                    target_row = cell.params.get("target_row", row + 1 if row + 1 < n else None)
                    if target_row is None or (row, col) in applied_targets:
                        continue
                    qc.cx(row, target_row)
                    applied_targets.add((row, col))
                    applied_targets.add((target_row, col))
                elif g == "H":
                    qc.h(row)
                elif g == "X":
                    qc.x(row)
                elif g == "Y":
                    qc.y(row)
                elif g == "Z":
                    qc.z(row)
                elif g == "S":
                    qc.s(row)
                elif g == "T":
                    qc.t(row)
                elif g in ["RX", "RY", "RZ"]:
                    theta = float(cell.params.get("theta", 0.0))
                    getattr(qc, g.lower())(theta, row)
                elif g == "SWAP":
                    target_row = cell.params.get("target_row", row + 1 if row + 1 < n else None)
                    if target_row is not None:
                        qc.swap(row, int(target_row))

        # ---------------------------
        #   STATEVECTOR
        # ---------------------------
        sv = Statevector.from_instruction(qc)
        amplitudes = [[float(np.real(a)), float(np.imag(a))] for a in sv.data]
        probs_dict = sv.probabilities_dict()

        # ---------------------------
        #   BLOCH VECTORS
        # ---------------------------
        bloch_vectors = []
        full_dm = DensityMatrix(sv)
        for q in range(n):
            if n == 1:
                qubit_dm = full_dm
            else:
                qubits_to_trace = [i for i in range(n) if i != q]
                qubit_dm = partial_trace(full_dm, qubits_to_trace)
            bx, by, bz = compute_bloch_vector(qubit_dm)
            bloch_vectors.append({"qubit": q, "x": bx, "y": by, "z": bz})

        # ---------------------------
        #   CIRCUIT DRAWING
        # ---------------------------
        try:
            circuit_text = str(qc.draw(output="text"))
        except Exception:
            circuit_text = "could not draw circuit"

        return {
            "n_qubits": n,
            "n_cols": cols,
            "circuit_text": circuit_text,
            "statevector": amplitudes,
            "probabilities": probs_dict,
            "bloch_vectors": bloch_vectors
        }

    except Exception as e:
        return {"error": f"simulation_failed: {str(e)}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)