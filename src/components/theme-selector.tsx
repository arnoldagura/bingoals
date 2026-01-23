"use client";

import { Palette } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

export function ThemeSelector() {
  const { themeId, themes, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Palette className="h-5 w-5" />
          <span className="sr-only">Change theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {themes.map((theme) => (
          <DropdownMenuItem
            key={theme.id}
            onClick={() => setTheme(theme.id)}
            className={cn(
              "flex items-center gap-3 cursor-pointer",
              themeId === theme.id && "bg-accent"
            )}
          >
            {/* Color preview circles */}
            <div className="flex -space-x-1">
              <div
                className="w-4 h-4 rounded-full border border-white/20"
                style={{ backgroundColor: theme.primary }}
              />
              <div
                className="w-4 h-4 rounded-full border border-white/20"
                style={{ backgroundColor: theme.accent }}
              />
              <div
                className="w-4 h-4 rounded-full border border-gray-300"
                style={{ backgroundColor: theme.background }}
              />
            </div>
            <span className="flex-1">{theme.name}</span>
            {themeId === theme.id && (
              <span className="text-xs text-muted-foreground">Active</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
