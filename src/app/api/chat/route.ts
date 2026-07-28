import { google } from "@ai-sdk/google";
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from "ai";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  DAY_OF_WEEK_OPTIONS,
  DEPARTMENT_SUGGESTIONS,
  GRADE_OPTIONS,
  ROLE_SUGGESTIONS,
  TARGET_AUDIENCE_OPTIONS,
} from "@/lib/constants";

export const maxDuration = 30;

const APPLICATION_STATUS_OPTIONS = ["pending", "approved", "rejected"];
const ATTENDANCE_STATUS_OPTIONS = ["present", "absent", "late", "excused"];
const INVOICE_STATUS_OPTIONS = ["paid", "partial", "pending"];

// Read-only allowlist for the querySchoolData tool. Only these tables, and
// only these columns per table, can be queried or filtered on — the model
// can never see or touch anything outside this list (e.g. admin_users, or
// private staff messages, which are deliberately excluded here even though
// RLS would technically allow an admin to read them).
//
// filterValueHints spells out the exact stored format for enum-like columns
// (e.g. grade is stored as "Grade 10", never a bare "10") so the model's
// first filter attempt matches real rows instead of guessing, getting 0
// results, and burning its tool-call budget on retries.
const SCHOOL_DATA_TABLES = {
  students: {
    filterColumns: ["grade"],
    searchColumns: ["name"],
    filterValueHints: { grade: GRADE_OPTIONS },
  },
  personnel: {
    filterColumns: ["role", "department"],
    searchColumns: ["name"],
    filterValueHints: { role: ROLE_SUGGESTIONS, department: DEPARTMENT_SUGGESTIONS },
  },
  applications: {
    filterColumns: ["status", "grade_applied_for"],
    searchColumns: ["student_name"],
    filterValueHints: { status: APPLICATION_STATUS_OPTIONS, grade_applied_for: GRADE_OPTIONS },
  },
  subjects: { filterColumns: ["teacher_id"], searchColumns: ["name"], filterValueHints: {} },
  grades: {
    filterColumns: ["student_id", "subject_id"],
    searchColumns: ["assessment_name"],
    filterValueHints: {},
  },
  attendance: {
    filterColumns: ["student_id", "status", "date"],
    searchColumns: [],
    filterValueHints: { status: ATTENDANCE_STATUS_OPTIONS },
  },
  discipline_records: {
    filterColumns: ["student_id"],
    searchColumns: ["title"],
    filterValueHints: {},
  },
  timetables: {
    filterColumns: ["day_of_week", "subject_id", "teacher_id"],
    searchColumns: [],
    filterValueHints: { day_of_week: DAY_OF_WEEK_OPTIONS },
  },
  invoices: {
    filterColumns: ["student_id", "status"],
    searchColumns: ["description"],
    filterValueHints: { status: INVOICE_STATUS_OPTIONS },
  },
  payments: { filterColumns: ["invoice_id"], searchColumns: [], filterValueHints: {} },
  announcements: {
    filterColumns: ["target_audience"],
    searchColumns: ["title"],
    filterValueHints: { target_audience: TARGET_AUDIENCE_OPTIONS },
  },
} as const satisfies Record<
  string,
  {
    filterColumns: readonly string[];
    searchColumns: readonly string[];
    filterValueHints: Record<string, readonly string[]>;
  }
>;

type SchoolDataTable = keyof typeof SCHOOL_DATA_TABLES;
const TABLE_NAMES = Object.keys(SCHOOL_DATA_TABLES) as [SchoolDataTable, ...SchoolDataTable[]];

function describeTables(): string {
  return Object.entries(SCHOOL_DATA_TABLES)
    .map(([table, cfg]) => {
      const filters = cfg.filterColumns.length
        ? cfg.filterColumns
            .map((column) => {
              const hints = (cfg.filterValueHints as Record<string, readonly string[]>)[column];
              return hints?.length ? `${column} (one of: ${hints.join(", ")})` : column;
            })
            .join(", ")
        : "none";
      const search = cfg.searchColumns.length ? cfg.searchColumns.join(", ") : "none";
      return `- ${table}: filterable columns [${filters}], searchable text columns [${search}]`;
    })
    .join("\n");
}

const querySchoolDataInputSchema = z.object({
  table: z.enum(TABLE_NAMES).describe("The school-data table to query."),
  filters: z
    .array(
      z.object({
        column: z.string().describe("An allowed filter column for the chosen table."),
        value: z.union([z.string(), z.number(), z.boolean()]).describe("Exact value to match."),
      })
    )
    .max(5)
    .optional()
    .describe("Exact-match (equality) filters to narrow the results."),
  search: z
    .object({
      column: z.string().describe("An allowed searchable text column for the chosen table."),
      query: z.string().min(1).describe("Partial, case-insensitive text to search for."),
    })
    .optional()
    .describe("Partial text search, e.g. looking up a student or staff member by name."),
  limit: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .describe("Max rows to return. Defaults to 20, capped at 50."),
});

export async function POST(req: Request) {
  // Verify the caller is a logged-in, allowlisted admin before doing
  // anything else — this app's session-aware @supabase/ssr client carries
  // the caller's cookie-bound identity, and every table below is RLS-locked
  // to admins only (see supabase/auth_update.sql), so the same client is
  // reused inside the tool to actually fetch data: the database enforces the
  // same admin gate independently of this check.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { data: admin } = await supabase
    .from("admin_users")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!admin) {
    return new Response("Forbidden", { status: 403 });
  }

  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: google("gemini-3.6-flash"),
    system:
      "You are the AI Copilot embedded in a school management dashboard, helping " +
      "verified school admins look up information. Ground every factual claim in " +
      "the querySchoolData tool — never guess or invent numbers, names, or dates. " +
      "If a question needs data from more than one table (e.g. a student's " +
      "invoices), first look up the student to get their id, then query the " +
      "related table filtered by that id. Filters are exact-match: when a " +
      "column lists allowed values below, use one of those values verbatim " +
      "(e.g. the grade column stores \"Grade 10\", never a bare \"10\") — never " +
      "guess a shorthand and retry. If a query returns no rows, say so plainly " +
      "instead of speculating or repeatedly retrying variations.\n\nAvailable tables:\n" +
      describeTables(),
    messages: await convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    tools: {
      querySchoolData: tool({
        description:
          "Query a single table of the school's operational data (students, " +
          "personnel, grades, attendance, discipline, invoices, payments, " +
          "admissions applications, subjects, timetables, or announcements). " +
          "Supports exact-match filters and one partial text search per call.",
        inputSchema: querySchoolDataInputSchema,
        execute: async ({ table, filters, search, limit }) => {
          const config = SCHOOL_DATA_TABLES[table];

          const invalidFilterColumns = (filters ?? [])
            .map((f) => f.column)
            .filter((column) => !config.filterColumns.includes(column as never));
          if (invalidFilterColumns.length > 0) {
            return {
              error:
                `Invalid filter column(s) for "${table}": ${invalidFilterColumns.join(", ")}. ` +
                `Allowed filter columns: ${config.filterColumns.join(", ") || "none"}.`,
            };
          }

          if (search && !config.searchColumns.includes(search.column as never)) {
            return {
              error:
                `Invalid search column "${search.column}" for "${table}". ` +
                `Allowed search columns: ${config.searchColumns.join(", ") || "none"}.`,
            };
          }

          let query = supabase
            .from(table)
            .select("*")
            .limit(Math.min(limit ?? 20, 50));

          for (const filter of filters ?? []) {
            query = query.eq(filter.column, filter.value);
          }
          if (search) {
            query = query.ilike(search.column, `%${search.query}%`);
          }

          const { data, error } = await query;
          if (error) {
            return { error: error.message };
          }

          return { table, rowCount: data?.length ?? 0, rows: data ?? [] };
        },
      }),
    },
  });

  return result.toUIMessageStreamResponse();
}
