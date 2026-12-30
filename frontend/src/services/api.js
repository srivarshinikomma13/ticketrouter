import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getHealth = async () => {
  const response = await api.get("/health");
  return response.data;
};

export const getTickets = async (params = {}) => {
  const response = await api.get("/api/tickets", { params });
  return response.data;
};

export const createTicket = async (ticket) => {
  const response = await api.post("/api/tickets", ticket);
  return response.data;
};

// Calculate dashboard statistics from the existing tickets endpoint.
export const getDashboardSummary = async () => {
  const data = await getTickets({ limit: 200 });
  const tickets = data.tickets || [];

  return {
    summary: {
      total_tickets: data.count ?? tickets.length,
      open_tickets: tickets.filter(t => t.status === "Open").length,
      in_progress: tickets.filter(t => t.status === "In Progress").length,
      resolved: tickets.filter(t =>
        ["Resolved", "Closed"].includes(t.status)
      ).length,
      needs_review: tickets.filter(t => t.needs_review).length,
    },
    average_resolution_hours: null,
  };
};

export const getQueueReport = async () => {
  const data = await getTickets({ limit: 200 });
  const tickets = data.tickets || [];

  const grouped = {};

  tickets.forEach(ticket => {
    const queue = ticket.assigned_queue || "Unassigned";

    if (!grouped[queue]) {
      grouped[queue] = {
        queue,
        total_tickets: 0,
        open_tickets: 0,
        resolved: 0,
      };
    }

    grouped[queue].total_tickets++;

    if (ticket.status === "Open") {
      grouped[queue].open_tickets++;
    }

    if (["Resolved", "Closed"].includes(ticket.status)) {
      grouped[queue].resolved++;
    }
  });

  return { queues: Object.values(grouped) };
};

export default api;
