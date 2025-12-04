# backend/main.py
from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector, partial_trace, DensityMatrix
import numpy as np

app = FastAPI(title="Quantum Visualizer Backend")


class GateCell(BaseModel):
    gate: Optional[str] = None           # e.g. "H", "X", "CNOT"
    params: Optional[Dict[str, Any]] = {} # optional params e.g. {"theta": 1.23}
    # For multi-qubit gates (like CNOT) we will encode control/target by convention:
    # - For a CNOT, the cell at (control_row, col) has gate="CNOT" and params={"target_row": <int>}
    # - The corresponding target cell may be set to {"gate": "CNOT_TARGET"} or left as None.
    # This keeps the frontend simple.

class CircuitGrid(BaseModel):
    n_qubits: int
    n_cols: int
    grid: List[List[GateCell]]  # grid[row][col]


def compute_bloch_vector(density_matrix):
    """
    Compute Bloch sphere coordinates (x, y, z) from a single-qubit density matrix.
    Uses the Pauli expectation values: x = Tr(ρ·X), y = Tr(ρ·Y), z = Tr(ρ·Z)
    """
    # Pauli matrices
    pauli_x = np.array([[0, 1], [1, 0]], dtype=complex)
    pauli_y = np.array([[0, -1j], [1j, 0]], dtype=complex)
    pauli_z = np.array([[1, 0], [0, -1]], dtype=complex)
    
    rho = density_matrix.data
    
    x = np.real(np.trace(rho @ pauli_x))
    y = np.real(np.trace(rho @ pauli_y))
    z = np.real(np.trace(rho @ pauli_z))
    
    return [float(x), float(y), float(z)]


@app.post("/simulate")
def simulate(grid_spec: CircuitGrid):
    n = grid_spec.n_qubits
    cols = grid_spec.n_cols
    grid = grid_spec.grid

    qc = QuantumCircuit(n)

    # Iterate left-to-right by column, apply any gate found in each cell.
    # To avoid double-applying targets, we mark applied targets.
    applied_targets = set()

    for col in range(cols):
        for row in range(n):
            cell = grid[row][col]
            if not cell or not cell.gate:
                continue
            key = (row, col)
            # handle CNOT (multi-qubit gate)
            if cell.gate.upper() == "CNOT":
                # expect params.target_row
                target_row = cell.params.get("target_row", None)
                # if no explicit target, try place to next row (best-effort)
                if target_row is None:
                    if row + 1 < n:
                        target_row = row + 1
                    else:
                        # invalid placement; skip
                        continue
                if (target_row, col) in applied_targets:
                    continue
                try:
                    qc.cx(row, target_row)
                    applied_targets.add((row, col))
                    applied_targets.add((target_row, col))
                except Exception:
                    # ignore invalid control/target combos
                    continue
            else:
                # single-qubit gates
                g = cell.gate.upper()
                if g == "H":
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
                elif g == "RX":
                    theta = float(cell.params.get("theta", 0.0))
                    qc.rx(theta, row)
                elif g == "RY":
                    theta = float(cell.params.get("theta", 0.0))
                    qc.ry(theta, row)
                elif g == "RZ":
                    theta = float(cell.params.get("theta", 0.0))
                    qc.rz(theta, row)
                elif g == "SWAP":
                    # attempt to swap with next row if available
                    target_row = cell.params.get("target_row", None)
                    if target_row is None and row + 1 < n:
                        target_row = row + 1
                    if target_row is not None:
                        qc.swap(row, int(target_row))
                else:
                    # unknown gate - ignore
                    continue

    # Build statevector
    try:
        sv = Statevector.from_instruction(qc)
        amplitudes = []
        for amp in sv.data:
            amplitudes.append([float(np.real(amp)), float(np.imag(amp))])
        probs_dict = sv.probabilities_dict()
    except Exception as e:
        return {"error": f"simulation_failed: {str(e)}"}

    # Compute Bloch sphere coordinates for each qubit
    bloch_vectors = []
    try:
        # Convert statevector to density matrix
        full_dm = DensityMatrix(sv)
        
        for qubit_idx in range(n):
            if n == 1:
                # Single qubit - use full density matrix
                qubit_dm = full_dm
            else:
                # Multi-qubit - trace out all other qubits
                qubits_to_trace = [i for i in range(n) if i != qubit_idx]
                qubit_dm = partial_trace(full_dm, qubits_to_trace)
            
            # Compute Bloch vector for this qubit
            bloch_vec = compute_bloch_vector(qubit_dm)
            bloch_vectors.append({
                "qubit": qubit_idx,
                "x": bloch_vec[0],
                "y": bloch_vec[1],
                "z": bloch_vec[2]
            })
    except Exception as e:
        bloch_vectors = [{"error": f"bloch_computation_failed: {str(e)}"}]

    # Provide ASCII circuit drawing
    try:
        circuit_text = qc.draw(output="text")
    except Exception:
        circuit_text = "could not draw circuit"

    return {
        "n_qubits": n,
        "n_cols": cols,
        "circuit_text": circuit_text,
        "statevector": amplitudes,   # list of [real, imag]
        "probabilities": probs_dict,
        "bloch_vectors": bloch_vectors  # Bloch sphere coordinates for each qubit
    }