import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import Layout from "@/components/layout";
import { getClass, listAssignments } from "@/lib/class/server";
import { formatDate } from "@/lib/datetime";
import whoami from "@/lib/user/whoami";

import PupilView from "./pupil-view";
import TeacherView from "./teacher-view";

export const metadata: Metadata = {
  title: "Klase",
};

export default async function ClassPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const me = await whoami();
  if (!me.data) redirect(`/login?redirect=/classes/${encodeURIComponent(id)}`);

  // The same address works for the teacher and for the pupils. The backend
  // reports somebody else's class as missing.
  const owned = await getClass(id);
  if (owned.status === "success") {
    return (
      <Layout active="classes">
        <TeacherView details={owned.data} />
      </Layout>
    );
  }

  const assignments = await listAssignments();
  const joined =
    assignments.status === "success"
      ? assignments.data.find((item) => String(item.class_id) === id)
      : undefined;
  if (!joined) notFound();

  return (
    <Layout active="classes">
      <PupilView assignment={joined} today={formatDate(new Date())} />
    </Layout>
  );
}
