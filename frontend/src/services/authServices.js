import API from "../utils/api";

export const registerUser = async (userData) => {
  const response = await API.post("/auth/register", userData);
  return response.data;
};

export const verifyOtp = async ({ email, otp }) => {
  const response = await API.post("/auth/verify-otp", { email, otp });
  return response.data;
};

export const resendOtp = async (email) => {
  const response = await API.post("/auth/resend-otp", { email });
  return response.data;
};

export const googleLogin = async (credential) => {
  const response = await API.post("/auth/google", { credential });
  return response.data;
};

export const loginUser = async (userData) => {
  const response = await API.post("/auth/login", userData);
  return response.data;
};

export const forgotPasswordOtp = async (email) => {
  const response = await API.post("/auth/forgot-password", { email });
  return response.data;
};

export const resetPasswordOtp = async ({ email, otp, newPassword }) => {
  const response = await API.post("/auth/reset-password", {
    email,
    otp,
    newPassword,
  });
  return response.data;
};

export const getUserProfile = async (token) => {
  const response = await API.get("/auth/profile", {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return response.data;
};

export const deleteMyAccount = async () => {
  const response = await API.delete("/auth/account");
  return response.data;
};
