import { createFileRoute } from "@tanstack/react-router";
import { CmsApp } from "@/cms/CmsApp";

export const Route = createFileRoute("/studio")({
  component: StudioPage,
});

function StudioPage() {
  return <CmsApp studyHref="/" />;
}
