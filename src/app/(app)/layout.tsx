import { DemoFrame } from "@/components/demo-frame";
import { themeCss, TE_PUIA_DEMO_BRAND } from "@/design/theme";
import { currentBrand } from "@/lib/demo/brand";
import { demoData } from "@/lib/demo/data";

/* Te Puia Group's own palette (forest, ivory, sage) through the theme engine, as any organisation's would be. */
const THEME = themeCss(TE_PUIA_DEMO_BRAND);

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const brand = await currentBrand();
  return (
    <>
      <style>{THEME}</style>
      <DemoFrame brand={brand} attention={demoData(undefined, brand).counts.overdue}>{children}</DemoFrame>
    </>
  );
}
