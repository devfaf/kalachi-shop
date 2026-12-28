
"use client";

import Link from "next/link";
import {
  ClipboardList,
  LayoutDashboard,
  Package,
  Tags,
  Sparkles,
  Store,
} from "lucide-react";

import LogoutButton from "@/components/common/LogoutButton";

const menuItems = [
  { label: "داشبورد", href: "/admin", icon: LayoutDashboard },
  { label: "محصولات", href: "/admin/products", icon: Package },
  { label: "دسته‌بندی‌ها", href: "/admin/categories", icon: Tags },
  { label: "سفارش‌ها", href: "/admin/orders", icon: ClipboardList },
  {
    label: "کمپین شگفت‌انگیز",
    href: "/admin/amazing-offers",
    icon: Sparkles,
  },
];

type AdminSidebarProps = {
  mobile?: boolean;
  onNavigate?: () => void;
};

export default function AdminSidebar({
  mobile = false,
  onNavigate,
}: AdminSidebarProps) {
  return (
    <aside
      className={`flex flex-col border-l border-[var(--border)] bg-[var(--card)] p-4 ${
        mobile ? "h-full w-full" : "min-h-screen w-64 shrink-0"
      }`}
    >
      {!mobile && (
        <Link
          href="/"
          className="mb-8 flex items-center gap-2 px-3 py-4 text-lg font-bold text-[var(--foreground)]"
        >
          <Store size={24} className="text-[var(--primary)]" />
          پنل مدیریت کالاچی
        </Link>
      )}

      <nav className="flex flex-col gap-2">
        {menuItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[var(--muted-foreground)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
          >
            <Icon size={20} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <LogoutButton />
      </div>
    </aside>
  );
}
