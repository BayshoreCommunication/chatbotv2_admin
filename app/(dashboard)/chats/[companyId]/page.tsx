import { getCompanyVisitorsAction } from "@/app/actions/chat";
import OrgChatHistoryView from "@/components/chatsHistory/OrgChatHistoryView";
import { notFound } from "next/navigation";

export default async function CompanyChatHistoryPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const res = await getCompanyVisitorsAction(companyId);

  if (!res.ok || !res.data) {
    notFound();
  }

  const { company_name, company_email, visitors } = res.data;

  return (
    <OrgChatHistoryView
      companyId={companyId}
      companyName={company_name}
      companyEmail={company_email}
      initialVisitors={visitors}
    />
  );
}
