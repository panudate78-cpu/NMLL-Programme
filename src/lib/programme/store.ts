import { asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { programmePages, programmeSections, programmes } from "@/db/schema";
import type { LoadedSection, PageType, ProgrammePage, Section, SectionKind } from "./sections";

export async function listProgrammes() {
  const db = await getDb();
  return db.select().from(programmes).orderBy(desc(programmes.updatedAt));
}

export async function getProgramme(id: number) {
  const db = await getDb();
  const rows = await db.select().from(programmes).where(eq(programmes.id, id)).limit(1);
  return rows[0];
}

export async function getPages(programmeId: number): Promise<ProgrammePage[]> {
  const db = await getDb();
  const pages = await db
    .select()
    .from(programmePages)
    .where(eq(programmePages.programmeId, programmeId))
    .orderBy(asc(programmePages.position), asc(programmePages.id));

  const sectionRows = await db
    .select()
    .from(programmeSections)
    .innerJoin(programmePages, eq(programmeSections.pageId, programmePages.id))
    .where(eq(programmePages.programmeId, programmeId))
    .orderBy(asc(programmeSections.position), asc(programmeSections.id));

  const byPage = new Map<number, LoadedSection[]>();
  for (const row of sectionRows) {
    const pageId = row.programme_pages.id;
    const section = row.programme_sections;
    const list = byPage.get(pageId) ?? [];
    try {
      const data = JSON.parse(section.data) as Section["data"];
      list.push({
        kind: section.kind,
        data,
        sectionId: section.id,
      } as LoadedSection);
    } catch {
      /* skip corrupt section */
    }
    byPage.set(pageId, list);
  }

  return pages.map((p) => ({
    id: p.id,
    programmeId: p.programmeId,
    position: p.position,
    pageType: p.pageType as PageType,
    title: p.title,
    subtitle: p.subtitle,
    generatedFrom: p.generatedFrom,
    showPageNumber: Boolean(p.showPageNumber),
    sections: byPage.get(p.id) ?? [],
  }));
}

export async function nextPosition(programmeId: number): Promise<number> {
  const db = await getDb();
  const rows = await db
    .select({ position: programmePages.position })
    .from(programmePages)
    .where(eq(programmePages.programmeId, programmeId))
    .orderBy(desc(programmePages.position))
    .limit(1);
  return (rows[0]?.position ?? -1) + 1;
}

export async function addPage(input: {
  programmeId: number;
  pageType: PageType;
  title?: string;
  subtitle?: string;
  generatedFrom?: string;
  position?: number;
  showPageNumber?: boolean;
}): Promise<ProgrammePage> {
  const db = await getDb();
  const position = input.position ?? (await nextPosition(input.programmeId));
  // shift pages down if inserting in the middle
  if (input.position !== undefined) {
    await db
      .update(programmePages)
      .set({ position: sql`${programmePages.position} + 1` })
      .where(eq(programmePages.programmeId, input.programmeId));
  }
  const inserted = await db
    .insert(programmePages)
    .values({
      programmeId: input.programmeId,
      pageType: input.pageType,
      title: input.title ?? "",
      subtitle: input.subtitle ?? "",
      generatedFrom: input.generatedFrom ?? "",
      showPageNumber: input.showPageNumber ?? true,
      position,
    })
    .returning();
  const page = inserted[0];
  return {
    id: page.id,
    programmeId: page.programmeId,
    position: page.position,
    pageType: page.pageType as PageType,
    title: page.title,
    subtitle: page.subtitle,
    generatedFrom: page.generatedFrom,
    showPageNumber: Boolean(page.showPageNumber),
    sections: [],
  };
}

export async function addSection(pageId: number, section: Section, position?: number): Promise<void> {
  const db = await getDb();
  const existing = await db
    .select({ id: programmeSections.id })
    .from(programmeSections)
    .where(eq(programmeSections.pageId, pageId));
  await db.insert(programmeSections).values({
    pageId,
    kind: section.kind,
    data: JSON.stringify(section.data),
    position: position ?? existing.length,
  });
}

export async function updateSection(
  sectionId: number,
  patch: { data?: unknown; position?: number; kind?: SectionKind },
): Promise<boolean> {
  const db = await getDb();
  const rows = await db.select().from(programmeSections).where(eq(programmeSections.id, sectionId)).limit(1);
  if (!rows[0]) return false;
  const values: Partial<typeof programmeSections.$inferInsert> = {};
  if (patch.data !== undefined) values.data = JSON.stringify(patch.data);
  if (patch.position !== undefined) values.position = patch.position;
  if (patch.kind !== undefined) values.kind = patch.kind;
  await db.update(programmeSections).set(values).where(eq(programmeSections.id, sectionId));
  return true;
}

export async function touchProgramme(programmeId: number): Promise<void> {
  const db = await getDb();
  await db
    .update(programmes)
    .set({ updatedAt: sql`floor(extract(epoch from now()))::int` })
    .where(eq(programmes.id, programmeId));
}

export async function reorderSections(pageId: number, sectionIds: number[]): Promise<void> {
  const db = await getDb();
  for (const [index, id] of sectionIds.entries()) {
    await db.update(programmeSections).set({ position: index }).where(eq(programmeSections.id, id));
  }
  const rows = await db.select().from(programmePages).where(eq(programmePages.id, pageId)).limit(1);
  if (rows[0]) await touchProgramme(rows[0].programmeId);
}

export async function reorderPages(programmeId: number, pageIds: number[]): Promise<void> {
  const db = await getDb();
  for (const [index, id] of pageIds.entries()) {
    await db.update(programmePages).set({ position: index }).where(eq(programmePages.id, id));
  }
  await touchProgramme(programmeId);
}
