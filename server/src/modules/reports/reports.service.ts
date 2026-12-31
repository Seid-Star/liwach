import { db } from "../../database/db.js";
import { reports } from "../../database/schema/trust.js";
import { eq } from "drizzle-orm";

export type ReportTargetType = "user" | "item" | "message";

export interface CreateReportInput {
  reporterId: string;
  targetType: ReportTargetType;
  targetId: string;
  category:
    | "SPAM"
    | "FRAUD"
    | "PROHIBITED_ITEM"
    | "HARASSMENT"
    | "INAPPROPRIATE"
    | "OTHER";
  explanation: string;
}

// Submit a report about a user, item, or message.
export async function createReport(input: CreateReportInput) {
  const target =
    input.targetType === "user"
      ? { reportedUserId: input.targetId }
      : input.targetType === "item"
        ? { itemId: input.targetId }
        : { messageId: input.targetId };

  const [report] = await db
    .insert(reports)
    .values({
      reporterId: input.reporterId,
      ...target,
      category: input.category,
      explanation: input.explanation,
    })
    .returning();

  return report;
}

// Retrieve a report by its ID.
export async function getReportById(reportId: string) {
  const [report] = await db
    .select()
    .from(reports)
    .where(eq(reports.id, reportId));

  return report ?? null;
}