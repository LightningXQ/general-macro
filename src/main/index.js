import {app, BrowserWindow, globalShortcut, ipcMain} from 'electron';
import {join} from 'path';
import robot from 'robotjs'; // OS 레벨 마우스/키보드 제어 라이브러리

let mainWin = null;
let dropdownWin = null;
let macroInterval = null;

// 글로벌 상태 관리 변수
let macroActive = false;
let clickTarget = 'left'; // left | right | keyboard_a | nothing
let clickType = 'single'; // single | double
let cpsValue = 10;

function createWindow() {
    mainWin = new BrowserWindow({
        width: 660,
        height: 360,
        resizable: false,
        frame: false,
        icon: join(__dirname, '../../resources/icon.png'),
        webPreferences: {
            preload: join(__dirname, '../preload/preload.mjs'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false
        }
    });
}

function createDropdownWindow() {
    dropdownWin = new BrowserWindow({
        width: 250, // 드롭다운 너비 (필요시 동적 조절 가능)
        height: 280, // 드롭다운 최대 높이
        parent: mainWin, // 부모 창 지정
        frame: false,
        transparent: true, // 투명 배경 허용 (둥근 모서리, 그림자용)
        resizable: false,
        movable: false,
        show: false, // 초기에는 숨김
        skipTaskbar: true, // 작업 표시줄에 아이콘 안 뜨게 설정
        webPreferences: {
            preload: join(__dirname, '../preload/preload.mjs'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: false
        }
    });
}

// 매크로 실행 루프 함수
function startMacroLoop() {
    if (macroInterval) clearInterval(macroInterval);
    if (cpsValue <= 0) return;
    
    const intervalTime = 1000 / cpsValue; // CPS → 간격(ms)
    
    macroInterval = setInterval(() => {
        if (!macroActive) return;
        
        if (clickTarget === 'nothing') {
            return;
        } else if (clickTarget === 'keyboard_a') {
            robot.keyTap('a');
        } else {
            // left 또는 right 버튼 클릭
            const isDouble = clickType === 'double';
            robot.mouseClick(clickTarget, isDouble);
        }
    }, intervalTime);
}

function stopMacroLoop() {
    if (macroInterval) {
        clearInterval(macroInterval);
        macroInterval = null;
    }
}

// 앱 준비 완료 시 설정
app.whenReady().then(() => {
    // 👇 Windows 작업표시줄에서 Electron 기본 아이콘 대신 내 앱 전용 아이콘으로 분리 인식하도록 설정
    if (process.platform === 'win32') {
        app.setAppUserModelId('com.generalmacro.app');
    }
    
    createWindow();
    createDropdownWindow();
    
    // 개발 환경에서는 HMR 지원 Vite 개발서버 URL 로드, 배포 환경에서는 빌드된 html 로드
    if (process.env.ELECTRON_RENDERER_URL) {
        mainWin.loadURL(process.env.ELECTRON_RENDERER_URL);
        dropdownWin.loadURL(`${process.env.ELECTRON_RENDERER_URL}#/dropdown`);
    } else {
        mainWin.loadFile(join(__dirname, '../renderer/index.html'));
        dropdownWin.loadFile(join(__dirname, '../renderer/index.html'), {hash: 'dropdown'});
    }
    
    // 메인 창이 움직이거나 숨겨지면 드롭다운 닫기
    mainWin.on('move', () => dropdownWin?.hide());
    mainWin.on('hide', () => dropdownWin?.hide());
    dropdownWin.on('blur', () => dropdownWin?.hide());
    
    dropdownWin.on('hide', () => mainWin?.webContents.send('dropdown-closed'));
    
    // 전역 단축키 F8 등록
    globalShortcut.register('F8', () => {
        if (mainWin && !mainWin.isDestroyed()) {
            mainWin.webContents.send('global-f8-pressed');
        }
    });
});

// 창 제어
ipcMain.on('minimize-app', () => mainWin && mainWin.minimize());
ipcMain.on('close-app', () => mainWin && mainWin.close());

// 1. 렌더러에서 드롭다운 열기 요청 시
ipcMain.on('open-dropdown', (event, {rect, id, attr, values, width = 250, height}) => {
    if (!dropdownWin || !mainWin) return;
    
    // 메인 창의 현재 화면상 절대 좌표 가져오기
    const [winX, winY] = mainWin.getPosition();
    
    // 버튼 바로 아래의 화면 절대 좌표 계산 (정수형 필수)
    const x = Math.round(winX + rect.left);
    const y = Math.round(winY + rect.bottom + 4); // 버튼 아래 4px 여백
    
    const targetWidth = Math.round(width || (rect.width ? Math.max(rect.width, 240) : 250));
    const targetHeight = Math.round(height || (values ? Math.min(values.length * 40 + 120, 280) : 260));
    
    // 드롭다운 창 크기 및 위치 설정
    dropdownWin.setBounds({
        x,
        y,
        width: targetWidth,
        height: targetHeight
    });
    
    dropdownWin.webContents.send('dropdown-opened', {id, attr, values});
    dropdownWin.show();
    dropdownWin.focus();
});

ipcMain.on('close-dropdown', () => {
    dropdownWin?.hide();
});

// 2. 드롭다운에서 항목 선택 시 메인 창으로 결과 전달
ipcMain.on('select-dropdown-item', (event, {id, attr, value}) => {
    dropdownWin?.hide();
    mainWin?.webContents.send('dropdown-selected', {id, attr, value});
});

// 설정 동기화 수신
ipcMain.on('update-settings', (event, data) => {
    clickTarget = data.clickTarget;
    clickType = data.clickType;
    cpsValue = parseInt(data.cpsValue);
    console.log(`[설정 동기화] 대상:${clickTarget}, 타입:${clickType}, CPS:${cpsValue}`);
});

// 매크로 시작/중지 제어 (invoke/handle 패턴)
ipcMain.handle('control-macro', (event, action) => {
    if (action === 'start' && !macroActive) {
        macroActive = true;
        startMacroLoop();
        return 'STARTED';
    } else if (action === 'stop') {
        macroActive = false;
        stopMacroLoop();
        return 'STOPPED';
    }
    return null;
});

// 앱 종료 시 단축키 해제
app.on('will-quit', () => {
    globalShortcut.unregisterAll();
});
