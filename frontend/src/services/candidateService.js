import api from "../utils/api";

export const uploadCandidateResume = async (formData) => {
  const response = await api.post("/candidates/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

/**
 * Stream real-time NDJSON pipeline stage events while uploading a resume.
 */
export const uploadCandidateResumeStream = async (formData, onStage) => {
  const baseURL = api.defaults.baseURL || "http://localhost:5000/api";
  const token = localStorage.getItem("hireproofToken");

  const response = await fetch(`${baseURL}/candidates/upload-stream`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  if (!response.ok || !response.body) {
    throw new Error("Streaming upload failed");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalCandidate = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line);
      if (event.type === "stage") {
        onStage?.(event.stage, event.label);
      } else if (event.type === "complete") {
        finalCandidate = event.candidate;
      } else if (event.type === "error") {
        throw new Error(event.message || "Resume evaluation failed");
      }
    }
  }

  return { success: true, candidate: finalCandidate };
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

export const scheduleInterview = async (candidateId, payload) => {
  const response = await api.post(`/candidates/${candidateId}/schedule-interview`, payload);
  return response.data;
};

export const deleteCandidate = async (candidateId) => {
  const response = await api.delete(`/candidates/${candidateId}`);
  return response.data;
};
