# Week_15 — Quality Assurance: 19 Formal Test Cases & Comprehensive Pytest Matrix

**Project:** HyperTrack — Hyperhidrosis Monitoring and Management System  
**Author:** Prabhkirat Kaur (Roll No: 1024240024)  
**Role:** Clinical Requirements, UI/UX, QA & Documentation Lead  
**Week:** 09-Nov-2026 to 15-Nov-2026  

---

## 1. Work Completed

- Compiled standalone publication-quality PDF deliverable `docs/Test_Cases.pdf` using ReportLab.
- Documented test case matrix covering Unit Tests (UT), Boundary Value Analysis (BVA), Integration Tests (IT), System Tests (ST), and NFT.
- Authored `docs/testing.md` and `docs/test-cases/README.md` providing execution commands and expected outputs.
- Verified test suite execution within GitHub Actions CI pipeline on push and pull-request events.

## 2. Technical Decisions & Architectural Rationale

- **Engineering Context:** In Week 15, focus centered on clinical usability, defensive validation guarantees, ReportLab PDF formatting, and test-driven quality assurance.
- **Key Decisions:** Enforced strict boundaries on all patient inputs (HDSS 1-4, stress 1-10, temperature 10-50 C), engineered deterministic vector PDF rendering to provide doctor-ready consultation dossiers, and authored exhaustive IEEE 829 test cases ensuring 100% test pass rates.

## 3. Team Collaboration

Benchmarked performance tests, confirming analytics calculation over 180 records completes in 8.7 ms ($< 50$ ms NFR requirement).

## 4. Key Artifacts & Deliverables

- Detailed documentation, LaTeX reports, and UML diagrams are maintained under `docs/`, `project-proposal/`, and `project-report-final/`.
- Automated test validation verified via Pytest (`15/15 passed`, `19/19 formal test cases`).
