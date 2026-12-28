import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useStudioContext } from "@/context/driver-provider";
import {
  SavedDocData,
  SavedDocNamespace,
} from "@/drivers/saved-doc/saved-doc-driver";
import { useCallback, useState } from "react";

interface Props {
  onClose: () => void;
  onComplete: (removedDocs: SavedDocData[]) => void;
  value: SavedDocNamespace;
}

export default function RemoveNamespaceDialog({
  onClose,
  onComplete,
  value,
}: Props) {
  const { docDriver } = useStudioContext();
  const [loading, setLoading] = useState(false);

  const onDeleteClicked = useCallback(() => {
    if (docDriver) {
      setLoading(true);

      docDriver
        .getDocs()
        .then((docs) => {
          docDriver
            .removeNamespace(value.id)
            .then(() => {
              onClose();
              onComplete(
                docs.find((n) => n.namespace.id === value.id)?.docs ?? []
              );
            })
            .finally(() => {
              setLoading(false);
            });
        })
        .catch(console.error);
    }
  }, [value, docDriver, onClose, onComplete]);

  return (
    <Dialog
      open
      onOpenChange={(openState) => {
        if (!openState) {
          onClose();
        }
      }}
    >
      <DialogContent>
        <DialogTitle>刪除「{value.name}」</DialogTitle>
        <DialogDescription>
          確定要刪除 <strong>{value.name}</strong> 嗎？
        </DialogDescription>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            取消
          </Button>
          <Button
            variant="destructive"
            disabled={loading}
            onClick={onDeleteClicked}
          >
            刪除
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
