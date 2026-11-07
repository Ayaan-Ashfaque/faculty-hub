import type { Metadata } from "next";
import { FfcsMaker } from "@/components/slots/FfcsMaker";

export const metadata: Metadata = {
  title: "FFCS Maker",
  description: "Practise your FFCS timetable and see which faculty fit before registration.",
};

export default function FfcsPage() {
  return (
    <div className="wrap py-6">
      <h1 className="text-[28px] font-bold leading-tight text-ink">FFCS Maker</h1>
      <p className="mt-2 text-sm text-ink-2">
        This is practice only and does not register you for anything. Everything stays on this device.
      </p>
      <FfcsMaker />
    </div>
  );
}
