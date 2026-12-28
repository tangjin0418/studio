import React from "react";
import { createRoot } from "react-dom/client";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { Studio } from "@/components/gui/studio";
import { StudioExtensionManager } from "@/core/extension-manager";
import { createMySQLExtensions } from "@/core/standard-extension";
import MySQLLikeDriver from "@/drivers/mysql/mysql-driver";
import { PanelQueryable } from "@/drivers/panel-file-driver";

interface PanelEditorOptions {
  server: string;
  databaseId: string;
  databaseName: string;
  stylesheetUrl: string;
}

export function mount(host: HTMLElement, options: PanelEditorOptions): () => void {
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  shadow.replaceChildren();

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = options.stylesheetUrl;
  const mountNode = document.createElement("div");
  mountNode.className = "dark";
  mountNode.style.minHeight = "600px";
  mountNode.style.height = "100%";
  // Keep the embedded UI readable against the panel's dark modal. The public
  // Studio dark palette is nearly black, which loses table and editor detail
  // when shown inside the panel overlay.
  mountNode.style.cssText +=
    ";--background:#151b22;--foreground:#edf2f7;--color-surface:#1b242d;--color-surface-hover:#2b3742;--card:#202a34;--card-foreground:#edf2f7;--popover:#202a34;--popover-foreground:#edf2f7;--secondary:#2b3742;--secondary-foreground:#edf2f7;--muted:#35424e;--muted-foreground:#c2ccd6;--accent:#34495b;--accent-foreground:#ffffff;--border:#465563;--input:#3b4855;--ring:#8abde3;--selected:#36536b;--scroll-bar:#657787;--scroll-bar-hover:#8a9ba9;--color-ob-base-100:#1e2730;--color-ob-base-200:#252f39;--color-ob-base-300:#303b46;--color-ob-base-400:#3b4752;--color-ob-base-500:#46535f;--color-ob-base-1000:#f5f7f9;--color-ob-border:#43515d;--color-ob-border-active:#71808d;--text-color-ob-base-100:#aebbc7;--text-color-ob-base-200:#d0d8df;--text-color-ob-base-300:#f5f7fa;--text-color-ob-inverted:#111827;--color-ob-btn-secondary-bg:#303a45;--color-ob-btn-secondary-bg-hover:#394652;--color-ob-btn-secondary-border:#52616e;--color-ob-btn-secondary-border-hover:#667785";
  shadow.append(stylesheet, mountNode);

  const queryable = new PanelQueryable(
    {
      server: options.server,
      file: "",
      kind: "mysql",
      username: "",
      password: "",
      databaseId: options.databaseId,
    },
    false
  );
  const driver = new MySQLLikeDriver(queryable, options.databaseName);
  const root = createRoot(mountNode);
  root.render(
    <TooltipProvider>
      <Studio
        driver={driver}
        extensions={new StudioExtensionManager(createMySQLExtensions())}
        name={options.databaseName}
        color="gray"
        containerClassName="h-full"
      />
    </TooltipProvider>
  );

  return () => {
    root.unmount();
    shadow.replaceChildren();
  };
}
