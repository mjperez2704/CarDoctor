// src/app/(flash)/layout.tsx

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { X } from "lucide-react";

export default function FlashLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-background px-4 sm:px-6">
        <h1 className="text-xl font-semibold text-foreground">Orden de Servicio Flash</h1>
        <Button asChild variant="ghost" size="icon">
            <Link href="/dashboard">
                <X className="h-5 w-5" />
                <span className="sr-only">Cerrar</span>
            </Link>
        </Button>
      </header>
      <main className="flex-1 p-4 sm:p-6">
        {children}
      </main>
    </div>
  );
}
