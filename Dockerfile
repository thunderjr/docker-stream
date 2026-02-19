FROM oven/bun:latest

RUN apt-get update && \
    apt-get install -y wget \
    xauth \
    xvfb \
    pulseaudio \
    pulseaudio-utils \
    chromium \
    libasound2 \
    libatk1.0-0 \
    libc6 \
    libcairo2 \
    libcups2 \
    libdbus-1-3 \
    libexpat1 \
    libfontconfig1 \
    libgcc1 \
    libgdk-pixbuf-2.0-0 \
    libglib2.0-0 \
    libgtk-3-0 \
    libnspr4 \
    libpango-1.0-0 \
    libpangocairo-1.0-0 \
    libstdc++6 \
    libx11-6 \
    libx11-xcb1 \
    libxcb1 \
    libxcomposite1 \
    libxcursor1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxi6 \
    libxrandr2 \
    libxrender1 \
    libxss1 \
    libxtst6 \
    ca-certificates \
    fonts-liberation \
    libnss3 \
    lsb-release \
    xdg-utils \
    x11vnc \
    x11-xkb-utils \
    xfonts-100dpi \
    xfonts-75dpi \
    xfonts-scalable \
    # xfonts-cyrillic \
    x11-apps \
    gnupg \
    procps \
    zlib1g-dev \
    libcurl4 \
    ffmpeg \
    --no-install-recommends

RUN rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production
COPY . .
RUN chmod +x /usr/src/app/docker-entrypoint.sh

ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD="true"
ENV CHROME_BIN="/usr/bin/chromium"
ENV CHROME_OPTS="--no-sandbox --disable-software-rasterizer --disable-dev-shm-usage --disable-crash-reporter"

ENTRYPOINT [ "/usr/src/app/docker-entrypoint.sh" ]
