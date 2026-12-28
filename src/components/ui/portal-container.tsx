import React, { createContext, useContext } from "react";

type PortalContainer = HTMLElement | DocumentFragment | null;

const PortalContainerContext = createContext<PortalContainer>(null);

export function PortalContainerProvider({
  container,
  children,
}: {
  container: PortalContainer;
  children: React.ReactNode;
}) {
  return (
    <PortalContainerContext.Provider value={container}>
      {children}
    </PortalContainerContext.Provider>
  );
}

export function usePortalContainer() {
  return useContext(PortalContainerContext) ?? undefined;
}
