export const cleanText = (value, maxLength = 500) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

export const requireArray = (value, { min = 0, max = 20 } = {}) =>
  Array.isArray(value) ? value.slice(0, max).filter(Boolean) : min > 0 ? null : [];

export const isValidSeat = (seat) => /^[A-J](?:[1-9])$/.test(seat);

export const safeError = (res, error, fallback = "Request failed") => {
  console.error(fallback, error);
  const status = error?.status || (error?.code === "P2025" ? 404 : 500);
  return res.status(status).json({ success: false, message: status === 500 ? fallback : error.message });
};
