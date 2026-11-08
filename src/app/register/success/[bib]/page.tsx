import { SuccessTicket } from "@/components/register/SuccessTicket";

export default async function SuccessPage({
  params,
}: {
  params: Promise<{ bib: string }>;
}) {
  const { bib } = await params;
  return <SuccessTicket bib={bib} />;
}
