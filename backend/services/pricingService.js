export const calculatePricing = ({ show, seatCount, userBookingCount = 0, now = new Date() }) => {
  const occupied = Object.keys(show.occupiedSeats || {}).length;
  const occupancy = Math.min(1, occupied / (show.capacity || 90));
  const showDate = new Date(show.showDateTime);
  const hour = showDate.getHours();
  const weekend = [0, 6].includes(showDate.getDay());
  const hoursUntilShow = (showDate - now) / 3_600_000;

  let multiplier = 1;
  const adjustments = [];
  if (weekend) { multiplier += 0.12; adjustments.push({ label: "Weekend demand", percent: 12 }); }
  if (occupancy >= 0.7) { multiplier += 0.15; adjustments.push({ label: "High occupancy", percent: 15 }); }
  if (hour < 15) { multiplier -= 0.1; adjustments.push({ label: "Off-peak", percent: -10 }); }
  if (hoursUntilShow > 0 && hoursUntilShow <= 4 && occupancy < 0.5) { multiplier -= 0.12; adjustments.push({ label: "Last-minute offer", percent: -12 }); }
  if (seatCount >= 4) { multiplier -= 0.08; adjustments.push({ label: "Group offer", percent: -8 }); }
  if (userBookingCount === 0) { multiplier -= 0.1; adjustments.push({ label: "First booking", percent: -10 }); }

  multiplier = Math.max(0.65, multiplier);
  const subtotal = show.showPrice * seatCount;
  const total = Math.round(subtotal * multiplier * 100) / 100;
  return { basePrice: show.showPrice, seatCount, subtotal, total, occupancy: Math.round(occupancy * 100), adjustments };
};
