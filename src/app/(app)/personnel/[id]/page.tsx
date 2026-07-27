import { notFound } from "next/navigation";
import { getPersonnelById } from "@/lib/actions/personnel";
import { PersonnelProfileView } from "@/components/profile/personnel-profile-view";

export const dynamic = "force-dynamic";

export default async function PersonnelProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const person = await getPersonnelById(id);

  if (!person) notFound();

  return <PersonnelProfileView person={person} />;
}
