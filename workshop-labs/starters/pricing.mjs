export function monthlyPrice(seats, pricePerSeat) {
  return (seats - 1) * pricePerSeat;
}
