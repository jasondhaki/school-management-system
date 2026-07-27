export type Student = {
  id: string;
  name: string;
  grade: string;
  parent_contact: string;
  created_at: string;
};

export type StudentInput = {
  name: string;
  grade: string;
  parent_contact: string;
};

export type Personnel = {
  id: string;
  name: string;
  role: string;
  department: string;
  created_at: string;
};

export type PersonnelInput = {
  name: string;
  role: string;
  department: string;
};
