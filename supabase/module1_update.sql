-- Module 1: Centralized Profiles & Data Management
-- Run this once in the Supabase Dashboard: Project -> SQL Editor -> New query -> paste -> Run.
-- Safe to re-run: every column addition is guarded with IF NOT EXISTS.

alter table public.students
  add column if not exists date_of_birth date,
  add column if not exists blood_group text,
  add column if not exists medical_conditions text,
  add column if not exists address text,
  add column if not exists enrollment_date date;

alter table public.personnel
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists hire_date date,
  add column if not exists qualifications text;
