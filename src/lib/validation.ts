import { z } from "zod";
import { DAY_OF_WEEK_OPTIONS, TARGET_AUDIENCE_OPTIONS } from "@/lib/constants";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_RE.test(value);
}

/**
 * Form fields for optional text/date/email columns are plain strings (HTML
 * inputs can't produce null), validated as either empty or well-formed.
 * Server actions convert "" to null before writing to Postgres.
 */
function optionalText(max: number) {
  return z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer`)
    .or(z.literal(""));
}

function optionalDate() {
  return z
    .string()
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use YYYY-MM-DD");
}

function optionalEmail() {
  return z
    .string()
    .trim()
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "Invalid email");
}

export const studentSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  grade: z.string().trim().min(1, "Grade is required").max(50),
  parent_contact: z.string().trim().min(1, "Parent contact is required").max(200),
  date_of_birth: optionalDate(),
  blood_group: optionalText(10),
  medical_conditions: optionalText(2000),
  address: optionalText(500),
  enrollment_date: optionalDate(),
});

export type StudentFormValues = z.infer<typeof studentSchema>;

export const personnelSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  role: z.string().trim().min(1, "Role is required").max(100),
  department: z.string().trim().min(1, "Department is required").max(100),
  email: optionalEmail(),
  phone: optionalText(50),
  hire_date: optionalDate(),
  qualifications: optionalText(2000),
});

export type PersonnelFormValues = z.infer<typeof personnelSchema>;

export const applicationSchema = z.object({
  student_name: z.string().trim().min(1, "Student name is required").max(200),
  grade_applied_for: z.string().trim().min(1, "Grade is required").max(50),
  parent_email: z
    .string()
    .trim()
    .min(1, "Parent email is required")
    .email("Invalid email"),
});

export type ApplicationFormValues = z.infer<typeof applicationSchema>;

export const subjectSchema = z.object({
  name: z.string().trim().min(1, "Subject name is required").max(200),
  teacher_id: z.string(),
});

export type SubjectFormValues = z.infer<typeof subjectSchema>;

const scoreField = z
  .string()
  .trim()
  .min(1, "Score is required")
  .refine((v) => !Number.isNaN(Number(v)), "Must be a number")
  .refine((v) => Number(v) >= 0, "Score can't be negative");

const maxScoreField = z
  .string()
  .trim()
  .min(1, "Max score is required")
  .refine((v) => !Number.isNaN(Number(v)), "Must be a number")
  .refine((v) => Number(v) > 0, "Max score must be greater than 0");

export const gradeSchema = z
  .object({
    student_id: z.string().trim().min(1, "Student is required"),
    assessment_name: z.string().trim().min(1, "Assessment name is required").max(200),
    score: scoreField,
    max_score: maxScoreField,
    date_recorded: z
      .string()
      .trim()
      .min(1, "Date is required")
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  })
  .refine((data) => Number(data.score) <= Number(data.max_score), {
    message: "Score cannot exceed max score",
    path: ["score"],
  });

export type GradeFormValues = z.infer<typeof gradeSchema>;

export const ATTENDANCE_STATUS_VALUES = [
  "present",
  "absent",
  "late",
  "excused",
] as const;

export const bulkAttendanceSchema = z.object({
  date: z
    .string()
    .trim()
    .min(1, "Date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  status: z.enum(ATTENDANCE_STATUS_VALUES),
  student_ids: z
    .array(z.string().refine(isValidUuid, "Invalid student id"))
    .min(1, "Select at least one student"),
});

export type BulkAttendanceInput = z.infer<typeof bulkAttendanceSchema>;

export const disciplineSchema = z.object({
  student_id: z.string().trim().min(1, "Student is required"),
  incident_date: z
    .string()
    .trim()
    .min(1, "Date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  title: z.string().trim().min(1, "Title is required").max(200),
  description: optionalText(2000),
  action_taken: optionalText(2000),
  reporter_id: z.string(),
});

export type DisciplineFormValues = z.infer<typeof disciplineSchema>;

const timeField = z
  .string()
  .trim()
  .min(1, "Time is required")
  .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Use HH:MM");

export const timetableSchema = z
  .object({
    subject_id: z.string().trim().min(1, "Subject is required").refine(isValidUuid, "Invalid subject"),
    teacher_id: z.string(),
    day_of_week: z.enum(DAY_OF_WEEK_OPTIONS, { message: "Day is required" }),
    start_time: timeField,
    end_time: timeField,
    room_number: z.string().trim().min(1, "Room number is required").max(50),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: "End time must be after start time",
    path: ["end_time"],
  });

export type TimetableFormValues = z.infer<typeof timetableSchema>;

function positiveAmountField(label: string) {
  return z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .refine((v) => !Number.isNaN(Number(v)), "Must be a number")
    .refine((v) => Number(v) > 0, `${label} must be greater than 0`);
}

export const invoiceSchema = z.object({
  student_id: z.string().trim().min(1, "Student is required"),
  description: z.string().trim().min(1, "Description is required").max(200),
  amount_due: positiveAmountField("Amount due"),
  due_date: z
    .string()
    .trim()
    .min(1, "Due date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;

export const paymentSchema = z.object({
  amount_paid: positiveAmountField("Amount"),
  payment_date: z
    .string()
    .trim()
    .min(1, "Date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  payment_method: z.string().trim().min(1, "Payment method is required").max(100),
  recorded_by: z.string(),
});

export type PaymentFormValues = z.infer<typeof paymentSchema>;

export const announcementSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  content: z.string().trim().min(1, "Content is required").max(5000),
  target_audience: z.enum(TARGET_AUDIENCE_OPTIONS, { message: "Audience is required" }),
  posted_by: z.string(),
});

export type AnnouncementFormValues = z.infer<typeof announcementSchema>;

export const messageSchema = z.object({
  sender_id: z.string().trim().min(1, "Sender is required").refine(isValidUuid, "Invalid sender"),
  receiver_id: z.string().trim().min(1, "Recipient is required").refine(isValidUuid, "Invalid recipient"),
  message_body: z.string().trim().min(1, "Message can't be empty").max(4000),
});

export type MessageFormValues = z.infer<typeof messageSchema>;

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

/** Converts blank form strings to null for nullable Postgres columns. */
export function blankToNull<T extends string>(value: T): string | null {
  return value.trim() === "" ? null : value;
}
