"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Studio } from "@/components/gui/studio";
import { PanelDatabaseKind, PanelFileDriver } from "@/drivers/panel-file-driver";

export default function PanelEmbedClient() {
  const params = useSearchParams();
  const server = params.get("server") ?? "";
  const file = params.get("file") ?? "";
  const kind = (params.get("kind") === "h2" ? "h2" : "sqlite") as PanelDatabaseKind;
  const readOnly = params.get("readOnly") === "1";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [driver, setDriver] = useState<PanelFileDriver | null>(null);
  const [showCredentials, setShowCredentials] = useState(false);

  const name = useMemo(() => file.split("/").filter(Boolean).at(-1) ?? "Database", [file]);

  useEffect(() => {
    if (server && file && kind === "sqlite") {
      setDriver(new PanelFileDriver({ server, file, kind, username: "", password: "" }, readOnly));
    }
  }, [server, file, kind, readOnly]);

  useEffect(() => {
    if (!server || !file || kind !== "h2") return;

    let cancelled = false;
    const connect = async () => {
      for (const username of ["", "sa"]) {
        if (cancelled) return;
        const candidate = new PanelFileDriver({ server, file, kind, username, password: "" }, readOnly);
        try {
          await candidate.query("SELECT 1");
          if (!cancelled) setDriver(candidate);
          return;
        } catch {
          // Try the next standard H2 login before asking for credentials.
        }
      }
      if (!cancelled) setShowCredentials(true);
    };
    void connect();

    return () => {
      cancelled = true;
    };
  }, [server, file, kind, readOnly]);

  if (!server || !file) {
    return <div className="p-6 text-sm text-red-300">Panel server or database file is missing.</div>;
  }

  if (driver) {
    return <div className="h-screen min-h-[600px] overflow-hidden bg-background text-foreground">
      <Studio driver={driver} name={name} color="blue" containerClassName="h-full" />
    </div>;
  }

  if (kind === "sqlite") {
    return <div className="p-6 text-sm text-neutral-400">Opening database…</div>;
  }

  if (!showCredentials) {
    return <div className="flex min-h-screen items-center justify-center bg-background p-6 text-sm text-muted-foreground">正在連線資料庫…</div>;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
      <form
        className="w-full max-w-lg space-y-4 rounded-lg border border-border bg-card p-6 shadow-lg"
        autoComplete="off"
        onSubmit={(event) => {
          event.preventDefault();
          setDriver(new PanelFileDriver({ server, file, kind, username, password }, readOnly));
        }}
      >
        <div>
          <h1 className="text-lg font-semibold">開啟 H2 資料庫</h1>
          <p className="mt-1 break-all text-sm text-muted-foreground">{name}</p>
        </div>
        <label className="block text-sm">
          使用者名稱
          <input
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2"
            autoComplete="off"
            name="database-user"
            value={username}
            onChange={(event) => setUsername(event.currentTarget.value)}
          />
        </label>
        <label className="block text-sm">
          密碼
          <input
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2"
            type="password"
            autoComplete="off"
            name="database-password"
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
          />
        </label>
        {readOnly && <p className="text-sm text-muted-foreground">此檔案對你的帳號僅供讀取。</p>}
        <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" type="submit">
          連線
        </button>
      </form>
    </main>
  );
}
