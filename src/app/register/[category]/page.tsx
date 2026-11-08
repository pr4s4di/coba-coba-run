import { RegistrationForm } from "@/components/register/RegistrationForm";

export default async function RegisterCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  return <RegistrationForm category={category} />;
}
