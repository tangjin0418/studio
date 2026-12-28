import { BaseHandle } from "@/components/base-handle";
import { Position } from "@xyflow/react";
import { ExplainNodeProps, formatCost } from "../build-query-explanation-flow";
import { TooltipExplainHandle } from "./tooltip-handle";

export function TableBlock(props: ExplainNodeProps) {
  let bgColor = "bg-emerald-700";
  let label = "唯一鍵查找";

  if (props.data.access_type === "ALL") {
    bgColor = "bg-rose-700";
    label = "全表掃描";
  }

  if (props.data.access_type === "range") {
    bgColor = "bg-yellow-700";
    label = "索引範圍掃描";
  }

  if (props.data.access_type === "ref") {
    label = "非唯一鍵查找";
  }

  if (props.data.access_type === "index") {
    bgColor = "bg-rose-700";
    label = "全索引掃描";
  }

  if (props.data.access_type === "const") {
    label = "單列（常數）";
    bgColor = "bg-sky-700";
  }

  return (
    <TooltipExplainHandle
      content={
        <div>
          <p className="text-[9pt]!">
            Prefix Cost: {props.data.cost_info.prefix_cost}
          </p>
        </div>
      }
      disabled={props.data.cost_info.prefix_cost === 0}
    >
      <div>
        <BaseHandle
          type="source"
          position={Position.Top}
          id={props.id}
          className="opacity-0 group-hover:opacity-100 w-[10px]! h-[10px]!"
        />
        <BaseHandle
          type="source"
          position={Position.Right}
          id={"right"}
          className="opacity-0 group-hover:opacity-100 w-[10px]! h-[10px]!"
        />
        <div
          className={`flex flex-row justify-between items-center text-[8pt]`}
        >
          <div
            className={`${props.data.cost_info.read_cost === 0 ? "hidden" : ""}`}
          >
            <small>
              {formatCost(
                Number(props.data.cost_info.read_cost) +
                  Number(props.data.cost_info.eval_cost)
              )}
            </small>
          </div>
          <div
            className={`${props.data.rows_examined_per_scan === "0" ? "hidden" : ""}`}
          >
            <small>
              {formatCost(Number(props.data.rows_examined_per_scan))} rows
            </small>
          </div>
        </div>
        <div
          className={`p-2 text-white text-[9pt] border-b rounded-md text-center ${bgColor}`}
        >
          <small>{label}</small>
        </div>
        <div className="flex flex-col justify-center text-[8pt] items-center">
          <div>
            <small>{props.data.table_name}</small>
          </div>
          <div>
            <small className="font-bold">{props.data.key}</small>
          </div>
        </div>
      </div>
    </TooltipExplainHandle>
  );
}
