"use client";

import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sparkles, BookOpen, RefreshCw, Copy, Check } from "lucide-react";
import { useState } from "react";

interface NarrativeDisplayProps {
  isOpen: boolean;
  onClose: () => void;
  narrative: string | null;
  isLoading: boolean;
  error: string | null;
  onRegenerate: () => void;
  year: number;
}

export function NarrativeDisplay({
  isOpen,
  onClose,
  narrative,
  isLoading,
  error,
  onRegenerate,
  year,
}: NarrativeDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!narrative) return;
    await navigator.clipboard.writeText(narrative);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-card border-gold/30 flex flex-col max-h-[85vh]">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-xl text-gold flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Your {year} Story
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto mt-4 pr-2">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-12 h-12 text-gold" />
              </motion.div>
              <p className="mt-4 text-muted-foreground">
                Crafting your story...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-destructive mb-4">{error}</p>
              <Button variant="outline" onClick={onRegenerate}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </div>
          ) : narrative ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="relative p-6 bg-secondary/30 rounded-xl border border-gold/10">
                <div className="absolute -top-3 -left-3 w-6 h-6 border-l-2 border-t-2 border-gold/30" />
                <div className="absolute -bottom-3 -right-3 w-6 h-6 border-r-2 border-b-2 border-gold/30" />

                <div className="text-foreground leading-relaxed whitespace-pre-wrap font-serif text-base md:text-lg space-y-4">
                  {narrative.split('\n\n').map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 sticky bottom-0 bg-card py-2">
                <Button variant="outline" size="sm" onClick={onRegenerate}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Regenerate
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="gap-2"
                >
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Sparkles className="w-12 h-12 text-gold/30 mb-4" />
              <p className="text-muted-foreground mb-4">
                Generate an AI-powered narrative from your completed goals and reflections.
              </p>
              <Button
                onClick={onRegenerate}
                className="bg-gold hover:bg-gold-light text-primary-foreground"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Generate My Story
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
