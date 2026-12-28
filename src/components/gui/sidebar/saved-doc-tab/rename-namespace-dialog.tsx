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

interface Props {
  onClose: () => void;
  onComplete: () => void;
  value: SavedDocNamespace;
}

export default function RenameNamespaceDialog({
  onClose,
  onComplete,
  value,
}: Props) {
  const { docDriver } = useStudioContext();
  const [namespace, setNamespace] = useState(value.name);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onRenameNamespace = useCallback(() => {
    if (docDriver) {
      if (namespace && namespace.length > 2) {
        setLoading(true);
        docDriver
          .updateNamespace(value.id, namespace)
          .then(() => {
            onClose();
            onComplete();
          })
          .catch((e) => {
            setError((e as Error).message);
          })
          .finally(() => setLoading(false));
      } else {
        setError("命名空間名稱至少需要 3 個字元");
      }
    }
  }, [docDriver, namespace, onComplete, onClose, value]);

  return (
    <Dialog
      open
      onOpenChange={(openState) => {
        if (!openState) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>重新命名命名空間</DialogTitle>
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
          <Button onClick={onRenameNamespace} disabled={loading}>
            儲存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
