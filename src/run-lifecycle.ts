type ShutdownHook = () => Promise<void> | void;

export async function runUntilSignalOrTimeout(
  timeoutMs: number,
  onShutdown: ShutdownHook,
): Promise<void> {
  await new Promise<void>((resolve) => {
    let closed = false;

    const done = async () => {
      if (closed) {
        return;
      }
      closed = true;
      clearTimeout(timeout);
      process.off("SIGTERM", onSigTerm);
      process.off("SIGINT", onSigInt);
      await onShutdown();
      resolve();
    };

    const onSigTerm = () => {
      void done();
    };
    const onSigInt = () => {
      void done();
    };

    const timeout = setTimeout(() => {
      void done();
    }, timeoutMs);

    process.on("SIGTERM", onSigTerm);
    process.on("SIGINT", onSigInt);
  });
}
