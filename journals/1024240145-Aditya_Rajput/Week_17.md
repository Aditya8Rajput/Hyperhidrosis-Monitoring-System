# Week_17 — Containerized Deployment (Docker/Compose), Final Report & Final Presentation

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Aditya Rajput (Roll No: 1024240145)  
**Role:** Backend Architecture, Analytics Engine & DevOps Lead  
**Week:** 23-Nov-2026 to 29-Nov-2026  

---

## 1. Work Completed

- Engineered production `Dockerfile` and `compose.yaml` orchestrating dual services: Streamlit UI (port 8501) and FastAPI backend (port 8000).
- Added Docker targets to `Makefile` (`docker-build`, `docker-up`, `docker-down`) and updated `main.py` with `docker` command.
- Authored and formatted the Final Project Presentation covering the 5 required sections in exact order (Introduction, Background, Problem Statement, Solution, Results) in both PDF and PPTX.
- Authored Section 4 (System Architecture) and Section 6 (Implementation) of Final Project Report in LaTeX.

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 17, architectural choices were prioritized around high performance, defensive input boundary enforcement, and deterministic reproducibility.
- **Key Decisions:** Applied Clean Architecture principles to decouple the storage layer from the presentation layer, ensured all mathematical computations (Pearson correlation, diurnal aggregations) utilize vectorized NumPy execution, and containerized the entire runtime with Docker Compose.

## 3. Team Collaboration

Collaborated with Prabhkirat to compile the 10-page Final Project Report PDF with ReportLab, embedding all 8 UML diagrams and test case tables.

## 4. Key Artifacts & Deliverables

- Code, diagrams, or documentation produced during this week are tracked under version control on branch `main`.
- Continuous automated tests run via `python3 main.py test` or `pytest code/tests/ -v`.
