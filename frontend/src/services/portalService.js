import api from "./api";

export const propertyService = {
  browse: async (params = {}) => {
    const { data } = await api.get("/properties", { params });
    return data;
  },
  getManage: async (params = {}) => {
    const { data } = await api.get("/properties/manage", { params });
    return data.properties;
  },
  getById: async (id) => {
    const { data } = await api.get(`/properties/${id}`);
    return data.property;
  },
  create: async (payload) => {
    const { data } = await api.post("/properties", payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/properties/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/properties/${id}`);
    return data;
  },
  review: async (id, status, rejectionReason = "") => {
    const { data } = await api.patch(`/properties/${id}/review`, { status, rejectionReason });
    return data;
  },
  updateAvailability: async (id, availability) => {
    const { data } = await api.patch(`/properties/${id}/availability`, { availability });
    return data;
  },
};

export const userService = {
  list: async (params = {}) => {
    const { data } = await api.get("/users", { params });
    return data.users;
  },
  create: async (payload) => {
    const { data } = await api.post("/users", payload);
    return data;
  },
  listAgents: async () => {
    const { data } = await api.get("/users/agents");
    return data.agents;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/users/${id}`, payload);
    return data;
  },
  toggleStatus: async (id, isActive) => {
    const { data } = await api.patch(`/users/${id}/status`, { isActive });
    return data;
  },
  getSaved: async () => {
    const { data } = await api.get("/users/saved");
    return data.savedProperties;
  },
  toggleSaved: async (propertyId) => {
    const { data } = await api.post(`/users/saved/${propertyId}`);
    return data;
  },
};

export const assignmentService = {
  list: async () => {
    const { data } = await api.get("/assignments");
    return data.assignments;
  },
  assign: async (propertyId, agentId) => {
    const { data } = await api.post("/assignments", { propertyId, agentId });
    return data;
  },
};

export const inquiryService = {
  list: async (params = {}) => {
    const { data } = await api.get("/inquiries", { params });
    return data.inquiries;
  },
  create: async (propertyId, message) => {
    const { data } = await api.post("/inquiries", { propertyId, message });
    return data;
  },
  updateStatus: async (id, payload) => {
    const { data } = await api.patch(`/inquiries/${id}/status`, payload);
    return data;
  },
};

export const visitService = {
  list: async (params = {}) => {
    const { data } = await api.get("/visits", { params });
    return data.visits;
  },
  create: async (payload) => {
    const { data } = await api.post("/visits", payload);
    return data;
  },
  updateStatus: async (id, payload) => {
    const { data } = await api.patch(`/visits/${id}/status`, payload);
    return data;
  },
};

export const statsService = {
  getAdminStats: async () => {
    const { data } = await api.get("/stats/admin");
    return data;
  },
  getDashboardStats: async () => {
    const { data } = await api.get("/stats/dashboard");
    return data;
  },
};

export const reviewService = {
  getByProperty: async (propertyId) => {
    const { data } = await api.get(`/reviews/${propertyId}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post("/reviews", payload);
    return data;
  },
};
