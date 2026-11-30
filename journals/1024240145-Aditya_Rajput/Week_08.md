# Week_08 — Defensive Ingestion Engine & Strict Boundary Enforcement

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Aditya Rajput (Roll No: 1024240145)  
**Role:** Backend Architecture, Analytics Engine & DevOps Lead  
**Week:** 21-Sep-2026 to 27-Sep-2026  

---

## 1. Work Completed

- Implemented defensive input validation engine (`code/ingestion/validator.py`) enforcing strict type and range constraints.
- Enforced boundary checks: HDSS $\in [1, 4]$, Perceived Stress $\in [1, 10]$, Temperature $\in [10.0, 50.0]^\circ$C, Caffeine $\ge 0$ mg.
- Configured custom exception hierarchies (`ValidationError`, `RangeBoundaryError`, `MalformedTimestampError`).
- Wrote batch CSV parsing utility with automated dirty-row isolation and error logging.

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 08, architectural choices were prioritized around high performance, defensive input boundary enforcement, and deterministic reproducibility.
- **Key Decisions:** Applied Clean Architecture principles to decouple the storage layer from the presentation layer, ensured all mathematical computations (Pearson correlation, diurnal aggregations) utilize vectorized NumPy execution, and containerized the entire runtime with Docker Compose.

## 3. Team Collaboration

Partnered with Prabhkirat to test boundary condition test vectors (e.g., HDSS=0, HDSS=5, negative temperature, non-numeric strings).

## 4. Key Artifacts & Deliverables

- Code, diagrams, or documentation produced during this week are tracked under version control on branch `main`.
- Continuous automated tests run via `python3 main.py test` or `pytest code/tests/ -v`.
