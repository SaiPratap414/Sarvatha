"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <span className="text-2xl font-bold text-primary tracking-tight">SARVATHA</span>
        </Link>
        <nav className="flex items-center space-x-6">
          <Link href="/dashboard/vendors" className="text-sm font-medium transition-colors hover:text-primary">
            Vendors
          </Link>
          {session ? (
            <div className="flex items-center space-x-4">
              <Link href={session.user.role === "VENDOR" ? "/vendor" : session.user.role === "ADMIN" ? "/admin" : "/dashboard"}>
                <Button variant="outline">Dashboard</Button>
              </Link>
              <Button onClick={() => signOut()} variant="secondary">Log out</Button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link href="/auth/login">
                <Button variant="ghost">Log in</Button>
              </Link>
              <Link href="/auth/register">
                <Button>Sign up</Button>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
