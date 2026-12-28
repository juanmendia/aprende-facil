export function getDeviceId() {
  const key = "af_device_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

export function deviceHeaders() {
  return { "x-device-id": getDeviceId(), "content-type": "application/json" };
}
