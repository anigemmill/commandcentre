import { DemoFrame } from "@/components/demo-frame";
import { currentBrand, demoView } from "@/lib/demo/brand";

/* The Outside In Command Centre colours (owner, 13 Dec 2026: keep the Outside In branding). */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const brand = await currentBrand();
  return <DemoFrame brand={brand} attention={(await demoView(brand)).counts.overdue}>{children}</DemoFrame>;
}
