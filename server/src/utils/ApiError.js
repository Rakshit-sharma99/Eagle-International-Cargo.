export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const Errors = {
  invalidTrackingNumber: () =>
    new ApiError(400, 'INVALID_TRACKING_NUMBER', 'Enter a valid tracking number: letters and digits only, 4 to 30 characters.'),
  unknownCarrier: () => new ApiError(400, 'UNKNOWN_CARRIER', 'Choose a carrier from the list.'),
  notFound: (awb) =>
    new ApiError(404, 'SHIPMENT_NOT_FOUND', `No shipment found for ${awb}. Check the number on your receipt and try again.`),
  carrierUnavailable: (name, timeout = false) =>
    new ApiError(
      timeout ? 504 : 502,
      'CARRIER_UNAVAILABLE',
      `${name} tracking is not responding right now. Try again in a few minutes.`,
    ),
};
