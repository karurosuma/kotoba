import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import { useProgress } from "@/lib/store";
import { QuizRunner } from "@/components/quiz";
import { quietLinkClass } from "@/components/ui";

export const Route = createFileRoute("/assess/a/$assignmentId")({
  component: AssignmentPage,
});

function AssignmentPage() {
  const { assignmentId } = Route.useParams();
  const item = useCourse().assessments.find((entry) => entry.id === assignmentId);
  const locale = useProgress((state) => state.locale);

  if (!item || item.kind !== "assignment") {
    return (
      <div>
        <p>{copy.notFound[locale]}</p>
        <Link to="/assess" className={`${quietLinkClass} mt-4`}>
          {copy.back[locale]}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-6 text-sm text-muted-foreground">{copy.tutorNote[locale]}</p>
      <QuizRunner
        title={item.title[locale]}
        kicker={copy.assignments[locale]}
        questions={item.questions}
        mode="tutor"
        refId={item.id}
        kind="assignment"
        back={
          <Link to="/assess" className={quietLinkClass}>
            {copy.back[locale]}
          </Link>
        }
      />
    </div>
  );
}
