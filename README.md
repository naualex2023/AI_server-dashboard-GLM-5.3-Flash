# GPU Monitor — 4× Tesla P40

Веб-дашборд мониторинга AI-сервера: 4× NVIDIA Tesla P40 + CPU + вентиляторы в реальном времени. Заменяет три терминала (`watch nvidia-smi`, `watch watch_rpm.sh`, `watch sensors`) одной страницей на порту **3001**.

Реализация следует [development_guide.md](./development_guide.md): Next.js 16 (App Router) + Tailwind CSS 4 + Recharts, данные через Server-Sent Events (`/api/stream`).

> Примечание по портам: в гайде местами фигурируют 3010/3011 — это опечатки; канонический порт **3001** (§1, §8.3).

## Архитектура

```
AI Server (4× Tesla P40)
├── Collectors (nvidia-smi, sensors, ipmitool)   src/lib/collectors/*
├── Metrics engine (один интервал на процесс)     src/lib/metrics/engine.ts
├── Backend API (SSE /api/stream, /api/metrics)   src/app/api/*
└── Frontend (Next.js)                            src/app/page.tsx
```

- Один сборщик-движок опрашивает команды раз в 2 с (env `POLL_INTERVAL_MS`), кэширует снапшот и рассылает подписчикам SSE — несколько вкладок не умножают вызовы `nvidia-smi`.
- Каждый коллектор деградирует безопасно: нет `nvidia-smi` → пустой `gpus`, нет `sensors` → `cpu: null`, нет `ipmitool` → пустой `fans`. UI показывает подсказку вместо ошибки.
- `DEMO_MODE=true` включает синтетические данные 4× P40 (разработка без сервера).

## Требования

- Ubuntu 22.04 (сервер с 4× Tesla P40) — см. `scripts/setup.sh`
- Node.js ≥ 20.9 (рекомендуем LTS 20/22/24; на Ubuntu 22.04 удобнее через nvm)
- Драйвер NVIDIA с `nvidia-smi` (уже установлен, если работает инференс)
- lm-sensors + ipmitool (устанавливает setup.sh)

## Установка

```bash
npm install          # в этом репозитории проект лежит в корне
cp -n .env.example .env.local || true   # при необходимости отредактируйте
npm run dev          # http://<server-ip>:3001
```

Для проверки UI без сервера:

```bash
DEMO_MODE=true npm run dev
```

## Настройка сервера (прод)

```bash
bash scripts/setup.sh     # lm-sensors, ipmitool, sudoers, IPMI-модули, ufw
npm run build
pm2 start npm --name "gpu-monitor" -- start
pm2 save
pm2 startup               # автозапуск после перезагрузки
```

Порт по умолчанию 3001 (`PORT` в окружении/`.env.local` перекрывает его).

### ipmitool безпарольный sudo

```bash
sudo visudo -f /etc/sudoers.d/ipmi-monitor
# ваш_пользователь ALL=(root) NOPASSWD: /usr/bin/ipmitool sensor list
```

setup.sh делает это автоматически для текущего пользователя.

### ufw

```bash
sudo ufw allow 3001/tcp
```

### nginx (опционально, базовая авторизация + HTTPS)

```nginx
server {
  listen 80;                     # или 443 ssl
  server_name gpu-monitor.example;
  basic_auth_user_file /etc/nginx/.htpasswd;
  auth_basic "GPU monitor";

  location / {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_buffering off;          # важно для SSE
    proxy_read_timeout 3600s;
    proxy_cache off;
  }
}
```

## API

| Endpoint | Описание |
|----------|----------|
| `GET /api/stream` | SSE: кадр `data: {...}` каждые `POLL_INTERVAL_MS` |
| `GET /api/metrics` | JSON-снапшот (удобно для curl/проверок) |

## Пороги алертов (§7.2)

| Метрика | OK | Warning | Critical |
|---------|----|---------|----------|
| GPU temp | < 75 °C | 75–84 °C | ≥ 85 °C |
| CPU temp | < 75 °C | 75–89 °C | ≥ 90 °C |
| Fan RPM | < 60 % от 20000 | 60–84 % | ≥ 85 % |
| GPU power | < 70 % лимита | 70–89 % | ≥ 90 % |

## Структура

```
├── src/app/api/stream/route.ts    # SSE
├── src/app/api/metrics/route.ts   # JSON-снапшот
├── src/app/page.tsx               # дашборд
├── src/lib/collectors/{gpu,cpu,fans,system,demo}.ts
├── src/lib/metrics/engine.ts      # общий цикл сбора
├── src/lib/useSystemMetrics.ts    # SSE-хук (реконнект 3 c)
├── src/components/dashboard/*     # SystemBar, GpuGrid, GpuCard, CpuPanel, FanPanel, PowerSummary
├── src/components/charts/*        # GpuTempChart, GpuUtilChart, MemUsageChart, PowerDrawChart
├── src/components/ui/*            # Card, StatusBadge, Gauge
├── scripts/setup.sh               # системные зависимости
└── .env.example
```

## Отладка

- `nvidia-smi` не работает от пользователя Node → `sudo usermod -aG video $USER` (§10).
- `sensors` пустой → `sudo sensors-detect`, ответьте Yes на все вопросы.
- `ipmitool` не работает → проверьте `lsmod | grep ipmi`; setup.sh подгружает модули.
- SSE не обновляется за nginx → убедитесь, что `proxy_buffering off` (и заголовок `X-Accel-Buffering: no` уже установлен).
- Логи коллекторов: `pm2 logs gpu-monitor`.

## Разработано по гайду

- §3.1–3.3 — парсинг nvidia-smi / sensors -j / ipmitool
- §5.2 — SSE endpoint (`runtime=nodejs`, `force-dynamic`)
- §6 — хук SSE, page, GpuCard
- §7.1–7.2 — тёмная тема (bg-gray-950) и пороги
- §8 — запуск (порт 3001), pm2, ufw
- §10 — не чаще 2 с на nvidia-smi (один общий интервал), SSE вместо polling
