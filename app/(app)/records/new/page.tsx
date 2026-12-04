"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { RecordForm, RecordFormValues } from "@/components/RecordForm";

type Flat = { _id: string; flatNo: string; tenantName: string; active: boolean };

export default function NewRecordPage() {
  const router = useRouter();
  const [flats, setFlats] = useState<Flat[]>([]);

  useEffect(() => {
    fetch("/api/flats").then((r) => r.json()).then((d) => setFlats(d.flats || []));
  }, []);

  async function submit(v: RecordFormValues) {
    const r = await fetch("/api/records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(v),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Save failed");
    router.push("/records");
    router.refresh();
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-4">
        <Link href="/records" className="btn btn-ghost" style={{ padding: "0.3rem 0.6rem" }}>
          <ChevronLeft size={16} /> Back
        </Link>
      </div>
      <h1 className="text-2xl font-semibold mb-5">New rent record</h1>
      {flats.filter((f) => f.active).length === 0 ? (
        <div className="card p-6 text-center">
          <p className="mb-3">You need at least one active flat before adding a record.</p>
          <Link href="/flats" className="btn btn-primary">Go to flats</Link>
        </div>
      ) : (
        <RecordForm
          flats={flats}
          onSubmit={submit}
          onCancel={() => router.push("/records")}
          submitLabel="Create record"
        />
      )}
    </div>
  );
}
