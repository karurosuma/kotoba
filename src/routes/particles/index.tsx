import { Link, createFileRoute } from "@tanstack/react-router";
import { useCourse } from "@/cms/store";
import { copy } from "@/lib/copy";
import { useProgress } from "@/lib/store";
import { PageHeader } from "@/components/ui";

export const Route = createFileRoute("/particles/")({
  component: ParticlesPage,
});

function ParticlesPage() {
  const locale = useProgress((state) => state.locale);
  const done = useProgress((state) => state.particlesDone);
  const items = useCourse().particles;

  return (
    <div>
      <PageHeader kicker={copy.navParticles[locale]} title={copy.particlesTitle[locale]} body={copy.particlesBody[locale]} />
      <ol className="divide-y divide-border border-y border-border">
        {items.map((item) => (
          <li key={item.id}>
            <Link to="/particles/$particleId" params={{ particleId: item.id }} className="flex items-start gap-4 py-5">
              <span lang="ja" className="w-10 pt-1 font-display text-2xl">
                {item.mark}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-2xl">{item.title[locale]}</span>
                <span lang="ja" className="mt-1 block text-sm text-muted-foreground">
                  {item.pattern}
                </span>
              </span>
              {done[item.id] ? <span className="pt-2 text-xs text-muted-foreground">{copy.done[locale]}</span> : null}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
