import { useCallback } from "react";
import { createCallable } from "react-call";
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialog as ShadcnAlertDialog,
} from "~/components/ui/alert-dialog";

interface Props {
  actionButtonLabel?: string;
  cancelButtonLabel?: string;
  message: string;
  title?: string;
}
type Response = "cancel" | "action";

export const AlertDialog = createCallable<Props, Response>(
  ({ call, message, title, cancelButtonLabel, actionButtonLabel }) => {
    const onCancel = useCallback(() => call.end("cancel"), [call]);
    const onAction = useCallback(() => call.end("action"), [call]);

    return (
      <ShadcnAlertDialog open>
        <AlertDialogContent>
          <AlertDialogHeader>
            {title ? <AlertDialogTitle>{title}</AlertDialogTitle> : null}
            <AlertDialogDescription>{message}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={onCancel}>
              {cancelButtonLabel ?? "Cancel"}
            </AlertDialogCancel>
            <AlertDialogAction onClick={onAction}>
              {actionButtonLabel ?? "Continue"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </ShadcnAlertDialog>
    );
  }
);
