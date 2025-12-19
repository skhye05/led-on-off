// env.d.ts or globals.d.ts
declare namespace NodeJS {
  interface ProcessEnv {
    ARDUINO_PATH: string;

    ARDUINO_PORT: number;
  }
}

// declare module "@serialport/bindings-interface";
