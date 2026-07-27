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
