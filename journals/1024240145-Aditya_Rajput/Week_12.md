# Week_12 — Mathematical Modeling: Pearson Correlation Core & Diurnal Profiler

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Aditya Rajput (Roll No: 1024240145)  
**Role:** Backend Architecture, Analytics Engine & DevOps Lead  
**Week:** 19-Oct-2026 to 25-Oct-2026  

---

## 1. Work Completed

- Implemented vectorized Pearson product-moment correlation engine (`code/analytics/correlations.py`) using NumPy.
- Formulated zero-variance interception logic: safely returns $r = 0.000$ when trigger or severity has zero variance (prevents DivisionByZero).
- Engineered diurnal temporal profiler partitioning 24-hour timestamps into Morning (06-12), Afternoon (12-17), Evening (17-22), and Night (22-06).
- Authored 5 unit tests in `code/tests/test_analytics.py` verifying perfect positive ($r=1.0$), perfect negative ($r=-1.0$), and constant series.

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 12, architectural choices were prioritized around high performance, defensive input boundary enforcement, and deterministic reproducibility.
- **Key Decisions:** Applied Clean Architecture principles to decouple the storage layer from the presentation layer, ensured all mathematical computations (Pearson correlation, diurnal aggregations) utilize vectorized NumPy execution, and containerized the entire runtime with Docker Compose.

## 3. Team Collaboration

Validated mathematical correlation metrics against synthetic ground truth with Prabhkirat, achieving absolute error $< 0.01$.

## 4. Key Artifacts & Deliverables

- Code, diagrams, or documentation produced during this week are tracked under version control on branch `main`.
- Continuous automated tests run via `python3 main.py test` or `pytest code/tests/ -v`.
