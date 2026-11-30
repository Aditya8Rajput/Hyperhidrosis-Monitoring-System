# Week_14 — Web Frontend Development & Client-Server Integration

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Aditya Rajput (Roll No: 1024240145)  
**Role:** Backend Architecture, Analytics Engine & DevOps Lead  
**Week:** 02-Nov-2026 to 08-Nov-2026  

---

## 1. Work Completed

- Configured React 18 single-page application scaffold using Vite and TypeScript in `frontend/`.
- Built API service client using Axios for asynchronous communication with the FastAPI backend.
- Implemented state management and optimistic UI updates for episode logging forms.
- Configured Tailwind CSS utility styling for clean, accessible medical UI aesthetics.

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 14, architectural choices were prioritized around high performance, defensive input boundary enforcement, and deterministic reproducibility.
- **Key Decisions:** Applied Clean Architecture principles to decouple the storage layer from the presentation layer, ensured all mathematical computations (Pearson correlation, diurnal aggregations) utilize vectorized NumPy execution, and containerized the entire runtime with Docker Compose.

## 3. Team Collaboration

Tested frontend-to-backend data flows with Prabhkirat, ensuring form validation matches Pydantic backend constraints.

## 4. Key Artifacts & Deliverables

- Code, diagrams, or documentation produced during this week are tracked under version control on branch `main`.
- Continuous automated tests run via `python3 main.py test` or `pytest code/tests/ -v`.
