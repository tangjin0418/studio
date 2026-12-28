import { DatabaseResultStat } from "@/drivers/base-driver";

export default function ResultStats({ stats }: { stats: DatabaseResultStat }) {
  return (
    <div className="text-sm p-2 flex">
      {stats.queryDurationMs !== null && (
        <div className="px-2 border-r">
          <span className="font-semibold">查詢耗時</span>:{" "}
          {stats.queryDurationMs}ms
        </div>
      )}

      {!!stats.rowsRead && (
        <div className="px-2 border-r">
          <span className="font-semibold">讀取列數</span>: {stats.rowsRead}
        </div>
      )}

      {!!stats.rowsWritten && (
        <div className="px-2 border-r">
          <span className="font-semibold">寫入列數</span>:{" "}
          {stats.rowsWritten}
        </div>
      )}

      {!!stats.rowsAffected && (
        <div className="px-2">
          <span className="font-semibold">異動列數</span>:{" "}
          {stats.rowsAffected}
        </div>
      )}
    </div>
  );
}
