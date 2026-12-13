import { DemoFrame } from "@/components/demo-frame";
import { currentBrand } from "@/lib/demo/brand";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  return <DemoFrame brand={await currentBrand()}>{children}</DemoFrame>;
}
