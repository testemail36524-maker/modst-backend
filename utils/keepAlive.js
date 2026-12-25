import https from 'https';

const startKeepAlive = () => {
  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) return;

  const pingUrl = backendUrl.endsWith('/health') ? backendUrl : `${backendUrl.replace(/\/$/, '')}/health`;
  const PING_INTERVAL = 14 * 60 * 1000;

  setInterval(() => {
    https
      .get(pingUrl, (res) => {
        console.log(`[Keep-Alive] Pinged ${pingUrl} -> ${res.statusCode}`);
      })
      .on('error', (err) => {
        console.error('[Keep-Alive] Ping error:', err.message);
      });
  }, PING_INTERVAL);

  console.log(`[Keep-Alive] Scheduled every 14m -> ${pingUrl}`);
};

export default startKeepAlive;
