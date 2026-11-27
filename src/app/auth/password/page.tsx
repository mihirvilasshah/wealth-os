import { requireAssuredUser } from "@/lib/auth";
import { SetPasswordForm } from "@/app/login/forms";

export default async function PasswordPage() {
  await requireAssuredUser();
  return <main className="mx-auto max-w-lg space-y-5 px-6 py-16"><p className="eyebrow">WEALTHOS / account security</p><h1 className="text-3xl font-semibold">Set your account password</h1><p className="text-sm text-muted-foreground">Choose a unique WEALTHOS password of at least 12 characters.</p><SetPasswordForm /></main>;
}
