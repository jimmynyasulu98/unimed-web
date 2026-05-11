"use client";

import { AlertTriangle, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function DeleteConfirmButton({
  action,
  description,
  id,
  itemName,
  title = "Confirm delete"
}: {
  action: (formData: FormData) => void | Promise<void>;
  description?: string;
  id: string;
  itemName: string;
  title?: string;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          className="border-red-200 text-red-700 hover:bg-red-50"
          size="sm"
          type="button"
          variant="outline"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </DialogTrigger>
      <DialogContent className="left-1/2 right-auto top-1/2 h-auto max-w-md -translate-x-1/2 -translate-y-1/2 rounded-md border-l border-border data-[state=closed]:slide-out-to-right-0 data-[state=open]:slide-in-from-right-0">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <DialogTitle className="mt-4 text-xl font-black text-brand-navy">
          {title}
        </DialogTitle>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {description ||
            `This will permanently delete "${itemName}". This action cannot be undone.`}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <form action={action}>
            <input name="id" type="hidden" value={id} />
            <Button className="bg-red-700 text-white hover:bg-red-800" type="submit">
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
