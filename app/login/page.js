import AuthShell from "@/components/AuthShell";
import LoginForm from "@/components/LoginForm";

export const metadata = { title: "Masuk · AsramaPass" };

export default function LoginPage({ searchParams }) {
  return (
    <AuthShell>
      <LoginForm registered={Boolean(searchParams?.registered)} />
    </AuthShell>
  );
}
