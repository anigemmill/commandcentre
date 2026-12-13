import { ReportImporter } from "@/components/findable-reports";
import { ButtonLink, PageHeader, Section } from "@/components/ui";

export const metadata = { title: "Findable reports · Online" };

/*
  Import Findable's PDF reports so the assistant can turn their findings into content and marketing
  actions. Online reads Findable's output; it doesn't redo Findable's analysis (product boundary).
  Until Findable's API connection exists (docs/specs/07-integration-contracts.md §4), the PDF is the
  bridge.
*/
export default function FindablePage() {
  return (
    <>
      <PageHeader
        eyebrow="Findable"
        title={<>Bring in your <em className="moment">Findable</em> reports.</>}
        description="Import the PDF reports Findable produces, then ask the assistant what they mean for your content and marketing."
        actions={<ButtonLink variant="secondary" href="/assistant">Open the assistant</ButtonLink>}
      />
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Section label="Import" index={1}>
            <div className="pt-4">
              <ReportImporter />
            </div>
          </Section>
        </div>
        <div className="flex flex-col gap-14 lg:col-span-5">
          <Section label="How it works" index={2}>
            <ol className="flex list-decimal flex-col gap-3 pl-5 pt-3 text-base">
              <li>Download the report from Findable as a PDF.</li>
              <li>Import it here. It stays in this browser tab.</li>
              <li>Ask the assistant, for example &ldquo;What should we change first?&rdquo; or &ldquo;Plan content for the gaps it found.&rdquo;</li>
            </ol>
          </Section>
          <Section label="Privacy" index={3}>
            <p className="pt-3 text-sm leading-relaxed text-muted">
              Reports are not stored. They are kept in this browser tab, sent to the AI assistant (Anthropic&apos;s Claude) only to answer your questions,
              and forgotten when you close or reload the tab. Only import a report the business has agreed can be used this way.
            </p>
          </Section>
          <Section label="Coming later" index={4}>
            <p className="pt-3 text-sm leading-relaxed text-muted">
              When Online and Findable are connected, findings arrive automatically instead of by PDF.
            </p>
          </Section>
        </div>
      </div>
    </>
  );
}
