import type { Metadata } from "next";
import { Shell } from "@/components/terminal/Shell";
import { profile } from "@/lib/data";

export const metadata: Metadata = {
  title: `${profile.name} — terminal`,
};

export default function TerminalPage() {
  return (
    <div className="desktop-bg min-h-[100svh] p-0 text-bone-100 sm:p-5 lg:p-7">
      <Shell />
    </div>
  );
}
