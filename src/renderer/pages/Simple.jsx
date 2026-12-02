import React, {useState, useEffect} from 'react';
import './Simple.css';

export default function Simple() {
    const [clickTarget, setClickTarget] = useState('middle');
    const [clickType, setClickType] = useState('single');
    const [cpsSpeed, setCpsSpeed] = useState('10');
    
    // 메인 프로세스로 설정 동기화
    const syncSettings = (target = clickTarget, type = clickType, cps = cpsSpeed) => {
        window.electronAPI?.updateSettings(target, type, cps);
    };
    
    useEffect(() => {
        // 최초 마운트 시 설정 동기화
        syncSettings();
    }, [clickTarget, clickType, cpsSpeed]);
    
    return (
        <div className="smpl-container">
            {/* 매크로 설정 옵션 */}
            <div className="click-config">
                <select
                    value={clickTarget}
                    onChange={e => setClickTarget(e.target.value)}
                >
                    <option value="leftButton">Left Button</option>
                    <option value="rightButton">Right Button</option>
                    <option value="middleButton">Middle Button</option>
                </select>
                
                <select
                    value={clickType}
                    onChange={e => setClickType(e.target.value)}
                >
                    <option value="single">Single</option>
                    <option value="double">Double</option>
                    <option value="hold">Hold</option>
                </select>
                
                <span>at</span>
                <select
                    value={cpsSpeed}
                    onChange={e => setCpsSpeed(e.target.value)}
                >
                    <option value="1">1 cps</option>
                    <option value="5">5 cps</option>
                    <option value="10">10 cps</option>
                    <option value="20">20 cps</option>
                    <option value="50">50 cps</option>
                </select>
                
                <span>at</span>
                <select defaultValue="the cursor">
                    <option value="the cursor">the cursor</option>
                </select>
            </div>
            
            <div className="stop-config">
                <span>Stop</span>
                <select defaultValue="never">
                    <option value="never">never</option>
                </select>
            </div>
        </div>
    );
}