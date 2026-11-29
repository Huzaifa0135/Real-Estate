# Module 016: Due Diligence Hub

## Overview
Centralized due diligence workspace for investors and organizations. Aggregates verification status, legal documents, risk factors, and provides structured due diligence reports.

## Scope
- Project due diligence scorecard
- Document checklist per project type
- Risk factor assessment
- Legal opinion integration
- Due diligence report generation
- Investor-facing due diligence portal

## Functional Requirements

### FR-001: Due Diligence Scorecard
- Per Project: Overall Score (0-100), Category Scores
- Categories: Legal (30%), Financial (25%), Operational (25%), Market (20%)
- Sub-metrics with pass/fail/warning
- Visual: Gauge chart, Category breakdown bars
- Trend: Score history (monthly snapshots)

### FR-002: Document Checklist
- Dynamic per Project Type (Residential/Commercial/Mixed)
- Required vs Optional documents
- Status: Missing, Submitted, Verified, Expired
- Auto-check: Linked documents from Document Register
- Manual override: Staff can mark satisfied
- Progress: Completion % per category

### FR-003: Risk Factor Assessment
- Predefined risk factors (20+):
  - Legal: Title clarity, Litigation, Encumbrances, Regulatory approvals
  - Financial: Developer track record, Funding status, Price justification
  - Operational: Construction progress, Possession timeline, Amenities delivery
  - Market: Location growth, Comparable prices, Demand indicators
- Scoring: Low/Medium/High with evidence notes
- Custom factors: Organization can add
- Weighted aggregation to category scores

### FR-004: Legal Opinion Integration
- Upload legal opinion PDF
- Structured extraction: Key findings, Conditions, Recommendations
- Link to specific risk factors
- Version control: Multiple opinions over time
- Verified by: Lawyer name, Bar council number, Date

### FR-005: Due Diligence Report
- Generate: PDF (branded), Excel (data)
- Sections: Executive Summary, Scorecard, Checklist, Risk Factors, Legal Opinions, Appendices
- Investor-facing: Public summary (score + key risks)
- Organization-facing: Full detail
- Scheduled: Auto-generate monthly for active projects
- Digital signature: Hash on blockchain (future)

### FR-006: Investor Portal
- Route: `/due-diligence/[projectSlug]`
- Public: Score, Top 5 risks, Verification badges
- Authenticated Investor: Full report download, Save to comparison
- Organization Staff: Edit mode, Manage factors, Generate report

## Non-Functional Requirements

### NFR-001: Data Integrity
- Score calculations deterministic (versioned formula)
- Checklist linked to Document Register (referential integrity)
- Risk factor changes audited with user, old/new values

### NFR-002: Performance
- Scorecard loads < 500ms (cached aggregates)
- Report generation < 10s (async, notify on complete)
- Portal: ISR for public view

### NFR-003: Compliance
- Legal opinion storage: Encrypted, access logged
- Report retention: 7 years
- GDPR: Investor access logs exportable

## Acceptance Criteria
- [ ] Scorecard calculates correctly
- [ ] Checklist auto-syncs with Document Register
- [ ] Risk factors editable with audit
- [ ] Legal opinions upload and link
- [ ] Reports generate (PDF/Excel)
- [ ] Investor portal shows correct access levels
- [ ] All changes audited
- [ ] Tests pass