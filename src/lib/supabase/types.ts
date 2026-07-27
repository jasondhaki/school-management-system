export type Student = {
  id: string;
  name: string;
  grade: string;
  parent_contact: string;
  date_of_birth: string | null;
  blood_group: string | null;
  medical_conditions: string | null;
  address: string | null;
  enrollment_date: string | null;
  created_at: string;
};

export type StudentInput = Omit<Student, "id" | "created_at">;

export type Personnel = {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string | null;
  phone: string | null;
  hire_date: string | null;
  qualifications: string | null;
  created_at: string;
};

export type PersonnelInput = Omit<Personnel, "id" | "created_at">;

export type ApplicationStatus = "pending" | "approved" | "rejected";

export type Application = {
  id: string;
  student_name: string;
  grade_applied_for: string;
  parent_email: string;
  status: ApplicationStatus;
  submission_date: string;
};

export type ApplicationInput = Omit<
  Application,
  "id" | "status" | "submission_date"
>;

export type Subject = {
  id: string;
  name: string;
  teacher_id: string | null;
};

export type SubjectWithTeacher = Subject & {
  teacher_name: string | null;
};

export type Grade = {
  id: string;
  student_id: string;
  subject_id: string;
  assessment_name: string;
  score: number;
  max_score: number;
  date_recorded: string;
};

export type GradeWithStudent = Grade & {
  student_name: string;
};

export type SubjectAverage = {
  subject_id: string;
  subject_name: string;
  average_percentage: number;
  assessment_count: number;
};

export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export type Attendance = {
  id: string;
  student_id: string;
  date: string;
  status: AttendanceStatus;
  notes: string | null;
};

export type AttendanceSummary = {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  present_percentage: number;
};

export type DisciplineRecord = {
  id: string;
  student_id: string;
  incident_date: string;
  title: string;
  description: string | null;
  action_taken: string | null;
  reporter_id: string | null;
};

export type DisciplineRecordWithStudent = DisciplineRecord & {
  student_name: string;
};

export type DisciplineRecordWithReporter = DisciplineRecord & {
  reporter_name: string | null;
};

export type DayOfWeek = "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";

export type Timetable = {
  id: string;
  subject_id: string;
  teacher_id: string | null;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  room_number: string;
};

export type TimetableWithDetails = Timetable & {
  subject_name: string;
  teacher_name: string | null;
};

export type InvoiceStatus = "pending" | "partial" | "paid";

export type Invoice = {
  id: string;
  student_id: string;
  description: string;
  amount_due: number;
  due_date: string;
  status: InvoiceStatus;
  created_at: string;
};

export type InvoiceWithStudent = Invoice & {
  student_name: string;
};

export type Payment = {
  id: string;
  invoice_id: string;
  amount_paid: number;
  payment_date: string;
  payment_method: string;
  recorded_by: string | null;
};

export type PaymentWithRecorder = Payment & {
  recorder_name: string | null;
};

export type InvoiceWithPayments = Invoice & {
  payments: PaymentWithRecorder[];
  total_paid: number;
  balance: number;
};

export type StudentFinanceSummary = {
  invoices: InvoiceWithPayments[];
  payments: (PaymentWithRecorder & { invoice_description: string })[];
  total_outstanding: number;
};

export type TargetAudience = "all" | "teachers" | "parents";

export type Announcement = {
  id: string;
  title: string;
  content: string;
  target_audience: TargetAudience;
  posted_by: string | null;
  created_at: string;
};

export type AnnouncementWithAuthor = Announcement & {
  author_name: string | null;
};

export type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  message_body: string;
  is_read: boolean;
  sent_at: string;
};

export type MessageWithNames = Message & {
  sender_name: string;
  receiver_name: string;
};

export type AttendanceTrendPoint = {
  date: string;
  label: string;
  present_percentage: number;
};

export type InvoiceStatusBreakdown = {
  paid: number;
  pending: number;
};

export type AnalyticsOverview = {
  total_students: number;
  total_personnel: number;
  total_pending_revenue: number;
  attendance_trend: AttendanceTrendPoint[];
  invoice_breakdown: InvoiceStatusBreakdown;
};
