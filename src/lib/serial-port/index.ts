import { SerialPort } from "serialport";

export class SerialPortWrapper {
    private static _port: SerialPort | null = null;
    private static _portPath: string | null = process.env.ARDUINO_PATH;

    private static async port() {
        if (this._port && this._port.isOpen) return this._port;

        const ports = await this.listPorts();

        if (!this._portPath) {
            this._portPath = this.pickDefaultArduinoPort(ports);
        }

        if (!this._portPath) {
            const available = ports.map((p) => p.path).join(", ");
            throw new Error(
                `No serial ports found. Available: [${available || "none"}]`,
            );
        }

        this._port = new SerialPort({
            path: this._portPath,
            baudRate: Number(process.env.ARDUINO_PORT),
            autoOpen: false,
        });

        await new Promise<void>((resolve, reject) => {
            this._port?.open((err) => (err ? reject(err) : resolve()));
        });

        // Optional: log incoming serial data
        this._port.on("data", (buf) => {
            const text = buf.toString("utf8");
            console.log(`[serial ${this._portPath}] ${text}`);
        });

        this._port.on("error", (err) => {
            console.error("[serial error]", err);
        });

        this._port.on("close", () => {
            console.warn("[serial] port closed");
        });

        console.log(
            `[serial] opened ${this._portPath} @ ${
                Number(process.env.ARDUINO_PORT)
            }`,
        );

        return this._port;
    }

    public static async listPorts() {
        return SerialPort.list();
    }

    public static async writeSerial(data: string | Record<string, unknown>) {
        const port = await this.port();

        const text = typeof data === "string" ? data : JSON.stringify(data);

        return await new Promise<void>((resolve, reject) => {
            port.write(text + "\n", (err) => {
                if (err) return reject(err);
                port.drain((
                    drainErr,
                ) => (drainErr ? reject(drainErr) : resolve()));
            });
        });
    }

    private static pickDefaultArduinoPort(ports: { path: string }[]) {
        const candidates = ports
            .map((p) => p.path)
            .filter(Boolean);

        const preferred = candidates.find((p) => p.includes("usbmodem")) ||
            candidates.find((p) => p.includes("usbserial")) ||
            candidates.find((p) => p.includes("ttyACM")) ||
            candidates.find((p) => p.includes("ttyUSB")) ||
            candidates[0];

        return preferred || null;
    }
}
