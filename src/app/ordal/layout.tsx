import { AdminShell } from "@/components/admin/AdminShell";

export default function OrdalLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
