#!/bin/sh
set -eu

Xvfb :99 -screen 0 1920x1080x24 -ac +extension RANDR &
export DISPLAY=:99

pulseaudio --start --exit-idle-time=-1 --daemonize=yes
pactl load-module module-null-sink sink_name=virtual_sink sink_properties=device.description=VirtualSink >/dev/null 2>&1 || true
export PULSE_SINK=virtual_sink

exec bun run index.ts
