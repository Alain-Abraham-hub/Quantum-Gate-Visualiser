# Quantum Gate Visualiser

A modern, interactive web application for visualizing and simulating quantum circuits. Built with React and FastAPI, this tool allows users to design quantum circuits using a drag-and-drop interface and see real-time simulation results including statevectors, probabilities, and Bloch sphere visualizations.

## Description

Quantum Gate Visualiser provides an intuitive interface for quantum computing education and experimentation. Users can place quantum gates on a grid-based timeline, configure parametrized gates, and instantly simulate circuits to understand quantum state evolution. The application supports all common single-qubit and two-qubit gates with beautiful visualizations of quantum states on the Bloch sphere.

## Tech Stack

### Backend
- **FastAPI** - Modern Python web framework for building APIs
- **Qiskit** - IBM's quantum computing framework for circuit simulation
- **Python 3.9+** - Runtime environment
- **Uvicorn** - ASGI server for running FastAPI

### Frontend
- **React 18** - UI framework for building interactive interfaces
- **TypeScript** - Type-safe JavaScript for robust code
- **Vite** - Fast build tool and dev server
- **CSS3** - Custom styling with modern gradients and glass-morphism effects

## Requirements

### Backend
- Python 3.9 or higher
- pip (Python package manager)

### Frontend
- Node.js 16+ (tested with v25.2.1)
- npm 8+ (tested with v11.6.2)

## Dependencies

### Backend Dependencies
```
fastapi
uvicorn
qiskit
numpy
pydantic
```

### Frontend Dependencies
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^5.1.1",
    "typescript": "^5.2.2",
    "vite": "^5.4.21"
  }
}
```

## Installation

### Backend Setup
```bash
cd backend
pip install fastapi uvicorn qiskit numpy pydantic
```

### Frontend Setup
```bash
cd frontend
npm install
```

## Running the Application

### Start Backend Server
```bash
cd backend
python main.py
```
The backend API will run on `http://localhost:8000`

### Start Frontend Dev Server
```bash
cd frontend
npm run dev
```
The frontend will run on `http://localhost:5173`

## Features

- **11 Quantum Gates**: Hadamard (H), Pauli-X/Y/Z, Phase (S, T), Rotation (RX, RY, RZ), CNOT, SWAP
- **Parametrized Gates**: RX, RY, RZ gates with custom angle input (θ parameter)
- **Drag-and-Drop Interface**: Intuitive gate placement on quantum circuit grid
- **Real-time Simulation**: Instant results powered by Qiskit
- **Bloch Sphere Visualization**: 3D representation of quantum states for each qubit
- **Formatted Output**: Clear display of statevectors, probabilities, and circuit diagrams
- **Undo Functionality**: Step back through circuit modifications
- **Responsive Design**: Modern dark theme with glass-morphism UI elements

## File Structure

```
Quantum-Gate-Visualiser/
├── LICENSE
├── README.md
├── backend/
│   ├── main.py              # FastAPI server with quantum simulation endpoints
│   └── requirements.txt     # Python dependencies
└── frontend/
    ├── index.html           # HTML entry point
    ├── package.json         # Node.js dependencies and scripts
    ├── vite.config.ts       # Vite build configuration
    └── src/
        ├── main.tsx         # React app entry point
        ├── app.tsx          # Main App component with state management
        ├── styles.css       # Global styles and theme
        └── components/
            ├── gatepallete.tsx    # Draggable gate palette component
            ├── gridtimeline.tsx   # Interactive quantum circuit grid
            └── BlochSphere.tsx    # Bloch sphere visualization component
```

## API Endpoints

### POST `/simulate`
Simulates a quantum circuit and returns results.

**Request Body:**
```json
{
  "nQubits": 2,
  "nCols": 4,
  "grid": [
    [{"gate": "H"}, null, {"gate": "RX", "theta": 1.57}, null],
    [null, {"gate": "X"}, null, {"gate": "CNOT", "control": 0, "target": 1}]
  ]
}
```

**Response:**
```json
{
  "statevector": [...],
  "probabilities": {...},
  "bloch_vectors": [{"x": 0.0, "y": 0.0, "z": 1.0}, ...],
  "circuit": "visual representation"
}
```

## Usage

1. Start both backend and frontend servers
2. Open browser to `http://localhost:5173`
3. Select number of qubits and time steps
4. Drag gates from the palette onto the circuit grid
5. For parametrized gates (RX, RY, RZ), enter the rotation angle
6. Click "Done" to simulate the circuit
7. View results: statevector, probabilities, and Bloch sphere visualizations
8. Use "Undo" to remove the last gate or "Clear Results" to reset output

## License

See LICENSE file for details.

## Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.
