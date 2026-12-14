import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { useTheme } from "../../../context/ThemeContext";

const GoogleAuthButton = ({ onSuccessToken, onErrorMessage }) => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const { theme } = useTheme();

  if (!clientId) {
    return null;
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div className="flex w-full justify-center">
        <GoogleLogin
          theme={theme === "dark" ? "filled_black" : "outline"}
          shape="rectangular"
          size="large"
          width="360"
          text="continue_with"
          onSuccess={(credentialResponse) => {
            if (credentialResponse?.credential) {
              onSuccessToken(credentialResponse.credential);
            } else {
              onErrorMessage?.("Google did not return a credential.");
            }
          }}
          onError={() => {
            onErrorMessage?.("Google Sign-In was cancelled or failed.");
          }}
        />
      </div>
    </GoogleOAuthProvider>
  );
};

export default GoogleAuthButton;
