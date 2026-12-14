import api from "../utils/api";

export const getJobs = async () => {
  const response = await api.get("/jobs");
  return response.data;
};

export const getJobById = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}`);
  return response.data;
};

export const createJob = async (payload) => {
  const response = await api.post("/jobs", payload);
  return response.data;
};

export const updateJob = async (jobId, payload) => {
  const response = await api.put(`/jobs/${jobId}`, payload);
  return response.data;
};

export const deleteJob = async (jobId) => {
  const response = await api.delete(`/jobs/${jobId}`);
  return response.data;
};

export const previewJobRubric = async (payload) => {
  const response = await api.post("/jobs/generate-rubric", payload);
  return response.data;
};

export const parseJobDescriptionFile = async (formData) => {
  const response = await api.post("/jobs/parse-jd", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const rediscoverJobCandidates = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}/rediscover`);
  return response.data;
};

export const assignCandidateToJob = async (jobId, payload) => {
  const response = await api.post(`/jobs/${jobId}/assign-candidate`, payload);
  return response.data;
};
