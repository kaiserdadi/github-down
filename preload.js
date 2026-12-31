'use strict';
/* 预加载脚本：只向页面暴露「选择文件夹 / 清除文件夹 / 写入文件」三个能力 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopBridge', {
  pickFolder: function(){
    return ipcRenderer.invoke('pick-folder');
  },
  clearFolder: function(){
    return ipcRenderer.invoke('clear-folder');
  },
  saveFile: function(name, arrayBuffer){
    let u8;
    if (arrayBuffer instanceof ArrayBuffer) {
      u8 = new Uint8Array(arrayBuffer);
    } else if (ArrayBuffer.isView(arrayBuffer)) {
      u8 = new Uint8Array(arrayBuffer.buffer, arrayBuffer.byteOffset, arrayBuffer.byteLength);
    } else {
      u8 = arrayBuffer;
    }
    return ipcRenderer.invoke('save-file', String(name), u8);
  }
});
