import { Navigate, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/basics/time")({
  component: TimeRedirect,
});

function TimeRedirect() {
  return <Navigate to="/basics/calendar" replace />;
}
