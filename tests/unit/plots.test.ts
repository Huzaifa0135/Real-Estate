import { describe, it, expect } from "vitest";
import {
  marlaToSqFt,
  kanalToSqFt,
  isValidPlotTransition,
  calculatePlotPrice,
} from "@/lib/services/plots";

describe("Plot Service Utilities", () => {
  describe("marlaToSqFt", () => {
    it("should convert 1 marla to 272.25 sq ft", () => {
      expect(marlaToSqFt(1)).toBe(272.25);
    });

    it("should convert 5 marla to 1361.25 sq ft", () => {
      expect(marlaToSqFt(5)).toBe(1361.25);
    });

    it("should convert fractional marla (3.5) correctly", () => {
      expect(marlaToSqFt(3.5)).toBe(952.875);
    });

    it("should return 0 for 0 marla", () => {
      expect(marlaToSqFt(0)).toBe(0);
    });
  });

  describe("kanalToSqFt", () => {
    it("should convert 1 kanal to 5445 sq ft", () => {
      expect(kanalToSqFt(1)).toBe(5445);
    });

    it("should convert 2 kanal to 10890 sq ft", () => {
      expect(kanalToSqFt(2)).toBe(10890);
    });

    it("should be consistent with marla conversion (1 kanal = 20 marla)", () => {
      expect(kanalToSqFt(1)).toBe(marlaToSqFt(20));
    });

    it("should return 0 for 0 kanal", () => {
      expect(kanalToSqFt(0)).toBe(0);
    });
  });

  describe("isValidPlotTransition (per Module 007 spec)", () => {
    // State machine from spec: AVAILABLE → RESERVED → BOOKED → SOLD | UNDER_DISPUTE

    it("should allow AVAILABLE -> RESERVED", () => {
      expect(isValidPlotTransition("AVAILABLE", "RESERVED")).toBe(true);
    });

    it("should allow AVAILABLE -> HOLD", () => {
      expect(isValidPlotTransition("AVAILABLE", "HOLD")).toBe(true);
    });

    it("should allow RESERVED -> BOOKED", () => {
      expect(isValidPlotTransition("RESERVED", "BOOKED")).toBe(true);
    });

    it("should allow RESERVED -> AVAILABLE (release)", () => {
      expect(isValidPlotTransition("RESERVED", "AVAILABLE")).toBe(true);
    });

    it("should allow BOOKED -> SOLD", () => {
      expect(isValidPlotTransition("BOOKED", "SOLD")).toBe(true);
    });

    it("should allow BOOKED -> UNDER_DISPUTE", () => {
      expect(isValidPlotTransition("BOOKED", "UNDER_DISPUTE")).toBe(true);
    });

    it("should allow HOLD -> AVAILABLE", () => {
      expect(isValidPlotTransition("HOLD", "AVAILABLE")).toBe(true);
    });

    // Invalid transitions (per spec)

    it("should reject RESERVED -> SOLD (must go through BOOKED)", () => {
      expect(isValidPlotTransition("RESERVED", "SOLD")).toBe(false);
    });

    it("should reject AVAILABLE -> SOLD (must go through RESERVED -> BOOKED)", () => {
      expect(isValidPlotTransition("AVAILABLE", "SOLD")).toBe(false);
    });

    it("should reject UNDER_DISPUTE -> AVAILABLE (terminal per spec)", () => {
      expect(isValidPlotTransition("UNDER_DISPUTE", "AVAILABLE")).toBe(false);
    });

    it("should reject SOLD -> AVAILABLE (sold is final)", () => {
      expect(isValidPlotTransition("SOLD", "AVAILABLE")).toBe(false);
    });

    it("should reject SOLD -> RESERVED", () => {
      expect(isValidPlotTransition("SOLD", "RESERVED")).toBe(false);
    });

    it("should reject RESERVED -> HOLD", () => {
      expect(isValidPlotTransition("RESERVED", "HOLD")).toBe(false);
    });

    it("should reject HOLD -> SOLD", () => {
      expect(isValidPlotTransition("HOLD", "SOLD")).toBe(false);
    });

    it("should reject HOLD -> RESERVED", () => {
      expect(isValidPlotTransition("HOLD", "RESERVED")).toBe(false);
    });

    it("should reject same-status transition AVAILABLE -> AVAILABLE", () => {
      expect(isValidPlotTransition("AVAILABLE", "AVAILABLE")).toBe(false);
    });

    it("should reject transitions from an unknown status", () => {
      expect(isValidPlotTransition("UNKNOWN", "AVAILABLE")).toBe(false);
    });
  });

  describe("calculatePlotPrice", () => {
    it("should calculate price for 5 marla at 500,000 per marla", () => {
      expect(calculatePlotPrice(5, 500000)).toBe(2500000);
    });

    it("should calculate price for 1 kanal plot expressed in marla (20 x rate)", () => {
      expect(calculatePlotPrice(20, 400000)).toBe(8000000);
    });

    it("should handle fractional marla (3.5 marla)", () => {
      expect(calculatePlotPrice(3.5, 100000)).toBe(350000);
    });

    it("should return 0 when size is 0", () => {
      expect(calculatePlotPrice(0, 500000)).toBe(0);
    });
  });
});