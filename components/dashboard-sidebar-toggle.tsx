"use client";

import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function DashboardSidebarToggle() {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dashboard-collapsed", collapsed);

    return () => {
      document.documentElement.classList.remove("dashboard-collapsed");
    };
  }, [collapsed]);

  return (
    <Button
      aria-label={collapsed ? "Expand dashboard sidebar" : "Collapse dashboard sidebar"}
      aria-pressed={collapsed}
      onClick={() => setCollapsed((current) => !current)}
      size="icon"
      type="button"
      variant="ghost"
    >
      <Menu className="h-5 w-5" />
    </Button>
  );
}
