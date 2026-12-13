import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { programmePages, programmeSections, programmes } from "@/db/schema";
import type { LoadedSection, PageType, ProgrammePage, Section, SectionKind } from "./sections";

export function listProgrammes() {
  return db.select().from(programmes).orderBy(desc(programmes.updatedAt)).all();
}

export function getProgramme(id: number) {
  return db.select().from(programmes).where(eq(programmes.id, id)).get();
}

export function getPages(programmeId: number): ProgrammePage[] {
  const pages = db
    .select()
    .from(programmePages)
    .where(eq(programmePages.programmeId, programmeId))
    .orderBy(asc(programmePages.position), asc(programmePages.id))
    .all();

  const sectionRows = db
    .select()
    .from(programmeSections)
    .innerJoin(programmePages, eq(programmeSections.pageId, programmePages.id))
    .where(eq(programmePages.programmeId, programmeId))
    .orderBy(asc(programmeSections.position), asc(programmeSections.id))
    .all();

  const byPage = new Map<number, LoadedSection[]>();
  for (const row of sectionRows) {
    const list = byPage.get(row.programme_sections.pageId) ?? [];
    try {
      const data = JSON.parse(row.programme_sections.data) as Section["data"];
      list.push({
        kind: row.programme_sections.kind,
        data,
        sectionId: row.programme_sections.id,
      } as LoadedSection);
    } catch {
      /* skip corrupt section */
    }
    byPage.set(row.programme_sections.pageId, list);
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

export function nextPosition(programmeId: number): number {
  const last = db
    .select({ position: programmePages.position })
    .from(programmePages)
    .where(eq(programmePages.programmeId, programmeId))
    .orderBy(desc(programmePages.position))
    .limit(1)
    .get();
  return (last?.position ?? -1) + 1;
}

export function addPage(input: {
  programmeId: number;
  pageType: PageType;
  title?: string;
  subtitle?: string;
  generatedFrom?: string;
  position?: number;
  showPageNumber?: boolean;
}): ProgrammePage {
  const position = input.position ?? nextPosition(input.programmeId);
  // shift pages down if inserting in the middle
  if (input.position !== undefined) {
    db.update(programmePages)
      .set({ position: sql`${programmePages.position} + 1` })
      .where(eq(programmePages.programmeId, input.programmeId))
      .run();
  }
  const page = db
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
    .returning()
    .get();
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

export function addSection(pageId: number, section: Section, position?: number): void {
  const count =
    db
      .select({ n: programmeSections.id })
      .from(programmeSections)
      .where(eq(programmeSections.pageId, pageId))
      .all().length ?? 0;
  db.insert(programmeSections)
    .values({
      pageId,
      kind: section.kind,
      data: JSON.stringify(section.data),
      position: position ?? count,
    })
    .run();
}

export function updateSection(sectionId: number, patch: { data?: unknown; position?: number; kind?: SectionKind }): boolean {
  const row = db.select().from(programmeSections).where(eq(programmeSections.id, sectionId)).get();
  if (!row) return false;
  const values: Partial<typeof programmeSections.$inferInsert> = {};
  if (patch.data !== undefined) values.data = JSON.stringify(patch.data);
  if (patch.position !== undefined) values.position = patch.position;
  if (patch.kind !== undefined) values.kind = patch.kind;
  db.update(programmeSections).set(values).where(eq(programmeSections.id, sectionId)).run();
  return true;
}

export function touchProgramme(programmeId: number): void {
  db.update(programmes)
    .set({ updatedAt: Math.floor(Date.now() / 1000) })
    .where(eq(programmes.id, programmeId))
    .run();
}

export function reorderSections(pageId: number, sectionIds: number[]): void {
  sectionIds.forEach((id, index) => {
    db.update(programmeSections)
      .set({ position: index })
      .where(eq(programmeSections.id, id))
      .run();
  });
  const page = db.select().from(programmePages).where(eq(programmePages.id, pageId)).get();
  if (page) touchProgramme(page.programmeId);
}

export function reorderPages(programmeId: number, pageIds: number[]): void {
  pageIds.forEach((id, index) => {
    db.update(programmePages)
      .set({ position: index })
      .where(eq(programmePages.id, id))
      .run();
  });
  touchProgramme(programmeId);
}
