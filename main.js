const { app, BrowserWindow, screen, ipcMain } = require('electron');
const axios = require('axios');

try { require('electron-reloader')(module); } catch (_) {}

app.commandLine.appendSwitch('ignore-certificate-errors');
const https = require('https');
const agent = new https.Agent({ rejectUnauthorized: false });

let mainWindow;

function createWindow() {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.bounds;

    mainWindow = new BrowserWindow({
        width: width,
        height: height,
        x: 0,
        y: 0,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        resizable: false,
        hasShadow: false,
        skipTaskbar: true,
        type: 'toolbar',
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    mainWindow.loadFile('index.html');
    mainWindow.setIgnoreMouseEvents(true, { forward: true });
    mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    mainWindow.setAlwaysOnTop(true, "screen-saver");
}

ipcMain.on('set-ignore-mouse-events', (event, ignore, options) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if(win) win.setIgnoreMouseEvents(ignore, { forward: true });
});

function iniciarBuscaDeDados() {
    setInterval(async () => {
        try {
            const url = 'https://127.0.0.1:2999/liveclientdata/allgamedata';
            const response = await axios.get(url, { httpsAgent: agent, timeout: 500 });
            if (mainWindow && response.data) {
                mainWindow.webContents.send('atualizar-dados', {
                    players: response.data.allPlayers,
                    gameTime: response.data.gameData.gameTime,
                    events: response.data.events
                });
            }
        } catch (error) {}
    }, 500);
}

app.whenReady().then(() => { createWindow(); iniciarBuscaDeDados(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });