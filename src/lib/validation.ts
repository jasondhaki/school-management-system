import { z } from "zod";

export const studentSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  grade: z.string().trim().min(1, "Grade is required").max(50),
  parent_contact: z.string().trim().min(1, "Parent contact is required").max(200),
});

export type StudentFormValues = z.infer<typeof studentSchema>;

export const personnelSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  role: z.string().trim().min(1, "Role is required").max(100),
  department: z.string().trim().min(1, "Department is required").max(100),
});

export type PersonnelFormValues = z.infer<typeof personnelSchema>;
