# Week_15 — Quality Assurance: 19 Formal Test Cases & Comprehensive Pytest Matrix

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Aditya Rajput (Roll No: 1024240145)  
**Role:** Backend Architecture, Analytics Engine & DevOps Lead  
**Week:** 09-Nov-2026 to 15-Nov-2026  

---

## 1. Work Completed

- Formulated formal 19-test case verification matrix adhering to IEEE 829 Software Test Documentation standard.
- Implemented Boundary Value Analysis (BVA) test cases: lower bounds (HDSS=1, stress=1, temp=15), upper bounds (HDSS=4, stress=10, temp=45).
- Implemented out-of-bounds rejection test cases: HDSS=0, HDSS=5, negative temperature ($-5^\circ$C), extreme temperature ($55^\circ$C).
- Implemented non-functional security test verifying parameterized SQL query resilience against injection attacks.

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 15, architectural choices were prioritized around high performance, defensive input boundary enforcement, and deterministic reproducibility.
- **Key Decisions:** Applied Clean Architecture principles to decouple the storage layer from the presentation layer, ensured all mathematical computations (Pearson correlation, diurnal aggregations) utilize vectorized NumPy execution, and containerized the entire runtime with Docker Compose.

## 3. Team Collaboration

Executed full automated test suite with Prabhkirat, verifying 100% pass rate (15/15 Pytest suites, 19/19 formal test cases).

## 4. Key Artifacts & Deliverables

- Code, diagrams, or documentation produced during this week are tracked under version control on branch `main`.
- Continuous automated tests run via `python3 main.py test` or `pytest code/tests/ -v`.
