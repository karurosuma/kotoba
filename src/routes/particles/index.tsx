import { Navigate, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/particles/")({
  component: ParticlesIndex,
});

function ParticlesIndex() {
  return <Navigate to="/words" search={{ part: "particles" }} replace />;
}
