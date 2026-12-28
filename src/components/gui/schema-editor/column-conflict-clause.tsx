import { DatabaseColumnConflict } from "@/drivers/base-driver";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";

export default function ConflictClauseOptions({
  value,
  onChange,
  disabled,
}: Readonly<{
  value?: DatabaseColumnConflict;
  onChange?: (v: DatabaseColumnConflict) => void;
  disabled?: boolean;
}>) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="bg-background" disabled={disabled}>
        <SelectValue placeholder="衝突處理" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="ROLLBACK">回復</SelectItem>
        <SelectItem value="ABORT">中止</SelectItem>
        <SelectItem value="FAIL">失敗</SelectItem>
        <SelectItem value="IGNORE">忽略</SelectItem>
        <SelectItem value="REPLACE">取代</SelectItem>
      </SelectContent>
    </Select>
  );
}
