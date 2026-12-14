import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import AuthCard from "../components/AuthCard";
import AuthInput from "../components/AuthInput";
import AuthButton from "../components/AuthButton";
import GoogleAuthButton from "../components/GoogleAuthButton";
import { resendOtp } from "../../../services/authServices";
import {
  validateEmail,
  validatePassword,
  validateRequired,
} from "../utils/authValidation";

const Register = () => {
  const navigate = useNavigate();
  const { register, verifyEmailOtp, googleSignIn } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "", api: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const newErrors = {
      fullName: validateRequired(formData.fullName, "Full name"),
      email: validateEmail(formData.email),
      password: validatePassword(formData.password),
    };
    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    try {
      setLoading(true);
      setErrors({});
      const response = await register(formData);

      if (response?.requiresVerification) {
        setOtpStep(true);
        setInfoMsg(response.message || "Enter the 6-digit code sent to your email.");
        return;
      }

      if (response?.token) {
        navigate("/dashboard");
      } else {
        navigate("/login");
      }
    } catch (error) {
      setErrors({
        api: error?.response?.data?.message || "Registration failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim()) return;
    try {
      setLoading(true);
      await verifyEmailOtp({ email: formData.email, otp });
      navigate("/dashboard");
    } catch (err) {
      setErrors({ api: err.response?.data?.message || "Invalid verification code." });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    try {
      setLoading(true);
      await googleSignIn(credential);
      navigate("/dashboard");
    } catch (err) {
      setErrors({ api: err.response?.data?.message || "Google sign-in failed." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title={otpStep ? "Verify Your Email" : "Create Your Account"}
      subtitle={
        otpStep
          ? `We sent a 6-digit code to ${formData.email}`
          : "Start verifying candidates across every industry with HireProof AI."
      }
    >
      {otpStep ? (
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          {infoMsg && (
            <p className="rounded-xl bg-indigo-500/10 px-3.5 py-2.5 text-xs font-medium text-indigo-500">
              {infoMsg}
            </p>
          )}
          <AuthInput
            label="6-Digit Verification Code"
            type="text"
            name="otp"
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          {errors.api && <p className="text-xs font-medium text-rose-500">{errors.api}</p>}
          <AuthButton text="Verify & Launch Dashboard" loading={loading} />
          <button
            type="button"
            onClick={async () => {
              await resendOtp(formData.email);
              setInfoMsg("A new 6-digit code has been sent.");
            }}
            className="w-full text-center text-xs font-semibold text-indigo-500 hover:underline"
          >
            Resend Code
          </button>
        </form>
      ) : (
        <div className="space-y-5">
          <GoogleAuthButton
            onSuccessToken={handleGoogleSuccess}
            onErrorMessage={(msg) => setErrors({ api: msg })}
          />

          <form onSubmit={handleSubmit} className="space-y-4">
            <AuthInput
              label="Full Name"
              type="text"
              name="fullName"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              error={errors.fullName}
            />

            <AuthInput
              label="Email Address"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
            />

            <AuthInput
              label="Password"
              type="password"
              name="password"
              placeholder="Create a password (min 6 chars)"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
            />

            {errors.api && (
              <p className="text-center text-xs font-medium text-rose-500">{errors.api}</p>
            )}

            <AuthButton text="Create Account" loading={loading} />

            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Sign In
              </Link>
            </p>
          </form>
        </div>
      )}
    </AuthCard>
  );
};

export default Register;
