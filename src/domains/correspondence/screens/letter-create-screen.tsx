import { LetterForm } from "../components/letter-form";
import { correspondenceCopy } from "../copy";

export function LetterCreateScreen() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-xl font-semibold">{correspondenceCopy.create}</h1>
      <LetterForm />
    </div>
  );
}
