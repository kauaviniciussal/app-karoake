const { app, BrowserWindow, session, shell } = require('electron');
const http = require('http'), fs = require('fs'), path = require('path');

// Servidor local: o YouTube só incorpora vídeos em páginas http(s), não em file://
const server = http.createServer((q, r) => {
  r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(path.join(__dirname, 'index.html')).pipe(r);
});
let port = 48123;
server.on('error', () => { port = 0; server.listen(0); });

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(perm === 'media'));
  const win = new BrowserWindow({ width: 1200, height: 760, autoHideMenuBar: true, backgroundColor: '#120d1f' });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  const open = () => win.loadURL('http://localhost:' + server.address().port);
  server.once('listening', open);
  server.listen(port);
});
app.on('window-all-closed', () => app.quit());
