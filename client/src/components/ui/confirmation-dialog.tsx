import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";

type ConfirmationDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  variant?: "default" | "destructive";
  onConfirm: (() => Promise<void>) | (() => void);
  onCancel: () => void;
};

export default function ConfirmationDialog({
                                             open,
                                             title,
                                             description,
                                             confirmLabel = "Confirmar",
                                             cancelLabel = "Cancelar",
                                             variant = "default",
                                             onConfirm,
                                             isLoading,
                                             onCancel,
                                           }: ConfirmationDialogProps) {


  return (
    <Dialog open={open} onOpenChange={(v) => !isLoading && !v && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex justify-end gap-2">
          <Button
            variant="outline"
            disabled={isLoading}
            onClick={() => !isLoading && onCancel()}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={variant}
            disabled={isLoading}
            onClick={onConfirm}
          >
            {isLoading ? (
              <Spinner/>
            ) : (
              confirmLabel
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
