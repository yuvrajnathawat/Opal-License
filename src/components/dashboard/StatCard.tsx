

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { LucideIcon } from 'lucide-react';
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string | React.ReactNode;
  color?: string;
}

export function StatCard({ title, value, icon: Icon, description, color }: StatCardProps) {
  return (
    <Card className="relative overflow-hidden bg-zinc-900 border-zinc-800 shadow-lg group hover:shadow-[0_0_20px_rgba(255,204,0,0.05)] hover:-translate-y-0.5 transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[var(--accent-color)]/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
        <CardTitle className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{title}</CardTitle>
        <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg shadow-sm bg-gradient-to-br from-green-500 to-yellow-500")}>
            <Icon className="h-4 w-4 text-zinc-950" />
        </div>
      </CardHeader>
      <CardContent className="relative z-10">
        <div className="text-3xl font-black tracking-tight">{value}</div>
        {description && (
          <div className="text-xs text-zinc-500 font-medium mt-1">{description}</div>
        )}
      </CardContent>
    </Card>
  );
}
