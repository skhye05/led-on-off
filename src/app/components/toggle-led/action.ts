"use server";

import { SerialPortWrapper } from "@/lib/serial-port";

export async function toggleLed(checked: boolean) {
    await SerialPortWrapper.writeSerial(checked ? "1" : "0");
}
