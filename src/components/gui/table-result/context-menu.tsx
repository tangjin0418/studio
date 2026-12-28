import { useStudioContext } from "@/context/driver-provider";
import { openContextMenuFromEvent } from "@/core/channel-builtin";
import {
  exportRowsToExcel,
  exportRowsToJson,
  exportRowsToSqlInsert,
} from "@/lib/export-helper";
import { generateId } from "@/lib/generate-id";
import { KEY_BINDING } from "@/lib/key-matcher";
import { LucidePlus, LucideTrash2 } from "lucide-react";
import { useCallback } from "react";
import { useFullEditor } from "../providers/full-editor-provider";
import OptimizeTableState from "../table-optimized/optimize-table-state";
import TableStateActions from "./table-state-actions";
import { TableHeaderMetadata } from "./type";

export default function useTableResultContextMenu({
  tableName,
  data,
  copyCallback,
  pasteCallback,
}: {
  tableName?: string;
  data: OptimizeTableState<TableHeaderMetadata>;
  copyCallback: (state: OptimizeTableState<TableHeaderMetadata>) => void;
  pasteCallback: (state: OptimizeTableState<TableHeaderMetadata>) => void;
}) {
  const { openEditor } = useFullEditor();
  const { extensions } = useStudioContext();

  return useCallback(
    ({
      state,
      event,
    }: {
      state: OptimizeTableState<TableHeaderMetadata>;
      event: React.MouseEvent;
    }) => {
      const randomUUID = generateId();
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const hasFocus = !!state.getFocus();

      function setFocusValue(newValue: unknown) {
        const focusCell = state.getFocus();
        if (focusCell) {
          state.changeValue(focusCell.y, focusCell.x, newValue);
        }
      }

      openContextMenuFromEvent([
        ...extensions.getQueryCellContextMenu().map((r) => {
          return {
            title: r.title,
          };
        }),
        {
          title: "插入值",
          disabled: !hasFocus,
          subWidth: 200,
          sub: [
            {
              title: <pre>NULL</pre>,
              onClick: () => {
                setFocusValue(null);
              },
            },
            {
              title: <pre>DEFAULT</pre>,
              onClick: () => {
                setFocusValue(undefined);
              },
            },
            { separator: true },
            {
              title: (
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500">Unix 時間戳</span>
                  <span>{timestamp}</span>
                </div>
              ),
              onClick: () => {
                setFocusValue(timestamp);
              },
            },
            { separator: true },
            {
              title: (
                <div className="flex flex-col">
                  <span className="text-xs text-gray-500">UUID </span>
                  <span>{randomUUID}</span>
                </div>
              ),
              onClick: () => {
                setFocusValue(randomUUID);
              },
            },
          ],
        },
        {
          title: "開啟方式",
          sub: [
            {
              title: "全文編輯器",
              onClick: () => {
                const focusValue = state.getFocusValue();
                if (typeof focusValue === "string") {
                  openEditor({
                    initialValue: focusValue,
                    format: "text",
                    readOnly: state.getReadOnlyMode(),
                    onCancel: () => {},
                    onSave: (newValue) => {
                      state.setFocusValue(newValue);
                    },
                  });
                }
              },
            },
            {
              title: "JSON 編輯器",
              onClick: () => {
                const focusValue = state.getFocusValue();
                if (typeof focusValue === "string") {
                  openEditor({
                    initialValue: focusValue,
                    format: "json",
                    readOnly: state.getReadOnlyMode(),
                    onCancel: () => {},
                    onSave: (newValue) => {
                      state.setFocusValue(newValue);
                    },
                  });
                }
              },
            },
          ],
        },
        {
          separator: true,
        },
        {
          title: "複製儲存格內容",
          shortcut: KEY_BINDING.copy.toString(),
          onClick: () => {
            copyCallback(state);
          },
        },
        {
          title: "貼上",
          shortcut: KEY_BINDING.paste.toString(),
          onClick: () => {
            pasteCallback(state);
          },
        },
        {
          separator: true,
        },
        {
          title: "複製資料列為",
          sub: [
            {
              title: "複製為 Excel",
              onClick: () => {
                if (state.getSelectedRowCount() > 0) {
                  window.navigator.clipboard.writeText(
                    exportRowsToExcel(state.getSelectedRowsArray())
                  );
                }
              },
            },
            {
              title: "複製為 JSON",
              onClick: () => {
                const headers = state
                  .getHeaders()
                  .map((column) => column?.name ?? "");

                if (state.getSelectedRowCount() > 0) {
                  window.navigator.clipboard.writeText(
                    exportRowsToJson(headers, state.getSelectedRowsArray())
                  );
                }
              },
            },
            {
              title: "複製為 INSERT SQL",
              onClick: () => {
                const headers = state
                  .getHeaders()
                  .map((column) => column?.name ?? "");

                if (state.getSelectedRowCount() > 0) {
                  window.navigator.clipboard.writeText(
                    exportRowsToSqlInsert(
                      tableName ?? "未知資料表",
                      headers,
                      state.getSelectedRowsArray()
                    )
                  );
                }
              },
            },
          ],
        },
        ...(state.getReadOnlyMode()
          ? []
          : [
              { separator: true },
              {
                title: "插入資料列",
                icon: LucidePlus,
                onClick: () => {
                  data.insertNewRow();
                },
              },
              {
                title: "複製資料列（不含鍵值）",
                onClick: () => {
                  TableStateActions.duplicateRowWithoutKey(state);
                },
              },
              {
                title: "複製資料列（含鍵值）",
                onClick: () => {
                  TableStateActions.duplicateRow(state);
                },
              },
              { separator: true },
              {
                title: "刪除所選資料列",
                icon: LucideTrash2,
                onClick: () => {
                  data.getSelectedRowIndex().forEach((index) => {
                    data.removeRow(index);
                  });
                },
              },
            ]),
      ])(event);
    },
    [data, tableName, copyCallback, pasteCallback, openEditor, extensions]
  );
}
