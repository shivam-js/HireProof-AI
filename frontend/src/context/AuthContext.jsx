import { useEffect, useState } from "react";
import {
  loginUser,
  registerUser,
  verifyOtp,
  googleLogin,
  getUserProfile,
} from "../services/authServices";
import { AuthContext } from "./authContextInstance";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem("hireproofToken"));

  const setSession = (data) => {
    if (data?.token) {
      localStorage.setItem("hireproofToken", data.token);
      setToken(data.token);
      setUser(data.user);
    }
  };

  const register = async (userData) => {
    const data = await registerUser(userData);
    if (data?.token) {
      setSession(data);
    }
    return data;
  };

  const verifyEmailOtp = async ({ email, otp }) => {
    const data = await verifyOtp({ email, otp });
    setSession(data);
    return data;
  };

  const googleSignIn = async (credential) => {
    const data = await googleLogin(credential);
    setSession(data);
    return data;
  };

  const login = async (userData) => {
    const data = await loginUser(userData);
    setSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("hireproofToken");
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        if (!token) {
          setLoading(false);
          return;
        }
        const userData = await getUserProfile(token);
        setUser(userData.user);
      } catch (error) {
        console.error("Session restore failed:", error);
        localStorage.removeItem("hireproofToken");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token),
    loading,
    register,
    verifyEmailOtp,
    googleSignIn,
    login,
    logout,
    setSession,
    getUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
