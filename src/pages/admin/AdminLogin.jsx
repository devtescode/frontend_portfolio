import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useLogin } from "@/hooks/useAuthMutations";
import { checkAdminRegistration, registerAdmin } from "@/features/auth/api";

const registrationStatusKey = ["admin-registration-status"];

const AdminLogin = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "", confirmPassword: "" });
  // Keep passwords readable while typing; the eye button can mask them if desired.
  const [showPassword, setShowPassword] = useState(true);
  const [showConfirmPassword, setShowConfirmPassword] = useState(true);

  const registrationStatus = useQuery({
    queryKey: registrationStatusKey,
    queryFn: checkAdminRegistration,
    retry: 1,
    staleTime: 0,
  });

  const loginMutation = useLogin({
    onSuccess: (data) => {
      toast({ title: "Welcome back", description: data.message });
      navigate("/admin");
    },
    onError: (error) => {
      toast({
        title: "Sign in failed",
        description: error.message || "Check your details and try again.",
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: registerAdmin,
    onSuccess: async (data) => {
      setFormData((current) => ({ ...current, password: "", confirmPassword: "" }));
      toast({ title: "Admin account created", description: data.message });
      await queryClient.invalidateQueries({ queryKey: registrationStatusKey });
    },
    onError: async (error) => {
      toast({
        title: "Registration failed",
        description: error.message || "We couldn’t create the admin account. Please try again.",
        variant: "destructive",
      });
      await queryClient.invalidateQueries({ queryKey: registrationStatusKey });
    },
  });

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  const isChecking = registrationStatus.isPending || registrationStatus.isFetching;
  const isRegistering = registrationStatus.isSuccess && !registrationStatus.data?.isAdminRegistered;
  const isSubmitting = loginMutation.isPending || registerMutation.isPending;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isRegistering) {
      if (formData.password.length < 8) {
        toast({ title: "Password is too short", description: "Use at least 8 characters.", variant: "destructive" });
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        toast({ title: "Passwords don’t match", description: "Enter the same password in both fields.", variant: "destructive" });
        return;
      }
      registerMutation.mutate({ email: formData.email, password: formData.password });
      return;
    }
    loginMutation.mutate({ email: formData.email, password: formData.password });
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#eef1f8] px-4 py-8 text-slate-900 sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="absolute -bottom-40 -right-20 h-[30rem] w-[30rem] rounded-full bg-sky-200/50 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.18] [background-image:radial-gradient(#667085_0.7px,transparent_0.7px)] [background-size:22px_22px]" />
      </div>

      <Link to="/" className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:left-8 sm:top-8">
        <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Back to portfolio</span><span className="sm:hidden">Portfolio</span>
      </Link>

      <div className="relative my-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_32px_100px_-40px_rgba(24,39,75,0.35)] lg:min-h-[650px] lg:grid-cols-[0.88fr_1.12fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#111a35] p-10 text-white lg:flex xl:p-12">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(116,100,255,0.38),transparent_35%),linear-gradient(145deg,transparent_35%,rgba(29,115,191,0.22))]" />
          <div aria-hidden="true" className="absolute -right-24 top-32 h-80 w-80 rounded-full border border-white/[0.08]" />
          <div aria-hidden="true" className="absolute -right-10 top-46 h-64 w-64 rounded-full border border-white/[0.1]" />
          <div aria-hidden="true" className="absolute -right-2 top-64 h-44 w-44 rounded-full border border-white/[0.12]" />

          <div className="relative z-10 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-400 to-sky-400 text-lg font-bold shadow-lg shadow-indigo-950/40">P</span>
            <div>
              <p className="text-sm font-semibold tracking-[0.16em]">PORTFOLIO</p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-indigo-200/70">Creator console</p>
            </div>
          </div>

          <div className="relative z-10 my-14">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1.5 text-xs text-indigo-100/80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.8)]" /> A space for your best work
            </div>
            <h1 className="max-w-sm text-4xl font-semibold leading-[1.1] tracking-tight xl:text-[2.8rem]">
              Create with focus. <span className="text-indigo-300">Share with confidence.</span>
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300/75">
              Your portfolio studio is ready when you are. Sign in to curate projects and make your next idea visible.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-300/60">
            <span>TESLIM AGBOOLA · PORTFOLIO</span>
            <ShieldCheck className="h-4 w-4 text-emerald-300/80" />
          </div>
        </aside>

        <section className="flex min-h-[600px] flex-col justify-center px-6 py-16 sm:px-12 lg:px-14 xl:px-20">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-9 flex items-center gap-3 lg:hidden">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 text-lg font-bold text-white shadow-lg shadow-indigo-200">P</span>
              <span className="text-sm font-bold tracking-[0.15em] text-slate-800">PORTFOLIO <span className="font-medium tracking-normal text-slate-400">/ Admin</span></span>
            </div>

            {isChecking ? (
              <div className="flex min-h-[25rem] flex-col items-center justify-center text-center" role="status" aria-live="polite">
                <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><span className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" /></span>
                <h2 className="text-lg font-semibold text-slate-900">Preparing your workspace</h2>
                <p className="mt-2 text-sm text-slate-500">Checking whether an admin account is set up.</p>
              </div>
            ) : registrationStatus.isError ? (
              <div className="flex min-h-[25rem] flex-col items-center justify-center text-center">
                <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600"><ShieldCheck className="h-6 w-6" /></span>
                <h2 className="text-xl font-semibold text-slate-900">Workspace unavailable</h2>
                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">We couldn’t check the admin setup. Check your connection and try again.</p>
                <Button type="button" onClick={() => registrationStatus.refetch()} className="mt-7 h-11 rounded-xl bg-slate-900 px-5 text-white hover:bg-slate-700">Try again <ArrowRight className="h-4 w-4" /></Button>
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                    {isRegistering ? <KeyRound className="h-5 w-5" /> : <LockKeyhole className="h-5 w-5" />}
                  </div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.17em] text-indigo-600">{isRegistering ? "First-time setup" : "Admin workspace"}</p>
                  <h2 className="text-3xl font-semibold tracking-tight text-slate-950">{isRegistering ? "Create your account" : "Welcome back"}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {isRegistering ? "No admin account exists yet. Set up the account that will manage this portfolio." : "Enter your email and password to continue."}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-semibold text-slate-700">Email address</Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                      <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-11 text-slate-950 caret-indigo-600 placeholder:text-slate-400 focus-visible:border-indigo-400 focus-visible:ring-indigo-500/25" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-semibold text-slate-700">Password</Label>
                    <div className="relative">
                      <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                      <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={isRegistering ? "new-password" : "current-password"} placeholder={isRegistering ? "At least 8 characters" : "Enter your password"} value={formData.password} onChange={handleChange} required className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-11 pr-12 text-slate-950 caret-indigo-600 placeholder:text-slate-400 focus-visible:border-indigo-400 focus-visible:ring-indigo-500/25" />
                      <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {isRegistering && (
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className="text-sm font-semibold text-slate-700">Confirm password</Label>
                      <div className="relative">
                        <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                        <Input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" placeholder="Enter your password again" value={formData.confirmPassword} onChange={handleChange} required className="h-12 rounded-xl border-slate-200 bg-slate-50/70 pl-11 pr-12 text-slate-950 caret-indigo-600 placeholder:text-slate-400 focus-visible:border-indigo-400 focus-visible:ring-indigo-500/25" />
                        <button type="button" onClick={() => setShowConfirmPassword((visible) => !visible)} aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      <p className="text-xs text-slate-500">Use at least 8 characters for a stronger password.</p>
                    </div>
                  )}

                  <Button type="submit" disabled={isSubmitting} className="mt-2 h-12 w-full rounded-xl bg-indigo-600 font-semibold text-white shadow-lg shadow-indigo-200/70 transition hover:bg-indigo-700 disabled:opacity-60">
                    {isSubmitting ? (
                      <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" /> {isRegistering ? "Creating account…" : "Signing in…"}</>
                    ) : (
                      <>{isRegistering ? "Create admin account" : "Sign in to dashboard"} <ArrowRight className="h-4 w-4" /></>
                    )}
                  </Button>
                </form>

                <div className="mt-7 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  {isRegistering ? "Your account is protected with encrypted credentials." : "Protected access for the portfolio administrator."}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default AdminLogin;
