import {contextBridge, ipcRenderer} from 'electron';

// contextBridge를 통해 렌더러에 안전한 API 노출
contextBridge.exposeInMainWorld('electronAPI', {
    // 창 제어
    minimizeApp: () => ipcRenderer.send('minimize-app'),
    closeApp: () => ipcRenderer.send('close-app'),
    
    // 설정 동기화 (렌더러 → 메인)
    updateSettings: (target, type, cps) =>
        ipcRenderer.send('update-settings', {clickTarget: target, clickType: type, cpsValue: cps}),
    
    // 매크로 시작/중지 (invoke/handle 패턴으로 응답 수신)
    controlMacro: (action) => ipcRenderer.invoke('control-macro', action),
    
    // 전역 F8 단축키 이벤트 수신 (메인 → 렌더러)
    onF8Pressed: (callback) => {
        const subscription = () => callback();
        ipcRenderer.on('global-f8-pressed', subscription);
        return () => ipcRenderer.removeListener('global-f8-pressed', subscription);
    },

    // 드롭다운 자식 창 제어
    openDropdown: (data) => ipcRenderer.send('open-dropdown', data),
    closeDropdown: () => ipcRenderer.send('close-dropdown'),
    onDropdownOpened: (callback) => {
        const subscription = (event, data) => callback(data);
        ipcRenderer.on('dropdown-opened', subscription);
        return () => ipcRenderer.removeListener('dropdown-opened', subscription);
    },
    onDropdownClosed: (callback) => {
        const subscription = () => callback();
        ipcRenderer.on('dropdown-closed', subscription);
        return () => ipcRenderer.removeListener('dropdown-closed', subscription);
    },
    selectDropdownItem: (data) => ipcRenderer.send('select-dropdown-item', data),
    onDropdownSelected: (callback) => {
        const subscription = (event, data) => callback(data);
        ipcRenderer.on('dropdown-selected', subscription);
        return () => ipcRenderer.removeListener('dropdown-selected', subscription);
    }
});
