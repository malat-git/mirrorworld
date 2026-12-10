import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";

function FullScreenMessage({ text }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-blue-50 text-slate-600">
      {text}
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenMessage text="Loading..." />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenMessage text="Loading..." />;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}