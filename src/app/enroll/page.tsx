import type { Metadata } from "next";
import { EnrollmentForm } from "@/components/enroll/enrollment-form";

export const metadata: Metadata = {
  title: "Enroll | School Directory",
  description: "Submit a student enrollment application",
};

export default function EnrollPage() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center p-4 sm:p-8">
      <div className="mb-6 text-center">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          School Enrollment
        </h1>
        <p className="text-sm text-muted-foreground">
          Apply for admission below.
        </p>
      </div>
      <EnrollmentForm />
    </div>
  );
}
