import React, {useState, useEffect} from 'react';
import Simple from './pages/Simple';
import Track from './pages/Track';
import Custom from './pages/Custom';
import logo from './assets/logo.png';

export default function App() {
    const [activeTab, setActiveTab] = useState('simple');
    const [isRunning, setIsRunning] = useState(false);
    
    // 창 제어
    const handleMinimize = () => {
        window.electronAPI?.minimizeApp();
    };
    
    const handleClose = () => {
        window.electronAPI?.closeApp();
    };
    
    // START / STOP 토글
    const toggleMacro = async () => {
        if (!window.electronAPI) return;
        if (!isRunning) {
            const res = await window.electronAPI.controlMacro('start');
            if (res === 'STARTED') setIsRunning(true);
        } else {
            const res = await window.electronAPI.controlMacro('stop');
            if (res === 'STOPPED') setIsRunning(false);
        }
    };
    
    // F8 글로벌 단축키 리스너 등록
    useEffect(() => {
        if (!window.electronAPI?.onF8Pressed) return;
        const cleanup = window.electronAPI.onF8Pressed(() => {
            toggleMacro();
        });
        return () => cleanup && cleanup();
    }, [isRunning]);
    
    return (
        <div className="app-container">
            {/* 커스텀 타이틀바 */}
            <div className="title-bar">
                <div className="title-left">
                    <img src={logo} alt="logo" className="title-logo" />
                    <div className="title-text">General Macro</div>
                </div>
                <div className="window-controls">
                    <button className="control-btn" onClick={handleMinimize}>─</button>
                    <button className="control-btn close" onClick={handleClose}>✕</button>
                </div>
            </div>
            
            <div className="content-container">
                {/* 상단 탭 및 프로필 */}
                <div className="header-bar">
                    <div className="tabs">
                        <button
                            className={`tab ${activeTab === 'simple' ? 'active' : ''}`}
                            onClick={() => setActiveTab('simple')}
                        >
                            Simple
                        </button>
                        <button
                            style={{letterSpacing: "0.05em"}}
                            className={`tab ${activeTab === 'track' ? 'active' : ''}`}
                            onClick={() => setActiveTab('track')}
                        >
                            Track
                        </button>
                        <button
                            className={`tab ${activeTab === 'custom' ? 'active' : ''}`}
                            onClick={() => setActiveTab('custom')}
                        >
                            Custom
                        </button>
                    </div>
                    <div>
                        <select id="profile">
                            <option>Untitled •</option>
                        </select>
                    </div>
                </div>
                
                {/* 매크로 설정 옵션 */}
                <div className="config-row">
                    {activeTab === "simple" && <Simple/>}
                    {activeTab === "track" && <Track/>}
                    {activeTab === "custom" && <Custom/>}
                </div>
                
                {/* 하단 실행 버튼 */}
                <div className="button-row">
                    <button
                        className={`action-btn ${isRunning ? 'btn-stop' : 'btn-start'}`}
                        onClick={toggleMacro}
                    >
                        <span>{isRunning ? '■' : '▷'}</span>
                        <span>{isRunning ? 'STOP' : 'START'}</span>
                        <span style={{fontSize: '12px', opacity: 0.8, fontWeight: 'normal', marginLeft: '5px'}}>
                          F8
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
}
