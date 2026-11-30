# Week_16 — The 8 UML Diagrams Formalization & Standalone Gantt Chart

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Prabhkirat Kaur (Roll No: 1024240024)  
**Role:** Clinical Requirements, UI/UX, QA & Documentation Lead  
**Week:** 16-Nov-2026 to 22-Nov-2026  

---

## 1. Work Completed

- Generated high-resolution PNG, vector SVG, and README markdown for: Use Case Diagram, Activity Diagram, Class Diagram, Sequence Diagram, and State Machine Diagram.
- Structured dedicated directories: `docs/use-case-diagram/`, `docs/activity-diagram/`, `docs/class-diagram/`, `docs/sequence-diagram/`, and `docs/state-machine-diagram/`.
- Created `docs/Gantt Chart/` folder containing `Gantt_Chart.pdf` and WBS phase tables.
- Updated `mkdocs.yml` navigation structure to prominently feature all 8 UML diagrams, Gantt chart, and test cases.

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 16, focus centered on clinical usability, defensive validation guarantees, ReportLab PDF formatting, and test-driven quality assurance.
- **Key Decisions:** Enforced strict boundaries on all patient inputs (HDSS 1-4, stress 1-10, temperature 10-50 C), engineered deterministic vector PDF rendering to provide doctor-ready consultation dossiers, and authored exhaustive IEEE 829 test cases ensuring 100% test pass rates.

## 3. Team Collaboration

Conducted comprehensive visual review of all architectural diagrams, verifying clarity, notation compliance, and typography.

## 4. Key Artifacts & Deliverables

- Detailed documentation, LaTeX reports, and UML diagrams are maintained under `docs/`, `project-proposal/`, and `project-report-final/`.
- Automated test validation verified via Pytest (`15/15 passed`, `19/19 formal test cases`).
