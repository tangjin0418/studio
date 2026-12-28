"use client";
import { scc } from "@/core/command";
import ListButtonItem from "../list-button-item";
import { StackMinus, TreeStructure } from "@phosphor-icons/react";

export default function SettingSidebar() {
  return (
    <div className="flex flex-col grow p-2">
      <ListButtonItem
        text="關聯圖"
        onClick={() => {
          scc.tabs.openBuiltinERD({});
        }}
        icon={TreeStructure}
      />
      <ListButtonItem
        text="刪除或清空多個資料表"
        onClick={() => {
          scc.tabs.openBuiltinMassDropTable({});
        }}
        icon={StackMinus}
      />
    </div>
  );
}
