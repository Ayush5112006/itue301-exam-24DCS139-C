export function calculateParcelCharge(weightKg, serviceType) {
  const standardCharge = 50 + (20 * weightKg);
  return Math.round(serviceType === "express" ? standardCharge * 1.5 : standardCharge);
}
