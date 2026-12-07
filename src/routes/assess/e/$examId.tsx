import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import { useProgress } from "@/lib/store";
import { QuizRunner } from "@/components/quiz";
import { quietLinkClass } from "@/components/ui";

export const Route = createFileRoute("/assess/e/$examId")({
  component: ExamPage,
});

function ExamPage() {
  const { examId } = Route.useParams();
  const item = useCourse().assessments.find((entry) => entry.id === examId);
  const locale = useProgress((state) => state.locale);

  if (!item || item.kind !== "exam") {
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
      <p className="mb-6 text-sm text-muted-foreground">
        {copy.timedNote[locale]} {copy.passNote[locale]}.
      </p>
      <QuizRunner
        title={item.title[locale]}
        kicker={copy.exam[locale]}
        questions={item.questions}
        mode="exam"
        seconds={item.minutes * 60}
        refId={item.id}
        kind="exam"
        back={
          <Link to="/assess" className={quietLinkClass}>
            {copy.back[locale]}
          </Link>
        }
      />
    </div>
  );
}
