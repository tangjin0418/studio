import { SqliteLikeBaseDriver } from "@/drivers/sqlite-base-driver";
import {
  DatabaseHeader,
  DatabaseResultSet,
  DatabaseRow,
  QueryableBaseDriver,
} from "@/drivers/base-driver";
import { convertSqliteType } from "@/drivers/sqlite/sql-helper";

export type PanelDatabaseKind = "sqlite" | "h2" | "mysql";

interface RawResult {
  columns?: string[];
  types?: string[];
  rows?: unknown[][];
  updateCount?: number;
  success?: boolean;
}

interface PanelConnection {
  server: string;
  file: string;
  kind: PanelDatabaseKind;
  username: string;
  password: string;
  databaseId?: string;
}

async function panelPost<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const xsrf = document.cookie
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith("XSRF-TOKEN="))
    ?.slice("XSRF-TOKEN=".length);
  const response = await fetch(url, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
      ...(xsrf ? { "X-XSRF-TOKEN": decodeURIComponent(xsrf) } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    const detail = data?.errors?.map((entry: { detail?: string }) => entry.detail).filter(Boolean).join(" ");
    throw new Error(detail || data?.error || `Panel API request failed (${response.status}).`);
  }
  return data as T;
}

function resultSet(raw: RawResult): DatabaseResultSet {
  const columns = raw.columns ?? [];
  const headers: DatabaseHeader[] = columns.map((name, index) => ({
    name,
    displayName: name,
    originalType: raw.types?.[index] ?? "",
    type: convertSqliteType(raw.types?.[index] ?? ""),
  }));
  const rows: DatabaseRow[] = (raw.rows ?? []).map((row) =>
    headers.reduce<DatabaseRow>((value, header, index) => {
      value[header.name] = row[index];
      return value;
    }, {})
  );

  return {
    headers,
    rows,
    stat: {
      rowsAffected: raw.updateCount ?? 0,
      rowsRead: rows.length,
      rowsWritten: raw.updateCount ?? 0,
      queryDurationMs: null,
    },
  };
}

function isReadStatement(sql: string): boolean {
  const statement = sql.replace(/^\s*(?:(?:--[^\n]*\n)|(?:\/\*[\s\S]*?\*\/))\s*/g, "");
  return /^(SELECT|WITH|VALUES|TABLE|EXPLAIN|PRAGMA)\b/i.test(statement);
}

export class PanelQueryable implements QueryableBaseDriver {
  constructor(private readonly connection: PanelConnection, private readonly readOnly: boolean) {}

  private async sqlite(action: string, sql: string): Promise<RawResult> {
    return panelPost<RawResult>(
      `/api/client/servers/${encodeURIComponent(this.connection.server)}/files/sqlite/query`,
      { file: this.connection.file, action, sql }
    );
  }

  private async h2(mode: "query" | "execute" | "tables" | "columns", sql: string, schema?: string, table?: string) {
    return panelPost<RawResult>(
      `/api/client/servers/${encodeURIComponent(this.connection.server)}/files/h2/query`,
      {
        file: this.connection.file,
        mode,
        sql,
        username: this.connection.username,
        password: this.connection.password,
        schema,
        table,
      }
    );
  }

  private async h2Metadata(sql: string): Promise<RawResult | null> {
    if (/^\s*PRAGMA\s+database_list\s*;?\s*$/i.test(sql)) {
      const schemas = await this.h2("query", "SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME NOT IN ('INFORMATION_SCHEMA', 'PG_CATALOG', 'SYS') ORDER BY SCHEMA_NAME");
      const nameIndex = schemas.columns?.indexOf("SCHEMA_NAME") ?? -1;
      return {
        columns: ["seq", "name", "file"],
        rows: (schemas.rows ?? []).map((row, index) => [index, row[nameIndex], ""]),
      };
    }

    if (/\.sqlite_schema\b/i.test(sql)) {
      const schemas = await this.h2("tables", "");
      const schemaIndex = schemas.columns?.indexOf("TABLE_SCHEMA") ?? -1;
      const nameIndex = schemas.columns?.indexOf("TABLE_NAME") ?? -1;
      const kindIndex = schemas.columns?.indexOf("TABLE_TYPE") ?? -1;
      const requestedSchema = sql.match(/FROM\s+"((?:""|[^"])*)"\.sqlite_schema/i)?.[1]?.replace(/""/g, '"');
      return {
        columns: ["type", "name", "tbl_name", "sql"],
        rows: (schemas.rows ?? [])
          .filter((row) => !requestedSchema || String(row[schemaIndex]).toUpperCase() === requestedSchema.toUpperCase())
          .filter((row) => /TABLE|VIEW/i.test(String(row[kindIndex] ?? "")))
          .map((row) => {
            const name = String(row[nameIndex]);
            return [/VIEW/i.test(String(row[kindIndex])) ? "view" : "table", name, name, null];
          }),
      };
    }

    const tableInfo = sql.match(/pragma_table_info\('((?:''|[^'])*)'\)/i);
    if (tableInfo) {
      const schema = sql.match(/FROM\s+"((?:""|[^"])*)"\.pragma_table_info/i)?.[1]?.replace(/""/g, '"') ?? "PUBLIC";
      const table = tableInfo[1].replace(/''/g, "'");
      const columns = await this.h2("columns", "", schema, table);
      const index = (name: string) => columns.columns?.indexOf(name) ?? -1;
      return {
        columns: ["cid", "name", "type", "notnull", "dflt_value", "pk"],
        rows: (columns.rows ?? []).map((row, position) => [
          position,
          row[index("name")],
          row[index("type")],
          row[index("notNull")] ? 1 : 0,
          row[index("defaultValue")],
          row[index("primaryKey")] ? 1 : 0,
        ]),
      };
    }

    if (/sqlite_sequence/i.test(sql)) return { columns: ["total"], rows: [[0]] };
    return null;
  }

  async query(sql: string): Promise<DatabaseResultSet> {
    try {
      if (this.readOnly && !isReadStatement(sql)) {
        throw new Error("此資料庫檔案只有讀取權限。");
      }
      if (this.connection.kind === "mysql") {
        if (!this.connection.databaseId) throw new Error("找不到資料庫識別碼。");
        return resultSet(await panelPost<RawResult>(
          `/api/client/servers/${encodeURIComponent(this.connection.server)}/databases/${this.connection.databaseId}/outerbase-query`,
          { statement: sql }
        ));
      }
      if (this.connection.kind === "h2") {
        const metadata = await this.h2Metadata(sql);
        if (metadata) return resultSet(metadata);
        return resultSet(await this.h2(isReadStatement(sql) ? "query" : "execute", sql));
      }

      return resultSet(await this.sqlite(isReadStatement(sql) ? "query_sql" : "execute_sql", sql));
    } catch (error) {
      throw error instanceof Error ? error : new Error(String(error));
    }
  }

  async batch(statements: string[]): Promise<DatabaseResultSet[]> {
    return this.transaction(statements);
  }

  async transaction(statements: string[]): Promise<DatabaseResultSet[]> {
    const results: DatabaseResultSet[] = [];
    for (const statement of statements) results.push(await this.query(statement));
    return results;
  }
}

export class PanelFileDriver extends SqliteLikeBaseDriver {
  constructor(private readonly connection: PanelConnection, private readonly readOnly = false) {
    super(new PanelQueryable(connection, readOnly), {
      supportPragmaList: connection.kind === "h2",
      supportBigInt: true,
    });
  }

  getFlags() {
    return {
      ...super.getFlags(),
      defaultSchema: this.connection.kind === "h2" ? "PUBLIC" : "main",
      supportInsertReturning: false,
      supportUpdateReturning: false,
      supportRowId: false,
      supportCreateUpdateTrigger: false,
      supportCreateUpdateTable: !this.readOnly,
    };
  }

  async getCurrentSchema(): Promise<string> {
    return this.connection.kind === "h2" ? "PUBLIC" : "main";
  }
}
