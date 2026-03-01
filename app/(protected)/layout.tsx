import { AppShell } from "@/components/app-shell"
import { NetworkStatus } from "@/components/network-status"

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <NetworkStatus />
      <AppShell>{children}</AppShell>
    </>
  )
}
