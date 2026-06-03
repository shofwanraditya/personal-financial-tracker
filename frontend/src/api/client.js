const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.append(key, value);
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = data?.detail || "Terjadi kesalahan saat memuat data.";
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  baseUrl: API_BASE_URL,

  getDashboardSummary(month) {
    return request(`/dashboard/summary${buildQuery({ month })}`);
  },

  getDashboardCharts(params) {
    return request(`/dashboard/charts${buildQuery(params)}`);
  },

  getTransactions(params) {
    return request(`/transactions${buildQuery(params)}`);
  },

  createTransaction(payload) {
    return request("/transactions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateTransaction(id, payload) {
    return request(`/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  deleteTransaction(id) {
    return request(`/transactions/${id}`, { method: "DELETE" });
  },

  getBudget(month) {
    return request(`/budget${buildQuery({ month })}`);
  },

  saveBudget(month, payload) {
    return request(`/budget${buildQuery({ month })}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  getBudgetWarnings(month) {
    return request(`/budget/warnings${buildQuery({ month })}`);
  },

  getInsights(month) {
    return request(`/analytics/insights${buildQuery({ month })}`);
  },

  getPrediction(month) {
    return request(`/analytics/prediction${buildQuery({ month })}`);
  },

  csvExportUrl(params) {
    return `${API_BASE_URL}/api/export/transactions.csv${buildQuery(params)}`;
  },

  pdfReportUrl(month) {
    return `${API_BASE_URL}/api/export/report.pdf${buildQuery({ month })}`;
  },
};
