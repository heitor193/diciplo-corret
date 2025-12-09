import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { Loader2, Sparkles } from "lucide-react";

export default function AuthCallbackPage() {
  const { exchangeCodeForSessionToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        await exchangeCodeForSessionToken();
        navigate("/", { replace: true });
      } catch (error) {
        console.error("Failed to exchange code for session token:", error);
        navigate("/login", { replace: true });
      }
    };

    handleCallback();
  }, [exchangeCodeForSessionToken, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-sage-light via-sage to-sage-dark/40">
      <div className="w-16 h-16 bg-gradient-to-br from-peach-light to-pink-soft rounded-full mb-6 flex items-center justify-center animate-pulse">
        <Sparkles className="w-8 h-8 text-text-primary" />
      </div>
      <Loader2 className="w-8 h-8 animate-spin text-peach mb-4" />
      <p className="text-text-secondary">Autenticando...</p>
    </div>
  );
}
