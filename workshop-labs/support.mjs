export function urgentCount(tickets) {
  return tickets.filter((ticket) => ticket.severity === "urgent").length;
}
