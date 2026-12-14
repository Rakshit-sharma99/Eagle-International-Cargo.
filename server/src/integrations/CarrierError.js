// Thrown by carrier adapters when the carrier itself fails (not when a shipment is missing).
// code: TIMEOUT | UNREACHABLE | HTTP | LAYOUT_CHANGED
export class CarrierError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
