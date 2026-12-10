import { prisma } from "@/lib/db";
import { body, num, withUser } from "@/lib/api";
import { replan } from "@/lib/replan";

export const PATCH = withUser(async ({ userId, lang }, req) => {
  const b = await body(req);
  await prisma.user.update({
    where: { id: userId },
    data: { dailyHours: num(b.dailyHours, ["Horas por dia", "hours per day"], 0.5, 16) },
  });
  return { summary: await replan(userId, new Date(), lang) };
});
