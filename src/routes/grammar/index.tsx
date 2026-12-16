import { Navigate, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/grammar/")({
  component: GrammarIndex,
});

function GrammarIndex() {
  return <Navigate to="/words" search={{ part: "grammar" }} replace />;
}
