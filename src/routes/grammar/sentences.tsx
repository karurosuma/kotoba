import { Link, createFileRoute } from "@tanstack/react-router";
import { copy } from "@/lib/copy";
import { sentenceDrills } from "@/lib/content/sentences";
import { useProgress } from "@/lib/store";
import { QuizRunner } from "@/components/quiz";
import { quietLinkClass } from "@/components/ui";

export const Route = createFileRoute("/grammar/sentences")({
  component: SentencesPage,
});

function SentencesPage() {
  const locale = useProgress((state) => state.locale);
  return (
    <QuizRunner
      title={copy.sentenceLab[locale]}
      kicker={copy.navGrammar[locale]}
      questions={sentenceDrills}
      mode="tutor"
      refId="sentences"
      kind="sentences"
      back={
        <Link to="/grammar" className={quietLinkClass}>
          {copy.allGrammar[locale]}
        </Link>
      }
    />
  );
}
