import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useStudioContext } from "@/context/driver-provider";
import { SavedDocData } from "@/drivers/saved-doc/saved-doc-driver";
import { useCallback, useState } from "react";

interface Props {
  doc: SavedDocData;
  onClose: () => void;
  onComplete: () => void;
}

export default function RemoveDocDialog({ doc, onClose, onComplete }: Props) {
  const { docDriver } = useStudioContext();
  const [loading, setLoading] = useState(false);

  const onDeleteClicked = useCallback(() => {
    if (docDriver) {
      setLoading(true);
      docDriver
        .removeDoc(doc.id)
        .then(() => {
          onClose();
          onComplete();
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [doc, docDriver, onClose, onComplete]);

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
        <DialogTitle>刪除「{doc.name}」</DialogTitle>
        <DialogDescription>
          確定要刪除 <strong>{doc.name}</strong> 嗎？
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
