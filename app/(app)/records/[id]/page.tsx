"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { RecordForm, RecordFormValues } from "@/components/RecordForm";

type Flat = { _id: string; flatNo: string; tenantName: string; active: boolean };

export default function EditRecordPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const [flats, setFlats] = useState<Flat[]>([]);
  const [initial, setInitial] = useState<Partial<RecordFormValues> | null>(null);

  useEffect(() => {
    (async () => {
      const [fr, rr] = await Promise.all([
        fetch("/api/flats"),
        fetch(`/api/records/${id}`),
      ]);
      const fd = await fr.json();
      const rd = await rr.json();
      setFlats(fd.flats || []);
      if (rd.record) {
        setInitial({
          _id: rd.record._id,
          flat: rd.record.flat?._id || rd.record.flat,
          month: rd.record.month,
          year: rd.record.year,
          billDate: rd.record.billDate,
          elecPrevReading: rd.record.elecPrevReading,
          elecPresentReading: rd.record.elecPresentReading,
          elecUnitRate: rd.record.elecUnitRate,
          waterBill: rd.record.waterBill,
          monthlyRent: rd.record.monthlyRent,
          serviceCharge: rd.record.serviceCharge,
          others: rd.record.others,
          othersNote: rd.record.othersNote,
          dueCarriedOver: rd.record.dueCarriedOver,
          paidAmount: rd.record.paidAmount,
          paymentDate: rd.record.paymentDate,
          notes: rd.record.notes,
        });
      }
    })();
  }, [id]);

  async function submit(v: RecordFormValues) {
    const r = await fetch(`/api/records/${id}`, {
      method: "PATCH",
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
      <h1 className="text-2xl font-semibold mb-5">Edit rent record</h1>
      {!initial ? (
        <div className="card p-8 text-center text-sm" style={{ color: "var(--muted)" }}>Loading…</div>
      ) : (
        <RecordForm
          initial={initial}
          flats={flats}
          onSubmit={submit}
          onCancel={() => router.push("/records")}
          submitLabel="Save changes"
        />
      )}
    </div>
  );
}
