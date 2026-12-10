import Link from "next/link";
import { prisma } from "@/lib/db";
import { courseColor } from "@/lib/colors";
import { GUIDE_INDEX } from "@/guides";
import { getT } from "@/i18n/server";
import { courseName } from "@/i18n/core";

export default async function CoursesPage() {
  const { lang, t } = await getT();
  const courses = await prisma.course.findMany({
    orderBy: [{ semester: "asc" }, { acronym: "asc" }],
    include: { _count: { select: { topics: true, tests: true } } },
  });
  /** Disponível = já tem testes definidos ou guias escritos; as outras ficam "em breve". */
  const available = (c: (typeof courses)[number]) => c._count.tests > 0 || (GUIDE_INDEX[c.acronym]?.length ?? 0) > 0;
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">{t("Cadeiras da LEIC", "LEIC courses")}</h1>
      <p className="mb-6 text-sm text-slate-500">
        {t("Escolhe a cadeira e depois o teste: vês a matéria que sai e os guias para o preparar.", "Pick a course, then a test: you get the topics it covers and the guides to prepare for it.")}
      </p>
      {[1, 2].map((s) => {
        const list = courses.filter((c) => (c.semester ?? 1) === s).sort((a, b) => Number(available(b)) - Number(available(a)));
        if (list.length === 0) return null;
        return (
          <section key={s} className="mb-6">
            <h2 className="mb-2 font-semibold">{t(`${s}.º semestre`, `Semester ${s}`)}</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => {
                const ready = available(c);
                return (
                  <Link key={c.id} href={`/courses/${c.id}`} className={`card flex items-center gap-3 py-3 hover:shadow ${ready ? "" : "opacity-60"}`}>
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: courseColor(c.acronym) }} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{c.acronym} · {courseName(c, lang)}</div>
                      <div className="text-xs text-slate-500">
                        {c.ects} ECTS · {c._count.tests > 0 ? t(`${c._count.tests} ${c._count.tests === 1 ? "teste" : "testes"}`, `${c._count.tests} ${c._count.tests === 1 ? "test" : "tests"}`) : t(`${c._count.topics} tópicos`, `${c._count.topics} topics`)}
                      </div>
                    </div>
                    {!ready && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{t("Em breve", "Coming soon")}</span>}
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
      {courses.length === 0 && <p className="text-slate-500">{t("Sem cadeiras.", "No courses.")} <code>npm run db:setup</code></p>}
    </div>
  );
}
