import { getAllItems } from "@/lib/registry";
import RegistryTable from "./components/RegistryTable";
import Header from "@/components/Header";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default function RegistryAdminPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  const items = getAllItems();

  return (
    <main className="max-w-5xl mx-auto">
      <Header returnLink="/" />
      <h1 className="text-xl font-semibold p-2">Registry Audit</h1>
      <RegistryTable items={items} />
    </main>
  );
}
