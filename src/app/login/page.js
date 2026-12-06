import AuthLayout from "@/components/auth/AuthLayout";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return <AuthLayout mode="login" />;
}
