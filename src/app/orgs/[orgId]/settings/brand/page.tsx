import { BrandEditor } from "@/components/brand-editor";
import { PageHeader } from "@/components/ui";
import { requirePrincipal } from "@/server/auth/session";
import { org, orgBrand } from "@/server/data";

export const metadata = { title: "Brand · Online" };

export default async function BrandSettings({ params }: { params: Promise<{ orgId: string }> }) {
  const p = await requirePrincipal();
  const { orgId } = await params;
  const [o, b] = await Promise.all([org(p.userId, orgId), orgBrand(p.userId, orgId)]);
  if (!o) return null;
  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Brand"
        description="Online takes on your business's colours. The layout stays the same for everyone; colours are checked automatically so every screen stays readable."
      />
      <BrandEditor
        orgId={orgId}
        orgName={o.name}
        canEdit={o.org_role === "owner" || o.org_role === "admin"}
        initial={{ brand: b.brand, highlight: b.highlight, canvas: b.custom ? (b.canvas ?? "") : "" }}
      />
    </>
  );
}
