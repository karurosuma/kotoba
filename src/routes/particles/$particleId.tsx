import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import { useProgress } from "@/lib/store";
import { QuizRunner } from "@/components/quiz";
import { quietLinkClass } from "@/components/ui";

export const Route = createFileRoute("/particles/$particleId")({
  component: ParticlePage,
});

function ParticlePage() {
  const { particleId } = Route.useParams();
  const item = useCourse().particles.find((particle) => particle.id === particleId);
  const locale = useProgress((state) => state.locale);
  const markParticle = useProgress((state) => state.markParticle);

  if (!item) {
    return (
      <div>
        <p>{copy.notFound[locale]}</p>
        <Link to="/particles" className={`${quietLinkClass} mt-4`}>
          {copy.allParticles[locale]}
        </Link>
      </div>
    );
  }

  return (
    <article>
      <Link to="/particles" className="text-sm text-muted-foreground">
        {copy.back[locale]}
      </Link>
      <p className="mt-4 text-xs font-medium tracking-widest text-muted-foreground">
        {copy.lesson[locale]} {item.number}
      </p>
      <h1 className="mt-2 font-display text-5xl font-medium tracking-tight">
        <span lang="ja">{item.mark}</span>
        <span className="ml-3 text-3xl">{item.title[locale]}</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {copy.kanaReading[locale]} <span lang="ja">{item.reading}</span>
      </p>
      <p className="mt-3 max-w-xl text-muted-foreground">{item.summary[locale]}</p>

      <section className="mt-8 rounded-xl border border-border bg-card p-5">
        <p className="text-xs font-medium tracking-widest text-muted-foreground">{copy.pattern[locale]}</p>
        <p lang="ja" className="mt-2 font-display text-3xl">
          {item.pattern}
        </p>
      </section>

      <section className="mt-8 max-w-2xl">
        <h2 className="font-display text-2xl">{copy.explanation[locale]}</h2>
        <p className="mt-3 text-base leading-relaxed">{item.explanation[locale]}</p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl">{copy.examples[locale]}</h2>
        <ul className="mt-2 divide-y divide-border border-t border-border">
          {item.examples.map((example) => (
            <li key={example.jp} className="py-4">
              <p lang="ja" className="font-display text-2xl">
                {example.jp}
              </p>
              <p lang="ja" className="mt-1 text-sm text-muted-foreground">
                {example.kana}
              </p>
              <p className="mt-2 text-sm">{example.gloss[locale]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 border-t border-border pt-8">
        <QuizRunner
          title={copy.practice[locale]}
          kicker={item.title[locale]}
          questions={item.drills}
          mode="tutor"
          refId={item.id}
          kind="particles"
          onDone={() => markParticle(item.id)}
          back={
            <Link to="/particles" className={quietLinkClass}>
              {copy.allParticles[locale]}
            </Link>
          }
        />
      </section>
    </article>
  );
}
