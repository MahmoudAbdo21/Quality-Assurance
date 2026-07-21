import { notFound } from "next/navigation";
import CertificateDocument from "@/components/public/CertificateDocument";
import PrintButton from "@/components/public/PrintButton";
import { isAdminAuthenticated } from "@/lib/auth/admin";
import { getVisitorId } from "@/lib/auth/visitor";
import { findRegistrationForCertificate } from "@/lib/repositories/public-repository";
import { uuidSchema } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = { params: Promise<{ registrationId: string }> };

export default async function CertificatePage({ params }: Props) {
  const { registrationId } = await params;
  const parsed = uuidSchema.safeParse(registrationId);
  if (!parsed.success) notFound();

  const registration = await findRegistrationForCertificate(parsed.data);
  if (!registration) notFound();

  const admin = await isAdminAuthenticated();
  const visitorId = admin ? null : await getVisitorId().catch(() => null);
  if (!admin && visitorId !== registration.visitorId) notFound();

  return (
    <main className="certificate-page">
      <CertificateDocument registration={registration} />
      <div className="print-page-actions">
        <PrintButton />
        <a href={admin ? "/admin" : "/"} className="small-btn muted">العودة</a>
      </div>
    </main>
  );
}
