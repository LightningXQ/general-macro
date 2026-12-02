import React, {useState, useEffect} from 'react';
import './DropdownWindow.css';

export default function DropdownWindow() {
    const [id, setId] = useState('');
    const [attr, setAttr] = useState('');
    const [items, setItems] = useState([]);
    
    useEffect(() => {
        if (!window.electronAPI?.onDropdownOpened) return;
        const cleanup = window.electronAPI.onDropdownOpened((data) => {
            setId(data.id);
            setAttr(data.attr);
            setItems(data.values);
            
            console.log(data);
        });
        return () => cleanup && cleanup();
    }, []);
    
    const handleSelect = (value) => {
        // setItems(prev => prev.map(v => ({...v, selected: v.id === value.id})));
        window.electronAPI?.selectDropdownItem({id, attr, value});
    };
    
    return (
        <div className="dropdown-window-container">
            <div className="dropdown-window-panel">
                <div className="dropdown-window-options">
                    {items.map((item) => (
                        <div
                            key={item.id}
                            className={`dropdown-window-item ${item.selected ? 'selected' : ''}`}
                            onClick={() => handleSelect(item)}
                        >
                            <span className="dropdown-window-check">
                                {item.selected ? '✓' : ''}
                            </span>
                            <div className="dropdown-window-text">
                                <span className="dropdown-window-label">{item.label}</span>
                                {item.subLabel && (
                                    <span className="dropdown-window-sublabel">{item.subLabel}</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
