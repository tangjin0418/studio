import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useStudioContext } from "@/context/driver-provider";
import { SavedDocNamespace } from "@/drivers/saved-doc/saved-doc-driver";
import { useCallback, useState } from "react";

interface CreateNamespaceButtonProps {
  onCreated: (v: SavedDocNamespace) => void;
  onClose: () => void;
}

export default function CreateNamespaceDialog({
  onCreated,
  onClose,
}: CreateNamespaceButtonProps) {
  const { docDriver } = useStudioContext();
  const [namespace, setNamespace] = useState("");
  const [error, setError] = useState("");

  const onCreateNamespace = useCallback(() => {
    if (docDriver) {
      if (namespace && namespace.length > 2) {
        docDriver
          .createNamespace(namespace)
          .then((n) => {
            onCreated(n);
            onClose();
          })
          .catch((e) => {
            setError((e as Error).message);
          });
      } else {
        setError("命名空間名稱至少需要 3 個字元");
      }
    }
  }, [docDriver, namespace, onCreated, onClose]);

  return (
    <Dialog
      open
      onOpenChange={(openState) => {
        if (!openState) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>建立命名空間</DialogTitle>

        <DialogDescription>
          A namespace is similar to a folder that groups your work together. It
          helps you organize and arrange your queries
        </DialogDescription>

        <Input
          placeholder="請輸入命名空間名稱"
          autoFocus
          value={namespace}
          onChange={(e) => setNamespace(e.currentTarget.value)}
        />

        {error && <div className="-mt-2 text-xs text-red-500">{error}</div>}

        <DialogFooter>
          <Button onClick={onCreateNamespace}>建立</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
