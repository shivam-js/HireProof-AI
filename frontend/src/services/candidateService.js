import api from "../utils/api";

export const uploadCandidateResume = async (formData) => {
  const response = await api.post("/candidates/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const getAllCandidates = async (params = {}) => {
  const response = await api.get("/candidates", { params });
  return response.data;
};

export const searchCandidates = async (payload) => {
  const response = await api.post("/candidates/search", payload);
  return response.data;
};

export const updateCandidateStatus = async (candidateId, recruitmentStatus) => {
  const response = await api.put(`/candidates/${candidateId}/status`, {
    recruitmentStatus,
  });
  return response.data;
};

export const updateRecruiterNotes = async (candidateId, recruiterNotes) => {
  const response = await api.put(`/candidates/${candidateId}/notes`, {
    recruiterNotes,
  });
  return response.data;
};

export const shortlistCandidate = async (candidateId) => {
  const response = await api.patch(`/candidates/${candidateId}/shortlist`);
  return response.data;
};

export const sendShortlistEmail = async (candidateId, payload = {}) => {
  const response = await api.post(`/candidates/${candidateId}/send-email`, payload);
  return response.data;
};

export const deleteCandidate = async (candidateId) => {
  const response = await api.delete(`/candidates/${candidateId}`);
  return response.data;
};
