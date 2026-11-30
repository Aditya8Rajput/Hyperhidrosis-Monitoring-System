# Week_09 — Prototype Development: Streamlit UI & ReportLab Clinical PDF Generator

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Aditya Rajput (Roll No: 1024240145)  
**Role:** Backend Architecture, Analytics Engine & DevOps Lead  
**Week:** 28-Sep-2026 to 04-Oct-2026  

---

## 1. Work Completed

- Built initial Streamlit clinical dashboard (`code/ui/app.py`) featuring patient KPI cards and temporal trend charts.
- Integrated Plotly interactive line charts overlaying HDSS severity scores with ambient temperature and stress levels.
- Constructed preliminary trigger correlation calculation module linking UI sliders to statistical metrics.
- Created Makefile developer commands (`make install`, `make seed`, `make test`, `make run`, `make report`).

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 09, architectural choices were prioritized around high performance, defensive input boundary enforcement, and deterministic reproducibility.
- **Key Decisions:** Applied Clean Architecture principles to decouple the storage layer from the presentation layer, ensured all mathematical computations (Pearson correlation, diurnal aggregations) utilize vectorized NumPy execution, and containerized the entire runtime with Docker Compose.

## 3. Team Collaboration

Collaborated with Prabhkirat on ReportLab PDF layout standards to match professional clinical appointment dossier requirements.

## 4. Key Artifacts & Deliverables

- Code, diagrams, or documentation produced during this week are tracked under version control on branch `main`.
- Continuous automated tests run via `python3 main.py test` or `pytest code/tests/ -v`.
