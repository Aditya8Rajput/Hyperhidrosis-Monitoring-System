# Week_12 — Mathematical Modeling: Pearson Correlation Core & Diurnal Profiler

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Prabhkirat Kaur (Roll No: 1024240024)  
**Role:** Clinical Requirements, UI/UX, QA & Documentation Lead  
**Week:** 19-Oct-2026 to 25-Oct-2026  

---

## 1. Work Completed

- Developed diurnal distribution visualization in Streamlit featuring radial bar charts and time-of-day peak indicators.
- Added treatment efficacy tracker computing pre- vs. post-intervention HDSS deltas (mean reduction $\Delta_{	ext{HDSS}} = -1.2$).
- Authored mathematical documentation for Pearson correlation and diurnal profile equations in LaTeX.
- Expanded synthetic dataset generator to support variable patient cohorts and longitudinal drift scenarios.

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 12, focus centered on clinical usability, defensive validation guarantees, ReportLab PDF formatting, and test-driven quality assurance.
- **Key Decisions:** Enforced strict boundaries on all patient inputs (HDSS 1-4, stress 1-10, temperature 10-50 C), engineered deterministic vector PDF rendering to provide doctor-ready consultation dossiers, and authored exhaustive IEEE 829 test cases ensuring 100% test pass rates.

## 3. Team Collaboration

Verified that diurnal calculations properly handle daylight savings and cross-midnight nocturnal episodes.

## 4. Key Artifacts & Deliverables

- Detailed documentation, LaTeX reports, and UML diagrams are maintained under `docs/`, `project-proposal/`, and `project-report-final/`.
- Automated test validation verified via Pytest (`15/15 passed`, `19/19 formal test cases`).
