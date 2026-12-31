'use strict';
/* Github下载器（Github Downloding）桌面版 · Electron 主进程
   负责：创建窗口、选择保存文件夹（系统原生对话框）、把下载内容写入文件夹 */
const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

let win = null;
let chosenDir = null;          /* 用户在界面上选择的保存文件夹（绝对路径） */
let downloadHookBound = false;

function safeName(name){
  let n = String(name || '').replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').trim();
  n = n.replace(/^\.+/, '');
  return n || 'download.bin';
}

function uniquePath(dir, name){
  const ext = path.extname(name);
  const base = path.basename(name, ext);
  let target = path.join(dir, name);
  let i = 1;
  while (fs.existsSync(target)) {
    target = path.join(dir, base + ' (' + i + ')' + ext);
    i++;
  }
  return target;
}

/* 浏览器原生下载（blob 或直链回退）时，如果已选保存文件夹，就落到该文件夹 */
function bindDownloadHook(ses){
  if (downloadHookBound) return;
  downloadHookBound = true;
  ses.on('will-download', function(event, item){
    try{
      if (chosenDir) {
        item.setSavePath(uniquePath(chosenDir, safeName(item.getFilename())));
      }
    }catch(e){ /* 忽略，走 Electron 默认保存行为 */ }
  });
}

function createWindow(){
  win = new BrowserWindow({
    width: 1280,
    height: 880,
    minWidth: 980,
    minHeight: 640,
    title: 'Github下载器（Github Downloding）',
    backgroundColor: '#ffffff',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));

  /* 页面里的外链（在 GitHub 打开等）用系统浏览器打开，不在应用内跳走 */
  win.webContents.setWindowOpenHandler(function(details){
    if (/^https?:\/\//i.test(details.url)) shell.openExternal(details.url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', function(e, url){
    if (!url.startsWith('file://')) {
      e.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  bindDownloadHook(win.webContents.session);
  win.on('closed', function(){ win = null; });
}

ipcMain.handle('pick-folder', async function(){
  const opts = {
    title: '选择下载保存文件夹',
    buttonLabel: '保存到此处',
    properties: ['openDirectory', 'createDirectory']
  };
  const res = win ? await dialog.showOpenDialog(win, opts) : await dialog.showOpenDialog(opts);
  if (res.canceled || !res.filePaths.length) return null;
  chosenDir = res.filePaths[0];
  return { path: chosenDir, name: path.basename(chosenDir) || chosenDir };
});

ipcMain.handle('clear-folder', function(){
  chosenDir = null;
  return true;
});

ipcMain.handle('save-file', async function(event, name, data){
  if (!chosenDir) throw new Error('未选择保存文件夹');
  const u8 = data instanceof Uint8Array ? data : new Uint8Array(data);
  const target = uniquePath(chosenDir, safeName(name));
  await fs.promises.writeFile(target, Buffer.from(u8));
  return { path: target };
});

app.whenReady().then(function(){
  createWindow();
  app.on('activate', function(){
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function(){
  if (process.platform !== 'darwin') app.quit();
});
