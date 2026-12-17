"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { LockKeyhole, LogIn } from "lucide-react";
import {
  formatSupabaseError,
  isSupabaseConfigured,
  supabase,
} from "@/lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) router.replace("/admin");
    });
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!isSupabaseConfigured || !supabase) {
      setError("Supabase is not configured.");
      return;
    }

    setSubmitting(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    if (authError) {
      setError(formatSupabaseError(authError));
      return;
    }

    router.replace("/admin");
  };

  return (
    <main className="grid min-h-screen place-items-center bg-[#0A0A0A] px-4 py-10">
      <section className="w-full max-w-md border border-white/10 bg-[#161616] p-6 shadow-2xl sm:p-8">
        <div className="mb-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#D4AF37]">
            <LockKeyhole size={20} />
          </span>
          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#D4AF37]">
            Secure access
          </p>
          <h1 className="mt-2 font-display text-3xl text-[#F5F2EB]">
            Admin Portal
          </h1>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-xs text-[#9E9A90]" htmlFor="admin-email">
              Email
            </label>
            <input
              autoComplete="email"
              className="h-12 w-full border border-white/10 bg-[#0F0F0F] px-4 text-sm text-[#F5F2EB] outline-none focus:border-[#D4AF37]/60"
              id="admin-email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </div>
          <div>
            <label className="mb-2 block text-xs text-[#9E9A90]" htmlFor="admin-password">
              Password
            </label>
            <input
              autoComplete="current-password"
              className="h-12 w-full border border-white/10 bg-[#0F0F0F] px-4 text-sm text-[#F5F2EB] outline-none focus:border-[#D4AF37]/60"
              id="admin-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>
          {error && (
            <p className="border border-red-400/20 bg-red-400/5 px-3 py-2 text-xs text-red-300" role="alert">
              {error}
            </p>
          )}
          <button
            className="flex h-12 w-full items-center justify-center gap-2 bg-[#D4AF37] text-xs font-bold uppercase tracking-[0.14em] text-[#0A0A0A] disabled:opacity-60"
            disabled={submitting}
            type="submit"
          >
            <LogIn size={16} />
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
