// Fila online do xadrez. A sala fica no Worker; aqui só abre o WebSocket.
import { SERVER_URL } from '../config.js';

export function openSearch({ name, token, onMessage, onClose }) {
  const url = `${SERVER_URL}/ws/xadrez?name=${encodeURIComponent(name || 'Docão')}`;
  let ws;
  try {
    ws = token ? new WebSocket(url, ['docao', 'tk.' + token]) : new WebSocket(url);
  } catch {
    onClose();
    return { send() {}, close() {} };
  }
  ws.addEventListener('message', (ev) => {
    let msg; try { msg = JSON.parse(ev.data); } catch { return; }
    if (msg) onMessage(msg);
  });
  ws.addEventListener('close', () => onClose());
  ws.addEventListener('error', () => { /* o close vem em seguida */ });
  return {
    send(obj) { if (ws.readyState === 1) ws.send(JSON.stringify(obj)); },
    close() { ws.close(); },
  };
}
