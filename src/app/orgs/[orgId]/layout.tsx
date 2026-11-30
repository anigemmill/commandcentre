import { notFound } from "next/navigation";
import { z } from "zod";
import { signOut } from "@/app/actions";
import { AppFrame } from "@/components/sidebar";
import { requirePrincipal } from "@/server/auth/session";
import { BASE_PATH } from "@/base-path";
import { buildTheme, contrast, themeCss } from "@/design/theme";
import { me, myOrgs, orgBrand, orgLogo, workspaces } from "@/server/data";

export default async function OrgLayout({ params, children }: { params: Promise<{ orgId: string }>; children: React.ReactNode }) {
  const p = await requirePrincipal();
  const { orgId } = await params;
  if (!z.uuid().safeParse(orgId).success) notFound();
  const [person, orgs] = await Promise.all([me(p.userId), myOrgs(p.userId)]);
  const org = orgs.find((o) => o.id === orgId);
  if (!org || !person) notFound();
  const [spaces, brand, logo] = await Promise.all([workspaces(p.userId, orgId), orgBrand(p.userId, orgId), orgLogo(p.userId, orgId)]);
  // The sidebar is the page colour. A logo that doesn't stand out on it sits on a tile: the brand
  // colour for a light logo, a plain light tile otherwise.
  const theme = buildTheme(brand).light;
  const tile = (mean: string) =>
    contrast(mean, theme["--cc-bg"]) >= 3 ? null : contrast(mean, theme["--cc-brand"]) >= 3 ? ("brand" as const) : ("surface" as const);
  return (
    <>
      {/* This organisation's palette, generated from its brand colours (validated hex only). */}
      <style dangerouslySetInnerHTML={{ __html: themeCss(brand) }} />
      <AppFrame
      nav={{
        orgId,
        orgName: org.name,
        orgRole: org.org_role,
        multipleOrgs: orgs.length > 1,
        personName: person.display_name,
        personEmail: person.email,
        workspaces: spaces.map((w) => ({ id: w.id, name: w.name })),
        signOut,
        devSession: p.via === "development",
        canEditBrand: org.org_role === "owner" || org.org_role === "admin",
        logo: logo && {
          url: `${BASE_PATH}/orgs/${orgId}/logo?v=${logo.sha256.slice(0, 16)}`,
          width: logo.width,
          height: logo.height,
          tile: tile(logo.meanHex),
        },
      }}
    >
      {children}
      </AppFrame>
    </>
  );
}
