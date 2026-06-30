import { Suspense } from "react";
import AuthShell from "@/components/AuthShell";
import Link from "next/link";
import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; check_email?: string }>;
}) {
  const sp = await searchParams;
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to read and keep your dreams."
      footer={
        <>
          New here?{" "}
          <Link
            href="/signup"
            className="font-medium text-[var(--color-indigo)] hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      {sp.check_email ? (
        <div className="mb-4 rounded-xl bg-[var(--color-chip)] px-4 py-3 text-[13px] text-[var(--color-ink-soft)]">
          Check your email to confirm your account, then sign in.
        </div>
      ) : null}
      <Suspense>
        <LoginForm next={sp.next} />
      </Suspense>
    </AuthShell>
  );
}
