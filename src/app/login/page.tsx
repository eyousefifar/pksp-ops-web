import { LoginScreen } from "@/domains/auth";

type LoginPageProps = {
  searchParams?: Promise<{
    next?: string;
    signedOut?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return <LoginScreen nextPath={params?.next ?? "/"} signedOut={params?.signedOut === "1"} />;
}
