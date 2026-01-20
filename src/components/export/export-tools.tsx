"use client";

import { useState, useCallback } from "react";
import { toPng } from "html-to-image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Download,
  Image as ImageIcon,
  Loader2,
  Check,
} from "lucide-react";

interface ExportToolsProps {
  targetRef: React.RefObject<HTMLElement | null>;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  onExportStart?: () => void;
  onExportEnd?: () => void;
}

export function ExportTools({ targetRef, isOpen, onClose, title = "Export", onExportStart, onExportEnd }: ExportToolsProps) {
  console.log('arnold', targetRef)
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleDownload = useCallback(async () => {
    if (!targetRef.current) return;

    setIsExporting(true);
    onExportStart?.();

    // Small delay to let exportMode propagate and disable flip animations
    await new Promise(resolve => setTimeout(resolve, 100));

    try {
      // Get the bingo-card element inside the target for better capture
      const element = targetRef.current;
      const bingoCard = element.querySelector('.bingo-card') as HTMLElement;
      const captureElement = bingoCard || element;

      // Capture at native size with high pixel ratio for quality
      const dataUrl = await toPng(captureElement, {
        cacheBust: true,
        pixelRatio: 3,
        backgroundColor: "#fafafa",
      });

      // Download the image
      const link = document.createElement("a");
      link.download = `bingoals-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();

      setExportSuccess(true);
      setTimeout(() => {
        setExportSuccess(false);
        onClose();
      }, 1500);
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setIsExporting(false);
      onExportEnd?.();
    }
  }, [targetRef, onClose, onExportStart, onExportEnd]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm bg-card border-gold/30">
        <DialogHeader>
          <DialogTitle className="text-xl text-gold flex items-center gap-2">
            <ImageIcon className="w-5 h-5" />
            {title}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Download your board as a high-quality PNG image
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center py-8">
          <div className="w-20 h-20 rounded-full bg-secondary/50 flex items-center justify-center mb-4">
            {exportSuccess ? (
              <Check className="w-10 h-10 text-green-500" />
            ) : (
              <Download className="w-10 h-10 text-muted-foreground" />
            )}
          </div>
          <p className="text-sm text-muted-foreground text-center">
            {exportSuccess
              ? "Downloaded successfully!"
              : "Your board will be saved as a PNG file"}
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button variant="outline" onClick={onClose} disabled={isExporting}>
            Cancel
          </Button>
          <Button
            onClick={handleDownload}
            disabled={isExporting || exportSuccess}
            className="bg-gold hover:bg-gold-light text-primary-foreground gap-2"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Exporting...
              </>
            ) : exportSuccess ? (
              <>
                <Check className="w-4 h-4" />
                Done!
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download PNG
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
