const ROWS = "ABCDEFGHIJ".split("");
const SEATS_PER_ROW = 9;

const seatScore = (seat, preference = "CENTER") => {
  const row = ROWS.indexOf(seat[0]);
  const column = Number(seat.slice(1)) - 1;
  const centerDistance = Math.abs(row - 5.5) + Math.abs(column - 4);
  const viewScore = 100 - centerDistance * 8;
  const preferenceBonus =
    preference === "BACK" ? row * 2 : preference === "FRONT" ? (9 - row) * 2 : Math.max(0, 12 - centerDistance * 2);
  return Math.round(viewScore + preferenceBonus);
};

export const recommendSeats = ({ occupiedSeats = [], groupSize = 1, preference = "CENTER", budget = null }) => {
  const occupied = new Set(occupiedSeats);
  const candidates = [];

  for (const row of ROWS) {
    for (let start = 1; start <= SEATS_PER_ROW - groupSize + 1; start += 1) {
      const seats = Array.from({ length: groupSize }, (_, index) => `${row}${start + index}`);
      if (seats.some((seat) => occupied.has(seat))) continue;
      const score = seats.reduce((sum, seat) => sum + seatScore(seat, preference), 0) / seats.length;
      const rowIndex = ROWS.indexOf(row);
      const label = rowIndex >= 4 && rowIndex <= 7 && start >= 3 && start + groupSize <= 7
        ? "Best View"
        : rowIndex >= 7 ? "Best Value" : groupSize === 2 ? "Couple Friendly" : groupSize >= 4 ? "Family Friendly" : "Budget Pick";
      candidates.push({ seats, score: Math.round(score), label, withinBudget: budget == null || budget > 0 });
    }
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, 5);
};
