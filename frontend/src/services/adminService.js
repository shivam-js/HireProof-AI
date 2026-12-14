import api from "../utils/api";

export const getAdminOverview = async () => {
  const res = await api.get("/admin/overview");
  return res.data;
};

export const getAdminUsers = async () => {
  const res = await api.get("/admin/users");
  return res.data;
};

export const updateAdminUser = async (userId, payload) => {
  const res = await api.patch(`/admin/users/${userId}`, payload);
  return res.data;
};

export const deleteAdminUser = async (userId) => {
  const res = await api.delete(`/admin/users/${userId}`);
  return res.data;
};

export const getAdminJobs = async () => {
  const res = await api.get("/admin/jobs");
  return res.data;
};

export const deleteAdminJob = async (jobId) => {
  const res = await api.delete(`/admin/jobs/${jobId}`);
  return res.data;
};

export const getAdminCandidates = async () => {
  const res = await api.get("/admin/candidates");
  return res.data;
};

export const deleteAdminCandidate = async (candidateId) => {
  const res = await api.delete(`/admin/candidates/${candidateId}`);
  return res.data;
};

export const updateAdminAiConfig = async (payload) => {
  const res = await api.patch("/admin/config", payload);
  return res.data;
};
