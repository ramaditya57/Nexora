"use client";

import { useState, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface ConfirmBeforeProps {
  actionName: string; // e.g. "Leave Group" or "Delete Group"
  onConfirm: () => Promise<void> | void;
  children: ReactNode; // The button or trigger element
  description?: string; // Optional description
  variant?: "default" | "destructive"; // button variant
  size?: "sm" | "default" | "lg";
}

export const ConfirmBefore: React.FC<ConfirmBeforeProps> = ({
  actionName,
  onConfirm,
  children,
  description,
  variant = "destructive",
}) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      await onConfirm();
      setOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <span onClick={() => setOpen(true)} className="inline-block">
        {children}
      </span>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{actionName}</DialogTitle>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </DialogHeader>
          <DialogFooter className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancel
            </Button>
            <Button variant={variant} onClick={handleConfirm} disabled={loading}>
              {loading ? "Processing..." : actionName}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
