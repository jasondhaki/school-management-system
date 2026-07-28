import type { VariantProps } from "class-variance-authority";
import type { badgeVariants } from "@/components/ui/badge";
import type { ApplicationStatus, AttendanceStatus, InvoiceStatus } from "@/lib/supabase/types";

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export const INVOICE_STATUS_VARIANT: Record<InvoiceStatus, BadgeVariant> = {
  paid: "success",
  partial: "secondary",
  pending: "warning",
};

export const ATTENDANCE_STATUS_VARIANT: Record<AttendanceStatus, BadgeVariant> = {
  present: "success",
  absent: "destructive",
  late: "warning",
  excused: "outline",
};

export const APPLICATION_STATUS_VARIANT: Record<ApplicationStatus, BadgeVariant> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
};
