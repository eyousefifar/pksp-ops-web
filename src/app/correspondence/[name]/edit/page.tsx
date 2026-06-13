import { LetterForm } from "@/domains/correspondence/components/letter-form";
import { getLetterDetail } from "@/domains/correspondence/adapters/frappe/get-letter-detail";
import { correspondenceLetterSchema } from "@/domains/correspondence/model";
import { notFound } from "next/navigation";
import { correspondenceCopy } from "@/domains/correspondence/copy";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function LetterEditPage({ params }: PageProps) {
  const { name } = await params;
  let letter: ReturnType<typeof correspondenceLetterSchema.parse> | null = null;

  try {
    const raw = await getLetterDetail(decodeURIComponent(name));
    letter = correspondenceLetterSchema.parse(raw);
  } catch {
    notFound();
  }

  if (!letter) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{correspondenceCopy.edit}</h1>
      <LetterForm
        initialData={{
          title: letter.title,
          letter_type: letter.letter_type,
          subject: letter.subject ?? "",
          body: letter.body ?? "",
          sender: letter.sender ?? "",
          recipient: letter.recipient ?? "",
          status: letter.status,
          priority: letter.priority,
          project: letter.project ?? "",
          department: letter.department ?? "",
          name: letter.name,
        }}
      />
    </div>
  );
}
