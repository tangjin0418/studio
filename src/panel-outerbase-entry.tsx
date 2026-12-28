import React from "react";
import { createRoot } from "react-dom/client";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { Studio } from "@/components/gui/studio";
import { StudioExtensionManager } from "@/core/extension-manager";
import { createMySQLExtensions } from "@/core/standard-extension";
import MySQLLikeDriver from "@/drivers/mysql/mysql-driver";
import { PanelQueryable } from "@/drivers/panel-file-driver";
import { PortalContainerProvider } from "@/components/ui/portal-container";

interface PanelEditorOptions {
  server: string;
  databaseId: string;
  databaseName: string;
  stylesheetUrl: string;
}

export function mount(
  host: HTMLElement,
  options: PanelEditorOptions
): () => void {
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  shadow.replaceChildren();

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = options.stylesheetUrl;
  const mountNode = document.createElement("div");
  mountNode.className =
    "dark h-full min-h-[600px] w-full overflow-hidden bg-background text-foreground";
  mountNode.style.minHeight = "600px";
  mountNode.style.height = "100%";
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
    <PortalContainerProvider container={shadow}>
      <TooltipProvider>
        <Studio
          driver={driver}
          extensions={new StudioExtensionManager(createMySQLExtensions())}
          name={options.databaseName}
          color="gray"
          containerClassName="h-full"
        />
      </TooltipProvider>
    </PortalContainerProvider>
  );

  return () => {
    root.unmount();
    shadow.replaceChildren();
  };
}
