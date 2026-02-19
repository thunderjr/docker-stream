import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";

type DisplayStreamConfig = {
  display: string;
  width: number;
  height: number;
  framerate: number;
  pulseMonitor: string;
  rtmpUrl: string;
};

export function startDisplayStreamToRtmp(
  config: DisplayStreamConfig,
): ChildProcessWithoutNullStreams {
  const ffmpegArgs = [
    "-thread_queue_size",
    "1024",
    "-f",
    "x11grab",
    "-video_size",
    `${config.width}x${config.height}`,
    "-framerate",
    String(config.framerate),
    "-i",
    config.display,
    "-thread_queue_size",
    "1024",
    "-f",
    "pulse",
    "-i",
    config.pulseMonitor,
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-tune",
    "zerolatency",
    "-pix_fmt",
    "yuv420p",
    "-g",
    String(config.framerate * 2),
    "-keyint_min",
    String(Math.min(25, config.framerate)),
    "-sc_threshold",
    "0",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    "-ar",
    "44100",
    "-f",
    "flv",
    config.rtmpUrl,
  ];

  return spawn("ffmpeg", ffmpegArgs);
}
