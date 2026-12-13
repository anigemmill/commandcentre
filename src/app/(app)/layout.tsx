import { DemoFrame } from "@/components/demo-frame";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <DemoFrame>{children}</DemoFrame>;
}
