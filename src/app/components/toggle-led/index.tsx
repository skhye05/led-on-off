"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useCallback, useTransition } from "react";
import { toggleLed } from "./action";

export default function ToggleLed() {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_, startTransition] = useTransition();

  const onChange = useCallback(
    (checked: boolean) => {
      startTransition(() => {
        toggleLed(checked);
      });
    },
    [startTransition]
  );

  return (
    <div className="flex items-center space-x-2">
      <Switch id="led-light" onCheckedChange={onChange} />
      <Label htmlFor="led-light">LED Light</Label>
    </div>
  );
}
