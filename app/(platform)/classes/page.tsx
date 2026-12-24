import type { Metadata } from "next";
import { redirect } from "next/navigation";

import Layout from "@/components/layout";
import { TextLink } from "@/components/ui/text-link";
import { listAssignments, listClasses } from "@/lib/class/server";
import whoami from "@/lib/user/whoami";

import CreateClassForm from "./create-class-form";

export const metadata: Metadata = {
  title: "Klases",
};

export default async function ClassesPage() {
  const me = await whoami();
  if (!me.data) redirect("/login?redirect=/classes");

  return (
    <Layout active="classes">
      <div className="flex flex-col gap-4 py-4">
        <h1 className="text-2xl font-medium">Klases</h1>
        {me.data.is_teacher ? <TeacherClasses /> : <JoinedClasses />}
      </div>
    </Layout>
  );
}

async function TeacherClasses() {
  const classes = await listClasses();
  if (classes.status !== "success") return <p>Neizdevās ielādēt klases.</p>;

  return (
    <>
      {classes.data.length === 0 ? (
        <p className="max-w-[60ch] text-default-700">
          Izveidojiet klasi, nosūtiet skolēniem saiti un izvēlieties uzdevumus.
          Klases lapā redzēsiet, kurš ko ir izpildījis.
        </p>
      ) : (
        <ClassLinks
          items={classes.data.map((item) => ({
            id: item.id,
            name: item.name,
            note: `Skolēni: ${item.member_count}, uzdevumi: ${item.task_count}`,
          }))}
        />
      )}
      <CreateClassForm />
    </>
  );
}

async function JoinedClasses() {
  const assignments = await listAssignments();
  if (assignments.status !== "success") return <p>Neizdevās ielādēt klases.</p>;

  return (
    <>
      {assignments.data.length > 0 && (
        <ClassLinks
          items={assignments.data.map((item) => ({
            id: item.class_id,
            name: item.class_name,
            note: `Klasi vada ${item.teacher_name}`,
          }))}
        />
      )}
      <p className="max-w-[60ch] text-default-700">
        Lai pievienotos klasei, atveriet skolotāja atsūtīto saiti. Klases veido
        skolotāji: ja mācāt programmēšanu, uzrakstiet mums, un mēs jūsu kontam
        to atļausim. E-pasta adrese ir lapas apakšā.
      </p>
    </>
  );
}

function ClassLinks({ items }: { items: { id: number; name: string; note: string }[] }) {
  return (
    <ul className="divide-y divide-zinc-200 rounded-sm border border-zinc-200 bg-white">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-2.5"
        >
          <TextLink href={`/classes/${item.id}`} weight="medium">
            {item.name}
          </TextLink>
          <span className="text-sm text-default-600">{item.note}</span>
        </li>
      ))}
    </ul>
  );
}
