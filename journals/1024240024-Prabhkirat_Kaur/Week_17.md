# Week_17 — Containerized Deployment (Docker/Compose), Final Report & Final Presentation

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Prabhkirat Kaur (Roll No: 1024240024)  
**Role:** Clinical Requirements, UI/UX, QA & Documentation Lead  
**Week:** 23-Nov-2026 to 29-Nov-2026  

---

## 1. Work Completed

- Authored Section 1 (Clinical Introduction), Section 2 (Literature Review), Section 3 (Requirements), and Section 5 (Dedicated SE Section) of Final Report.
- Constructed `build_final_report_pdf.py` generating `project-report-final/HyperTrack_Final_Report.pdf` and mirrored to `main.pdf`.
- Authored comprehensive evaluation banner and 10-deliverable checklist in root `README.md`.
- Updated `main.py check` diagnostic tool verifying 100% readiness across all 10 project deliverables.

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 17, focus centered on clinical usability, defensive validation guarantees, ReportLab PDF formatting, and test-driven quality assurance.
- **Key Decisions:** Enforced strict boundaries on all patient inputs (HDSS 1-4, stress 1-10, temperature 10-50 C), engineered deterministic vector PDF rendering to provide doctor-ready consultation dossiers, and authored exhaustive IEEE 829 test cases ensuring 100% test pass rates.

## 3. Team Collaboration

Performed end-to-end dry-run of containerized deployment (`docker compose up -d`) and verified all documentation links.

## 4. Key Artifacts & Deliverables

- Detailed documentation, LaTeX reports, and UML diagrams are maintained under `docs/`, `project-proposal/`, and `project-report-final/`.
- Automated test validation verified via Pytest (`15/15 passed`, `19/19 formal test cases`).
