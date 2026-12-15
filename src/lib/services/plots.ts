// Size conversions (Marla to Sq. Ft.)
export function marlaToSqFt(marla: number): number {
  return marla * 272.25; // 1 Marla = 272.25 Sq. Ft.
}

export function kanalToSqFt(kanal: number): number {
  return kanal * 5445; // 1 Kanal = 5445 Sq. Ft.
}

// Price calculation
export function calculatePlotPrice(sizeInMarla: number, pricePerMarla: number): number {
  return sizeInMarla * pricePerMarla;
}

// Validate plot status transition (e.g., SOLD cannot go back to AVAILABLE directly)
export function isValidPlotTransition(currentStatus: string, newStatus: string): boolean {
  const validTransitions: Record<string, string[]> = {
    AVAILABLE: ["RESERVED", "SOLD", "HOLD"],
    RESERVED: ["AVAILABLE", "SOLD"],
    HOLD: ["AVAILABLE"],
    SOLD: [], // Sold is final
  };
  return validTransitions[currentStatus]?.includes(newStatus) || false;
}