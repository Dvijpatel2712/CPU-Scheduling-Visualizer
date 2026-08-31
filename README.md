# ⚙ CPU Scheduling Algorithm Visualizer

An **interactive, animated CPU scheduling simulator** built for Operating Systems students. Visualize how FCFS, SJF, SRTF, Priority, and Round Robin algorithms schedule processes — with live Gantt charts, ready queue animations, and real-time performance metrics.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)

## ✨ Features

- **6 Scheduling Algorithms** — FCFS, SJF, SRTF, Priority (Non-Preemptive & Preemptive), Round Robin
- **Animated Simulation** — Step-by-step playback with play/pause/step controls and adjustable speed (0.5x–4x)
- **Live Gantt Chart** — Hand-built SVG chart that grows in real-time during simulation
- **Animated Ready Queue & CPU** — Watch processes enter/exit the queue with Framer Motion animations
- **Real-Time Metrics** — Completion Time, Turnaround, Waiting Time, Response Time, CPU Utilization, Throughput
- **Preset Examples** — Load classic textbook problems with one click
- **Random Generator** — Generate random process sets for experimentation
- **Keyboard Shortcuts** — Space (play/pause), arrows (step), R (reset)
- **Dark Theme** — Clean, polished dark UI with consistent color-coding per process

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/Dvijpatel2712/CPU-Scheduling-Visualizer.git
cd CPU-Scheduling-Visualizer

# Install dependencies
npm install

# Start development server
npm run dev
```

Open **http://localhost:5173** in your browser.

## 🎮 How to Use

1. **Select an algorithm** from the top section
2. **Add processes** manually or load a preset / generate random processes
3. **Click "Run Simulation"** to start
4. **Use playback controls** to step through, play/pause, or scrub the timeline
5. **View metrics** updating live as processes complete

## 📊 Supported Algorithms

| Algorithm | Type | Key Feature |
|-----------|------|-------------|
| **FCFS** | Non-preemptive | First come, first served — simplest scheduling |
| **SJF** | Non-preemptive | Shortest burst time first — optimal avg wait time |
| **SRTF** | Preemptive | Shortest remaining time — preemptive SJF |
| **Priority (NP)** | Non-preemptive | Lower number = higher priority |
| **Priority (P)** | Preemptive | Preempts when higher-priority process arrives |
| **Round Robin** | Preemptive | Time quantum based — configurable quantum size |

## 🏗 Architecture

```
src/
  algorithms/       # Pure TypeScript — no React imports
    types.ts        # Core interfaces (Process, ScheduleEvent, Algorithm, etc.)
    fcfs.ts         # First Come First Served
    sjf.ts          # Shortest Job First
    srtf.ts         # Shortest Remaining Time First
    priority.ts     # Priority Scheduling (both variants)
    roundRobin.ts   # Round Robin
    index.ts        # Algorithm registry
  simulation/
    engine.ts       # Converts algorithm output → steppable snapshots
    useSimulation.ts # React hook for playback controls
  components/       # React UI components
  utils/            # Colors, metrics, validation, presets
```

**Key design decisions:**
- Algorithm logic is **100% pure TypeScript** — no React imports, fully unit-testable
- Single **event timeline** drives both Gantt chart and animation (no sync drift)
- Adding a new algorithm = implement one interface, register in `index.ts`
- All algorithms validated against **textbook examples** (13 test cases)

## 🧪 Testing

All algorithms are validated against hand-computed textbook examples:

```bash
npx vitest run
```

```
✓ FCFS > textbook example: all arrive at time 0
✓ FCFS > staggered arrivals with idle gap
✓ FCFS > single process
✓ SJF > textbook example: staggered arrivals
✓ SJF > all arrive at time 0
✓ SRTF > textbook example
✓ SRTF > no preemption needed
✓ Priority (Non-Preemptive) > textbook example
✓ Priority (Non-Preemptive) > staggered arrivals
✓ Priority (Preemptive) > preempts when higher priority arrives
✓ Round Robin > textbook example: quantum=4
✓ Round Robin > quantum larger than all bursts
✓ Round Robin > quantum=2 with staggered arrivals

Tests: 13 passed (13)
```

## 🛠 Tech Stack

- **React 18** + **TypeScript** — Type-safe component architecture
- **Vite** — Fast dev server and build tool
- **Tailwind CSS 3** — Utility-first styling
- **Framer Motion** — Smooth animations for queue transitions
- **Vitest** — Unit testing for algorithm correctness

## 📝 Tie-Breaking Rules

| Algorithm | Primary Sort | Tie-Breaker |
|-----------|-------------|-------------|
| FCFS | Arrival Time ↑ | Lower PID |
| SJF | Burst Time ↑ | Earlier Arrival → Lower PID |
| SRTF | Remaining Time ↑ | Earlier Arrival → Lower PID |
| Priority | Priority ↑ (lower = higher) | Earlier Arrival → Lower PID |
| Round Robin | FIFO queue order | New arrivals before preempted process |

## 📄 License

MIT
