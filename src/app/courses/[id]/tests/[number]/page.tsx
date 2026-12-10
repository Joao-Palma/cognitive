import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/auth";
import { isPremium } from "@/lib/premium";
import { courseColor } from "@/lib/colors";
import { topicRanges } from "@/lib/format";
import { hasGuide, hasTestGuide, isFreePreview } from "@/guides";
import { getT } from "@/i18n/server";
import { courseName, topicTitle } from "@/i18n/core";

export default async function CourseTestPage({ params }: { params: Promise<{ id: string; number: string }> }) {
  const { lang, t } = await getT();
  const { id, number } = await params;
  const n = Number(number);
  if (!Number.isInteger(n)) notFound();
  const test = await prisma.courseTest.findUnique({
    where: { courseId_number: { courseId: id, number: n } },
    include: { course: { include: { topics: { orderBy: { order: "asc" } } } } },
  });
  if (!test) notFound();
  const { course } = test;
  const uid = await getUserId();
  const user = uid ? await prisma.user.findUnique({ where: { id: uid } }) : null;
  const premium = isPremium(user);
  const topics = course.topics.filter((tp) => test.topicOrders.includes(tp.order));
  const name = lang === "en" && test.nameEn ? test.nameEn : test.name;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/courses/${course.id}`} className="text-sm text-slate-500 hover:underline">← {course.acronym} · {courseName(course, lang)}</Link>
      <header className="mt-3 border-l-4 pl-3" style={{ borderLeftColor: courseColor(course.acronym) }}>
        <div className="text-sm font-medium text-slate-500">{course.acronym}</div>
        <h1 className="text-2xl font-bold sm:text-3xl">{name}</h1>
        <p className="text-sm text-slate-500">{t(`Sai a matéria dos tópicos ${topicRanges(test.topicOrders)}.`, `Covers topics ${topicRanges(test.topicOrders)}.`)}</p>
      </header>

      <section className="mt-6">
        <h2 className="mb-2 text-lg font-semibold">{t("Como é o teste", "What the test looks like")}</h2>
        {hasTestGuide(course.acronym, test.number) ? (
          <p className="card text-sm text-slate-600">{t("Guia da estrutura do teste.", "Test structure guide.")}</p>
        ) : (
          <p className="card text-sm text-slate-600">
            {t(
              "Em breve: um guia com a estrutura habitual deste teste (tipos de pergunta, cotações e exemplos de testes anteriores).",
              "Coming soon: a guide to how this test is usually laid out (question types, marks and examples from past tests).",
            )}
          </p>
        )}
      </section>

      <section className="mt-6">
        <h2 className="mb-2 text-lg font-semibold">{t("Matéria", "Topics")}</h2>
        <ol className="card divide-y divide-slate-100">
          {topics.map((tp) => {
            const guide = hasGuide(course.acronym, tp.order);
            const free = isFreePreview(course.acronym, tp.order);
            return (
              <li key={tp.id} className="flex items-center gap-3 py-2 text-sm">
                <span className="w-6 text-slate-400">{tp.order}.</span>
                <span className="min-w-0 flex-1">{topicTitle(tp, lang)}</span>
                {guide ? (
                  <Link href={`/guides/${tp.id}`} className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-100">
                    {free && !premium ? t("Guia · grátis", "Guide · free") : premium || free ? t("Guia", "Guide") : t("Guia · Premium", "Guide · Premium")}
                  </Link>
                ) : (
                  <span className="shrink-0 text-xs text-slate-400">{t("Guia em breve", "Guide coming soon")}</span>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
