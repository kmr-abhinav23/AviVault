const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

// Safe Linux GPU acceleration fallback to prevent white screen on Linux environments with hardware/driver issues
if (process.platform === 'linux') {
  app.disableHardwareAcceleration();
}

let mainWindow = null;
let pythonProcess = null;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
const PORT = process.env.PORT || 5173;

function getBackendExecutable() {
  const isWin = process.platform === 'win32';
  const binaryName = isWin ? 'avivault-backend.exe' : 'avivault-backend';

  if (!isDev) {
    // 1. Check packaged resources directory (AppImage / unpacked deb / production build)
    const resourcePath = path.join(process.resourcesPath, 'backend_dist', binaryName);
    if (fs.existsSync(resourcePath)) {
      return {
        command: resourcePath,
        args: [],
        cwd: path.join(process.resourcesPath, 'backend_dist')
      };
    }

    // 2. Check relative backend_dist directory fallback
    const relativePath = path.join(__dirname, '..', '..', 'backend_dist', binaryName);
    if (fs.existsSync(relativePath)) {
      return {
        command: relativePath,
        args: [],
        cwd: path.join(__dirname, '..', '..', 'backend_dist')
      };
    }
  }

  // Development Fallback: Run python with backend/run.py
  const venvPythonPath = isWin
    ? path.join(__dirname, '..', 'backend', 'venv', 'Scripts', 'python.exe')
    : path.join(__dirname, '..', 'backend', 'venv', 'bin', 'python');

  const pythonExec = fs.existsSync(venvPythonPath) ? venvPythonPath : (isWin ? 'python' : 'python3');
  const scriptPath = path.join(__dirname, '..', 'backend', 'run.py');
  const devCwd = path.join(__dirname, '..');

  return { command: pythonExec, args: [scriptPath], cwd: devCwd };
}

function startBackend() {
  const { command, args, cwd } = getBackendExecutable();

  if (!fs.existsSync(command) && (args.length === 0 || !fs.existsSync(args[0]))) {
    console.log('[Electron] Backend entry point not found, operating in local-first database mode.');
    return;
  }

  console.log(`[Electron] Launching backend process: ${command} ${args.join(' ')} (cwd: ${cwd})`);

  try {
    pythonProcess = spawn(command, args, {
      cwd: cwd,
      env: { ...process.env, PYTHONUNBUFFERED: '1' }
    });

    pythonProcess.stdout.on('data', (data) => {
      console.log(`[Backend stdout]: ${data.toString().trim()}`);
    });

    pythonProcess.stderr.on('data', (data) => {
      console.error(`[Backend stderr]: ${data.toString().trim()}`);
    });

    pythonProcess.on('close', (code) => {
      console.log(`[Backend] Backend process exited with code ${code}`);
      pythonProcess = null;
    });

    pythonProcess.on('error', (err) => {
      console.error('[Backend] Failed to start backend process:', err);
      pythonProcess = null;
    });
  } catch (err) {
    console.error('[Backend] Exception spawning backend process:', err);
  }
}

function stopBackend() {
  if (pythonProcess) {
    console.log('[Electron] Terminating backend process...');
    try {
      if (process.platform === 'win32') {
        spawn('taskkill', ['/pid', pythonProcess.pid, '/f', '/t']);
      } else {
        pythonProcess.kill('SIGTERM');
      }
    } catch (e) {
      console.error('[Electron] Error terminating backend process:', e);
    }
    pythonProcess = null;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 800,
    minHeight: 600,
    title: 'AviVault — Personal Shortcut & Credential Organizer',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  // Open external HTTP/HTTPS links in native default browser instead of inside Electron
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else if (isDev) {
    mainWindow.loadURL(`http://localhost:${PORT}`);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  startBackend();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    stopBackend();
    app.quit();
  }
});

app.on('before-quit', () => {
  stopBackend();
});

app.on('will-quit', () => {
  stopBackend();
});
