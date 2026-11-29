# Module 007: Plot Inventory

## Overview
Manage individual plot/unit inventory within projects. Includes plot creation, status management, pricing, attributes, and availability tracking.

## Scope
- Plot CRUD within projects
- Plot status lifecycle (Available → Reserved → Booked → Sold)
- Plot attributes (corner, facing, category, custom fields)
- Bulk plot import (CSV/Excel)
- Plot availability calendar (reservation expiry)

## Functional Requirements

### FR-001: Plot CRUD
- Create: Plot number, block, sector, size, unit, price, category
- Read: List (paginated, filtered by status/block/sector), Detail
- Update: Price, status, attributes, reservation
- Delete: Soft delete (only if Available)

### FR-002: Plot Status Lifecycle
- Available: Listed for sale
- Reserved: Temporary hold (configurable expiry, default 48h)
- Booked: Booking amount paid, agreement pending
- Sold: Full payment, transfer complete
- Under Dispute: Legal hold, hidden from public

### FR-003: Plot Attributes
- Corner plot (boolean, premium pricing)
- Facing: North, South, East, West, North-East, etc.
- Category: Residential, Commercial, Amenity, Park
- Custom attributes (JSON): floor, view, roadWidth, etc.
- Size units: Marla, Kanal, SqFt, SqYd (conversion helpers)

### FR-004: Bulk Import
- CSV/Excel template download
- Validation: Required fields, duplicates, size/price ranges
- Preview before commit
- Rollback on error
- Import log with success/failure count

### FR-005: Availability & Reservation
- Real-time availability count per project/block
- Reservation: Create with expiry, auto-release via cron
- Waitlist: Notify when plot becomes available
- Block-level availability heatmap

## Non-Functional Requirements

### NFR-001: Data Integrity
- Unique plot number per project
- Price stored as Decimal (PKR)
- Size stored as Decimal with unit
- Status transitions validated
- Reservation expiry enforced by background job

### NFR-002: Performance
- Plot list: Virtualized table for 10k+ rows
- Filters: Debounced, server-side
- Heatmap: Precomputed, cached
- Bulk import: Chunked processing (100 rows/batch)

### NFR-003: User Experience
- Inline editing in table
- Keyboard shortcuts (navigate, edit, save)
- Drag-drop reorder blocks/sectors
- Undo for status changes (5 sec toast)

## Acceptance Criteria
- [ ] Plot CRUD with all attributes
- [ ] Status transitions enforced with audit
- [ ] Bulk import 1000 plots < 30s
- [ ] Reservation auto-expiry works
- [ ] Availability counts accurate
- [ ] Heatmap renders < 1s
- [ ] Size/price formatting Pakistani standards
- [ ] All operations audited
- [ ] Tests pass