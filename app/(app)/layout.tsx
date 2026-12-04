import { Shell } from "@/components/Shell";
import { dbConnect } from "@/lib/mongodb";
import { Settings } from "@/models/Settings";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  let buildingName = "";
  try {
    await dbConnect();
    const s = await Settings.findOne({ key: "global" }).lean<{ buildingName?: string }>();
    buildingName = s?.buildingName || "";
  } catch {
    buildingName = "";
  }
  return <Shell buildingName={buildingName}>{children}</Shell>;
}
