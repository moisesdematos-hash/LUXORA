import { Suspense } from "react";
import { NewProjectWizard } from "@/components/wizard/NewProjectWizard";

export default function NovoProjetoPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-sm border border-[#D8CBB8]/60 bg-white p-10 text-sm text-[#858585]">
          A carregar estúdio de criação...
        </div>
      }
    >
      <NewProjectWizard />
    </Suspense>
  );
}
