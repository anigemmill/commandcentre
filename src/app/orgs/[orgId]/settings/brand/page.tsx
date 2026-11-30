import { BASE_PATH } from "@/base-path";
import { BrandEditor } from "@/components/brand-editor";
import { LogoForm } from "@/components/logo-form";
import { PageHeader, Section } from "@/components/ui";
import { requirePrincipal } from "@/server/auth/session";
import { org, orgBrand, orgLogo } from "@/server/data";
import { storageMode } from "@/server/env";
import { buildTheme, contrast } from "@/design/theme";

export const metadata = { title: "Brand · Online" };

export default async function BrandSettings({ params }: { params: Promise<{ orgId: string }> }) {
  const p = await requirePrincipal();
  const { orgId } = await params;
  const [o, b, logo] = await Promise.all([org(p.userId, orgId), orgBrand(p.userId, orgId), orgLogo(p.userId, orgId)]);
  if (!o) return null;
  const canEdit = o.org_role === "owner" || o.org_role === "admin";
  // Logos are shown as uploaded. A transparent logo that barely differs from the navigation's calm
  // colour (where it sits) gets a warning here instead of a forced background.
  const nav = buildTheme(b).light["--cc-surface-muted"];
  const hardToSee = !!logo && logo.transparent && contrast(logo.meanHex, nav) < 3;
  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Brand"
        description="Online takes on your business's colours and logo. The layout stays the same for everyone; colours are checked automatically so every screen stays readable."
      />
      <div className="flex flex-col gap-16">
        <Section label="Logo" index={1} className="max-w-2xl">
          <div className="pt-6">
            <LogoForm
              orgId={orgId}
              orgName={o.name}
              canEdit={canEdit}
              enabled={storageMode() !== "none"}
              hardToSee={hardToSee}
              current={logo ? `${BASE_PATH}/orgs/${orgId}/logo?v=${logo.sha256.slice(0, 16)}` : null}
            />
          </div>
        </Section>
        <Section label="Colours" index={2}>
          <div className="pt-6">
            <BrandEditor
              orgId={orgId}
              orgName={o.name}
              canEdit={canEdit}
              custom={b.custom}
              initial={{ brand: b.brand, highlight: b.highlight, action: b.action ?? "", canvas: b.canvas ?? "", ink: b.ink ?? "", soft: b.soft ?? "" }}
            />
          </div>
        </Section>
      </div>
    </>
  );
}
