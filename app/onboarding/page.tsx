import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export default async function OnboardingPage() {
  const { user, profile } = await requireUser();
  if (profile.onboarded) redirect("/dashboard");
  return (
    <div className="relative min-h-dvh overflow-hidden px-4 py-6 sm:px-6 lg:py-10">
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div className="relative mx-auto max-w-3xl">
        <OnboardingWizard name={user.name} initialLanguage={profile.language} />
      </div>
    </div>
  );
}
