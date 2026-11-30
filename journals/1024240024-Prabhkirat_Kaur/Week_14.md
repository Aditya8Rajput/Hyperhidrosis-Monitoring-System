# Week_14 — Web Frontend Development & Client-Server Integration

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Prabhkirat Kaur (Roll No: 1024240024)  
**Role:** Clinical Requirements, UI/UX, QA & Documentation Lead  
**Week:** 02-Nov-2026 to 08-Nov-2026  

---

## 1. Work Completed

- Designed mobile-first responsive episode entry form featuring touch-friendly HDSS radio selectors and body map toggles.
- Implemented client-side input validation preventing submission of empty or out-of-range scalars before network transmission.
- Created visual trigger correlation summary cards and interactive history tables in the React dashboard.
- Conducted cross-browser usability testing on Chrome, Safari, Firefox, and mobile viewports.

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 14, focus centered on clinical usability, defensive validation guarantees, ReportLab PDF formatting, and test-driven quality assurance.
- **Key Decisions:** Enforced strict boundaries on all patient inputs (HDSS 1-4, stress 1-10, temperature 10-50 C), engineered deterministic vector PDF rendering to provide doctor-ready consultation dossiers, and authored exhaustive IEEE 829 test cases ensuring 100% test pass rates.

## 3. Team Collaboration

Refined UI typography and contrast ratios to meet WCAG 2.1 AA accessibility guidelines for clinical interfaces.

## 4. Key Artifacts & Deliverables

- Detailed documentation, LaTeX reports, and UML diagrams are maintained under `docs/`, `project-proposal/`, and `project-report-final/`.
- Automated test validation verified via Pytest (`15/15 passed`, `19/19 formal test cases`).
