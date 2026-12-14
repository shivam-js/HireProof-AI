import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import AuthInput from "../components/AuthInput";
import AuthButton from "../components/AuthButton";
import {
  forgotPasswordOtp,
  resetPasswordOtp,
} from "../../../services/authServices";
import { validateEmail, validatePassword } from "../utils/authValidation";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSendCode = async (event) => {
    event.preventDefault();
    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await forgotPasswordOtp(email);
      setMessage(res.message || "Reset code sent to your email.");
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reset code.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    const passErr = validatePassword(newPassword);
    if (passErr) {
      setError(passErr);
      return;
    }
    try {
      setLoading(true);
      setError("");
      await resetPasswordOtp({ email, otp, newPassword });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Reset Password"
      subtitle={
        step === 1
          ? "Enter your email to receive a 6-digit recovery code."
          : `Enter the code sent to ${email} and choose a new password.`
      }
    >
      {step === 1 ? (
        <form onSubmit={handleSendCode} className="space-y-5">
          <AuthInput
            label="Email Address"
            type="email"
            name="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            error={error}
          />

          <AuthButton text="Send Recovery Code" loading={loading} />

          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            Remember your password?{" "}
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Back to Login
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={handleReset} className="space-y-4">
          {message && (
            <p className="rounded-xl bg-indigo-500/10 px-3.5 py-2 text-xs font-medium text-indigo-500">
              {message}
            </p>
          )}
          <AuthInput
            label="6-Digit Code"
            type="text"
            name="otp"
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          <AuthInput
            label="New Password"
            type="password"
            name="newPassword"
            placeholder="Min 6 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={error}
          />
          <AuthButton text="Update Password" loading={loading} />
        </form>
      )}
    </AuthCard>
  );
};

export default ForgotPassword;
