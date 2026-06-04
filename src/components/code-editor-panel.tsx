"use client";

import dynamic from "next/dynamic";
import { Card } from "@/components/ui/card";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 items-center justify-center text-sm text-zinc-500">
      Loading editor...
    </div>
  ),
});

export function CodeEditorPanel({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-white/10 px-4 py-2 text-xs text-zinc-400">
        Code Editor — explain your approach while coding
      </div>
      <MonacoEditor
        height="200px"
        defaultLanguage="javascript"
        theme="vs-dark"
        defaultValue={`// Two Sum — describe your approach aloud\nfunction twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) return [map.get(complement), i];\n    map.set(nums[i], i);\n  }\n}\n`}
        options={{
          minimap: { enabled: false },
          fontSize: 13,
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          padding: { top: 12 },
        }}
      />
    </Card>
  );
}
