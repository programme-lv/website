import type { Metadata } from "next";

import Layout from "@/components/layout";
import { TextLink } from "@/components/ui/text-link";

export const metadata: Metadata = {
  title: "Lapa nav atrasta",
};

export default function NotFound() {
  return (
    <Layout>
      <div className="flex flex-col gap-3 py-8">
        <h1 className="text-2xl font-medium">Lapa nav atrasta</h1>
        <p className="text-default-700">Iespējams, saite ir nepilnīga vai lapa ir dzēsta.</p>
        <p>
          <TextLink href="/tasks">Visi uzdevumi</TextLink>
        </p>
      </div>
    </Layout>
  );
}
