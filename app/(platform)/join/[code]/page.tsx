import type { Metadata } from "next";

import Layout from "@/components/layout";
import { TextLink } from "@/components/ui/text-link";
import { getInvite } from "@/lib/class/server";
import whoami from "@/lib/user/whoami";

import JoinForm from "./join-form";

export const metadata: Metadata = {
  title: "Pievienoties klasei",
  description: "Skolotājs aicina pievienoties klasei programme.lv.",
  robots: { index: false },
};

export default async function JoinPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const [invite, me] = await Promise.all([getInvite(code), whoami()]);

  if (invite.status !== "success") {
    return (
      <Layout active="classes">
        <div className="flex max-w-xl flex-col gap-2 py-4">
          <h1 className="text-2xl font-medium">Klase netika atrasta</h1>
          <p className="text-default-700">
            Pārbaudiet, vai saite ir pareiza, vai palūdziet skolotājam jaunu.
          </p>
        </div>
      </Layout>
    );
  }

  const { class_id, class_name, teacher_name, joined, own } = invite.data;
  return (
    <Layout active="classes">
      <div className="flex max-w-xl flex-col gap-4 py-4">
        <div>
          <h1 className="wrap-anywhere text-2xl font-medium">
            {joined || own ? class_name : `Pievienoties klasei "${class_name}"`}
          </h1>
          <p className="text-default-600">Klasi vada {teacher_name}</p>
        </div>
        {joined || own ? (
          <p>
            {own ? "Šī ir jūsu klase." : "Jūs jau esat šajā klasē."}{" "}
            <TextLink href={`/classes/${class_id}`}>Atvērt klasi</TextLink>
          </p>
        ) : (
          <JoinForm code={code} user={me.data} />
        )}
      </div>
    </Layout>
  );
}
