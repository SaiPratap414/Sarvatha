"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Calendar, Users, Briefcase, LayoutDashboard, Settings } from "lucide-react";
import { useSession } from "next-auth/react";

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role;

  const routes = {
    CUSTOMER: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/events/create", label: "Create Event", icon: Calendar },
      { href: "/dashboard/vendors", label: "Discover Vendors", icon: Briefcase },
      { href: "/dashboard/guests", label: "Guest List", icon: Users },
    ],
    VENDOR: [
      { href: "/vendor", label: "Dashboard", icon: LayoutDashboard },
      { href: "/vendor/services", label: "My Services", icon: Briefcase },
    ],
    ADMIN: [
      { href: "/admin", label: "Master Dashboard", icon: LayoutDashboard },
    ]
  };

  const navItems = role ? routes[role as keyof typeof routes] : [];

  return (
    <div className="w-64 border-r bg-card h-screen flex flex-col hidden md:flex">
      <div className="h-16 flex items-center px-6 border-b">
        <Link href="/">
          <span className="text-2xl font-bold tracking-tight text-primary">SARVATHA</span>
        </Link>
      </div>
      <div className="p-4 flex-1 space-y-1">
        {navItems.map((route) => {
          const active = pathname === route.href;
          return (
            <Link key={route.href} href={route.href}>
              <span className={cn(
                "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
              )}>
                <route.icon className="w-4 h-4" />
                {route.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
