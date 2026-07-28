// One-off seed script: inserts 70 students and 30 personnel with realistic,
// varied data for demoing the dashboards (parent portal, directory, etc).
//
// Usage: node --env-file=.env.local scripts/seed-people.mjs
//
// Uses the service-role key, so it bypasses RLS the same way the app's
// Server Actions do (see supabase/auth_update.sql). Safe to re-run — it
// only inserts, it never deletes existing rows.

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in the environment.");
  console.error("Run with: node --env-file=.env.local scripts/seed-people.mjs");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function pick(arr, i) {
  return arr[i % arr.length];
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function isoDate(year, month, day) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

function randomPastDate(yearsAgoMax, yearsAgoMin = 0) {
  const now = new Date(2026, 6, 28); // 2026-07-28, matches project "today"
  const yearsAgo = randomInt(yearsAgoMin, yearsAgoMax);
  const month = randomInt(1, 12);
  const day = randomInt(1, 28);
  return isoDate(now.getFullYear() - yearsAgo, month, day);
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/(^\.|\.$)/g, "");
}

function phoneNumber() {
  return `+1 (555) ${randomInt(200, 999)}-${randomInt(1000, 9999)}`;
}

// ---------------------------------------------------------------------------
// Students
// ---------------------------------------------------------------------------

const FIRST_NAMES = [
  "Olivia", "Liam", "Emma", "Noah", "Ava", "Ethan", "Sophia", "Mason", "Isabella", "Lucas",
  "Mia", "Elijah", "Amelia", "James", "Charlotte", "Benjamin", "Harper", "Henry", "Evelyn", "Alexander",
  "Abigail", "Michael", "Ella", "Daniel", "Scarlett", "Jacob", "Grace", "Logan", "Chloe", "Jackson",
  "Victoria", "Sebastian", "Riley", "Aiden", "Aria", "Matthew", "Lily", "Samuel", "Zoey", "David",
  "Hannah", "Joseph", "Layla", "Carter", "Nora", "Owen", "Ellie", "Wyatt", "Sofia", "John",
  "Emily", "Luke", "Avery", "Jayden", "Mila", "Dylan", "Julia", "Grayson", "Kinsley", "Levi",
  "Ivy", "Isaac", "Naomi", "Gabriel", "Elena", "Julian", "Ruby", "Anthony", "Sadie", "Christopher",
];

const LAST_NAMES = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
  "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
  "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson",
  "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores",
  "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell", "Carter", "Roberts",
];

const GRADE_LEVELS = [
  "Kindergarten", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6",
  "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12",
];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const MEDICAL_CONDITIONS = [null, null, null, null, null, "Seasonal allergies", "Asthma", "Peanut allergy", "Requires glasses"];

const STREET_NAMES = ["Maple Ave", "Oak St", "Cedar Ln", "Birch Rd", "Elm St", "Pine Dr", "Willow Ct", "Sunset Blvd", "Lakeview Dr", "Highland Ave"];

function buildStudent(i) {
  const first = pick(FIRST_NAMES, i);
  const last = pick(LAST_NAMES, i * 7 + 3);
  const name = `${first} ${last}`;
  const gradeIndex = i % GRADE_LEVELS.length;
  const grade = GRADE_LEVELS[gradeIndex];
  const age = gradeIndex + 5;
  const birthYear = 2026 - age;
  const dob = isoDate(birthYear, randomInt(1, 12), randomInt(1, 28));
  const contactIsEmail = i % 2 === 0;
  const parent_contact = contactIsEmail
    ? `${slugify(last)}.family@example.com`
    : phoneNumber();

  return {
    name,
    grade,
    parent_contact,
    date_of_birth: dob,
    blood_group: pick(BLOOD_GROUPS, i * 3 + 1),
    medical_conditions: pick(MEDICAL_CONDITIONS, i * 5 + 2),
    address: `${randomInt(100, 9999)} ${pick(STREET_NAMES, i * 2 + 1)}, Springfield`,
    enrollment_date: randomPastDate(6, 0),
  };
}

const students = Array.from({ length: 70 }, (_, i) => buildStudent(i));

// ---------------------------------------------------------------------------
// Personnel — 30 across teaching and non-teaching roles
// ---------------------------------------------------------------------------

const STAFF_FIRST_NAMES = [
  "Amara", "Daniel", "Priya", "Lucas", "Grace", "Marcus", "Elena", "Samuel", "Nadia", "Victor",
  "Fatima", "Isaac", "Yuki", "Carlos", "Ingrid", "Tobias", "Chidi", "Renata", "Omar", "Beatrice",
  "Hiro", "Camille", "Andres", "Zainab", "Felix", "Mei", "Aaron", "Leila", "Boris", "Sana",
];

const STAFF_LAST_NAMES = [
  "Okafor", "Reyes", "Nair", "Bianchi", "Kim", "Alvarez", "Petrov", "Osei", "Haddad", "Larsen",
  "Chowdhury", "Novak", "Tanaka", "Mendez", "Sorensen", "Achebe", "Silva", "Kowalski", "Farouk", "Duval",
];

const TEACHER_DEPARTMENTS = ["Mathematics", "Science", "English", "Social Studies", "Arts", "Physical Education"];

const ROLE_PLAN = [
  { role: "Principal", department: "Administration", count: 1, qualifications: "Ed.D. Educational Leadership, 15+ Yrs Experience" },
  { role: "Vice Principal", department: "Administration", count: 1, qualifications: "M.Ed. Educational Administration" },
  { role: "Registrar", department: "Administration", count: 1, qualifications: "B.A. Business Administration, Records Management Certified" },
  { role: "Accountant", department: "Finance", count: 2, qualifications: "CPA, B.Com Accounting" },
  { role: "IT Support", department: "IT", count: 2, qualifications: "B.Sc. Computer Science, CompTIA A+" },
  { role: "Librarian", department: "Library", count: 1, qualifications: "M.L.S. Library Science" },
  { role: "Nurse", department: "Health Services", count: 1, qualifications: "RN, BSN" },
  { role: "Counselor", department: "Counseling", count: 1, qualifications: "M.A. School Counseling, Licensed Counselor" },
  { role: "Security", department: "Security", count: 3, qualifications: "Certified Security Guard, First Aid Trained" },
  { role: "Facilities", department: "Facilities", count: 3, qualifications: "Certified Facilities Technician" },
  { role: "Cafeteria Staff", department: "Facilities", count: 2, qualifications: "Food Handler's Certificate" },
  { role: "Teacher", department: null, count: 12, qualifications: null }, // department cycles TEACHER_DEPARTMENTS
];

function buildPersonnelRoster() {
  const roster = [];
  let nameIndex = 0;
  let teacherDeptIndex = 0;

  for (const plan of ROLE_PLAN) {
    for (let j = 0; j < plan.count; j++) {
      const first = pick(STAFF_FIRST_NAMES, nameIndex);
      const last = pick(STAFF_LAST_NAMES, nameIndex * 3 + 5);
      const name = `${first} ${last}`;
      const department = plan.department ?? pick(TEACHER_DEPARTMENTS, teacherDeptIndex++);
      const qualifications =
        plan.qualifications ?? `M.Ed. ${department}, Certified Educator`;

      roster.push({
        name,
        role: plan.role,
        department,
        email: `${slugify(first)}.${slugify(last)}@edudash.school`,
        phone: phoneNumber(),
        hire_date: randomPastDate(15, 1),
        qualifications,
      });
      nameIndex++;
    }
  }

  return roster;
}

const personnel = buildPersonnelRoster();

// ---------------------------------------------------------------------------
// Insert
// ---------------------------------------------------------------------------

async function main() {
  console.log(`Inserting ${students.length} students...`);
  const { data: studentRows, error: studentError } = await supabase
    .from("students")
    .insert(students)
    .select("id");
  if (studentError) throw new Error(`students insert failed: ${studentError.message}`);
  console.log(`  -> inserted ${studentRows.length} students`);

  console.log(`Inserting ${personnel.length} personnel...`);
  const { data: personnelRows, error: personnelError } = await supabase
    .from("personnel")
    .insert(personnel)
    .select("id");
  if (personnelError) throw new Error(`personnel insert failed: ${personnelError.message}`);
  console.log(`  -> inserted ${personnelRows.length} personnel`);

  const { count: totalStudents } = await supabase.from("students").select("id", { count: "exact", head: true });
  const { count: totalPersonnel } = await supabase.from("personnel").select("id", { count: "exact", head: true });
  console.log(`Done. Table totals — students: ${totalStudents}, personnel: ${totalPersonnel}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
