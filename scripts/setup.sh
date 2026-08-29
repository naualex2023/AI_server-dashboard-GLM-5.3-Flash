#!/usr/bin/env bash
# scripts/setup.sh — установка системных зависимостей на сервере
# (development_guide.md §8.1: Ubuntu 22.04+, lm-sensors, ipmitool, sudoers, IPMI-модули, ufw)
set -euo pipefail

echo "[setup] 1/6 nvidia-smi..."
if command -v nvidia-smi >/dev/null 2>&1; then
  nvidia-smi --query-gpu=index,name --format=csv,noheader || true
else
  echo "[setup] nvidia-smi не найден — установите драйвер NVIDIA (см. README, раздел 'NVIDIA driver')"
fi

echo "[setup] 2/6 lm-sensors + ipmitool..."
sudo apt-get update -qq
sudo apt-get install -y -qq lm-sensors ipmitool

echo "[setup] 3/6 sensors-detect (нужен интерактивный терминал; прервать — Ctrl+C)..."
sudo sensors-detect </dev/null || true

echo "[setup] 4/6 IPMI модули ядра..."
for module in ipmi_msghandler ipmi_devintf ipmi_si; do
  if ! lsmod | grep -q "${module}"; then
    sudo modprobe "${module}" || true
  fi
done
# Автозагрузка модулей после перезагрузки
printf 'ipmi_msghandler\nipmi_devintf\nipmi_si\n' \
  | sudo tee /etc/modules-load.d/ipmi.conf >/dev/null

echo "[setup] 5/6 sudoers для ipmitool (NOPASSWD, только для 'sensor list')..."
USER_NAME="${SUDO_USER:-$(whoami)}"
SUDOERS_FILE=/etc/sudoers.d/ipmi-monitor
printf '%s ALL=(root) NOPASSWD: /usr/bin/ipmitool sensor list\n' "${USER_NAME}" \
  | sudo tee "${SUDOERS_FILE}" >/dev/null
sudo chmod 440 "${SUDOERS_FILE}"
sudo visudo -c >/dev/null && echo "[setup] sudoers валиден (${SUDOERS_FILE})"

echo "[setup] 6/6 фаервол..."
if command -v ufw >/dev/null 2>&1; then
  sudo ufw allow "${PORT:-3001}"/tcp >/dev/null 2>&1 || true
  echo "[setup] ufw: открыт порт ${PORT:-3001}"
else
  echo "[setup] ufw не установлен — порт ${PORT:-3001} пропущен"
fi

echo "[setup] готово. Дальше: npm install && npm run build && pm2 start ..."
