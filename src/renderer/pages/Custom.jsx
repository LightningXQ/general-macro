import React, {useState, useRef, useEffect} from 'react';
import dropdownArrowBlack from '../assets/dropdown-arrow.png';
import dropdownArrowWhite from '../assets/dropdown-arrow-white.png';
import './Custom.css';

export default function Custom() {
    const [macroItems, setMacroItems] = useState([]);
    const [clickSpeed, setClickSpeed] = useState(1);
    const [repeatMode, setRepeatMode] = useState('forever'); // 'forever' | 'duration' | 'loop'
    const [durationValue, setDurationValue] = useState(30);
    const [durationUnit, setDurationUnit] = useState('seconds'); // 'seconds' | 'minutes' | 'hours'
    const [loopValue, setLoopValue] = useState(100);
    
    const [activeDropdown, setActiveDropdown] = useState(null);
    // non-blocking toggle
    const wasOpenOnMouseDownRef = useRef(false);
    
    // DropdownItem: IPC -> mainWin(this)
    useEffect(() => {
        if (!window.electronAPI?.onDropdownSelected) return;
        const cleanup = window.electronAPI.onDropdownSelected(({id, attr, value}) => {
            if (activeDropdown !== null) {
                handleModifyMacroItem(id, attr, value.id);
            }
        });
        return () => cleanup && cleanup();
    }, [activeDropdown]);
    
    // DropdownClose: IPC -> mainWin(this)
    useEffect(() => {
        if (!window.electronAPI?.onDropdownClosed) return;
        const cleanup = window.electronAPI.onDropdownClosed(() => {
            setActiveDropdown(null);
        });
        return () => cleanup && cleanup();
    }, []);
    
    const handleTriggerMouseDown = (id, attr) => {
        wasOpenOnMouseDownRef.current = (activeDropdown?.id === id && activeDropdown?.attr === attr);
    };
    
    const handleToggleDropdown = (target, id, attr, values) => {
        if (wasOpenOnMouseDownRef.current) {
            wasOpenOnMouseDownRef.current = false;
            return;
        }
        
        wasOpenOnMouseDownRef.current = false;
        setActiveDropdown({id, attr});
        
        const rect = target.getBoundingClientRect();
        window.electronAPI?.openDropdown({
            rect: {
                left: rect.left,
                bottom: rect.bottom,
                width: rect.width
            },
            id,
            attr,
            values,
            width: 250,
            height: 280
        });
    };
    
    const handleAddMacroItem = () => {
        const newItem = {
            id: Date.now(),
            type: 'idle',
            idleDurationValue: 50,
            idleDurationUnit: 'millisecond',
            buttonType: "leftButton",
            buttonEventType: "buttonDown",
            text: `새로 추가된 div (${macroItems.length + 1})`
        };
        setMacroItems([...macroItems, newItem]);
    };
    
    const handleModifyMacroItem = (id, attr, vId) => {
        setMacroItems(macroItems.map(item => {
            if (item.id === id) {
                return {...item, [attr]: vId};
            }
            return item;
        }));
    };
    
    const handleDeleteMacroItem = id => {
        setMacroItems(macroItems.filter(item => item.id !== id));
    };
    
    const getRepeatBadgeText = () => {
        if (repeatMode === 'forever') return 'forever';
        if (repeatMode === 'duration') return `for ${durationValue} ${durationUnit}`;
        if (repeatMode === 'loop') return `for ${loopValue} loops`;
        return '';
    };
    
    return (
        <div className="cstm-container">
            <div className="macro-script-input">
                {macroItems.map(item => (
                    <div key={item.id} className="macro-item">
                        <button
                            className={`dropdown ${(activeDropdown?.id === item.id && activeDropdown?.attr === 'type') ? 'open' : ''}`}
                            onMouseDown={() => handleTriggerMouseDown(item.id, 'type')}
                            onClick={
                                e => handleToggleDropdown(
                                    e.currentTarget,
                                    item.id,
                                    "type",
                                    [
                                        {
                                            id: 'idle',
                                            label: 'Idle',
                                            selected: item.type === 'idle'
                                        },
                                        {
                                            id: 'mouse',
                                            label: 'Mouse',
                                            // subLabel: 'Keys only — add at least one key',
                                            selected: item.type === 'mouse'
                                        },
                                        {
                                            id: 'key',
                                            label: 'Key',
                                            selected: item.type === 'key'
                                        }
                                    ]
                                )
                            }
                        >
                            <span className="dropdown-name">
                                {
                                    item.type === "idle" ? "Idle" :
                                        item.type === "mouse" ? "Mouse" :
                                            item.type === "key" ? "Key" : "ERROR"
                                }
                            </span>
                            {
                                activeDropdown?.id === item.id && activeDropdown?.attr === 'type' ?
                                    <img src={dropdownArrowWhite} alt="dropdownArrow" className="dropdown-arrow"/> :
                                    <img src={dropdownArrowBlack} alt="dropdownArrow" className="dropdown-arrow"/>
                            }
                        </button>
                        <span>|</span>
                        {item.type === "idle" && (
                            <>
                                <span>Wait for</span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    className="idle-duration-input"
                                    value={item.idleDurationValue}
                                    onChange={e => handleModifyMacroItem(item.id, 'idleDurationValue', Math.max(1, parseInt(e.target.value) || 1))}
                                />
                                <button
                                    className={`dropdown ${(activeDropdown?.id === item.id && activeDropdown?.attr === 'idleDurationUnit') ? 'open' : ''}`}
                                    onMouseDown={() => handleTriggerMouseDown(item.id, 'idleDurationUnit')}
                                    onClick={
                                        e => handleToggleDropdown(
                                            e.currentTarget,
                                            item.id,
                                            "idleDurationUnit",
                                            [
                                                {
                                                    id: 'millisecond',
                                                    label: 'millisecond',
                                                    selected: item.idleDurationUnit === 'millisecond'
                                                },
                                                {
                                                    id: 'second',
                                                    label: 'second',
                                                    selected: item.idleDurationUnit === 'second'
                                                },
                                                {
                                                    id: 'minute',
                                                    label: 'minute',
                                                    selected: item.idleDurationUnit === 'minute'
                                                },
                                                {
                                                    id: 'hour',
                                                    label: 'hour',
                                                    selected: item.idleDurationUnit === 'hour'
                                                }
                                            ]
                                        )
                                    }
                                >
                                    <span className="dropdown-name">
                                        {
                                            item.idleDurationUnit === "millisecond" ? "milliseconds" :
                                                item.idleDurationUnit === "second" ? "seconds" :
                                                    item.idleDurationUnit === "minute" ? "minutes" :
                                                        item.idleDurationUnit === "hour" ? "hours" : "ERROR"
                                        }
                                    </span>
                                    {
                                        activeDropdown?.id === item.id && activeDropdown?.attr === 'idleDurationUnit' ?
                                            <img src={dropdownArrowWhite} alt="dropdownArrow"
                                                 className="dropdown-arrow"/> :
                                            <img src={dropdownArrowBlack} alt="dropdownArrow"
                                                 className="dropdown-arrow"/>
                                    }
                                </button>
                            </>
                        )}
                        {item.type === 'mouse' && (
                            <>
                                <button
                                    className={`dropdown ${(activeDropdown?.id === item.id && activeDropdown?.attr === 'buttonType') ? 'open' : ''}`}
                                    onMouseDown={() => handleTriggerMouseDown(item.id, 'buttonType')}
                                    onClick={
                                        e => handleToggleDropdown(
                                            e.currentTarget,
                                            item.id,
                                            "buttonType",
                                            [
                                                {
                                                    id: 'leftButton',
                                                    label: 'Left Button',
                                                    selected: item.buttonType === 'leftButton'
                                                },
                                                {
                                                    id: 'middleButton',
                                                    label: 'Middle Button',
                                                    // subLabel: 'Keys only — add at least one key',
                                                    selected: item.buttonType === 'middleButton'
                                                },
                                                {
                                                    id: 'rightButton',
                                                    label: 'Right Button',
                                                    selected: item.buttonType === 'rightButton'
                                                }
                                            ]
                                        )
                                    }
                                >
                                    <span className="dropdown-name">
                                        {
                                            item.buttonType === "leftButton" ? "Left" :
                                                item.buttonType === "middleButton" ? "Middle" :
                                                    item.buttonType === "rightButton" ? "Right" : "ERROR"
                                        }
                                    </span>
                                    {
                                        activeDropdown?.id === item.id && activeDropdown?.attr === 'buttonType' ?
                                            <img src={dropdownArrowWhite} alt="dropdownArrow"
                                                 className="dropdown-arrow"/> :
                                            <img src={dropdownArrowBlack} alt="dropdownArrow"
                                                 className="dropdown-arrow"/>
                                    }
                                </button>
                                <button
                                    className={`dropdown ${(activeDropdown?.id === item.id && activeDropdown?.attr === 'buttonEventType') ? 'open' : ''}`}
                                    onMouseDown={() => handleTriggerMouseDown(item.id, 'buttonEventType')}
                                    onClick={
                                        e => handleToggleDropdown(
                                            e.currentTarget,
                                            item.id,
                                            "buttonEventType",
                                            [
                                                {
                                                    id: 'buttonUp',
                                                    label: 'Button Up',
                                                    selected: item.buttonEventType === 'buttonUp'
                                                },
                                                {
                                                    id: 'buttonDown',
                                                    label: 'Button Down',
                                                    // subLabel: 'Keys only — add at least one key',
                                                    selected: item.buttonEventType === 'buttonDown'
                                                },
                                                {
                                                    id: 'buttonClick',
                                                    label: 'Click',
                                                    selected: item.buttonEventType === 'buttonClick'
                                                }
                                            ]
                                        )
                                    }
                                >
                                    <span className="dropdown-name">
                                        {
                                            item.buttonEventType === "buttonUp" ? "Up" :
                                                item.buttonEventType === "buttonDown" ? "Down" :
                                                    item.buttonEventType === "buttonClick" ? "Click" : "ERROR"
                                        }
                                    </span>
                                    {
                                        activeDropdown?.id === item.id && activeDropdown?.attr === 'buttonEventType' ?
                                            <img src={dropdownArrowWhite} alt="dropdownArrow"
                                                 className="dropdown-arrow"/> :
                                            <img src={dropdownArrowBlack} alt="dropdownArrow"
                                                 className="dropdown-arrow"/>
                                    }
                                </button>
                                <span>at</span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    className="mouse-target-x"
                                    value={item.mouseTargetX}
                                    onChange={e => handleModifyMacroItem(item.id, 'mouseTargetX', e.target.value)}
                                    placeholder="pos X"
                                />
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    className="mouse-target-y"
                                    value={item.mouseTargetY}
                                    onChange={e => handleModifyMacroItem(item.id, 'mouseTargetY', e.target.value)}
                                    placeholder="pos Y"
                                />
                            </>
                        )}
                        {item.type === 'key' && (
                            <>
                                <button
                                    className={`dropdown ${(activeDropdown?.id === item.id && activeDropdown?.attr === 'keyEventType') ? 'open' : ''}`}
                                    onMouseDown={() => handleTriggerMouseDown(item.id, 'keyEventType')}
                                    onClick={
                                        e => handleToggleDropdown(
                                            e.currentTarget,
                                            item.id,
                                            "keyEventType",
                                            [
                                                {
                                                    id: 'keyUp',
                                                    label: 'Key Up',
                                                    selected: item.keyEventType === 'keyUp'
                                                },
                                                {
                                                    id: 'keyDown',
                                                    label: 'Key Down',
                                                    selected: item.keyEventType === 'keyDown'
                                                },
                                                {
                                                    id: 'keyTap',
                                                    label: 'Tap',
                                                    selected: item.keyEventType === 'keyTap'
                                                }
                                            ]
                                        )
                                    }
                                >
                                    <span className="dropdown-name">
                                        {
                                            item.keyEventType === "keyUp" ? "Up" :
                                                item.keyEventType === "keyDown" ? "Down" :
                                                    item.keyEventType === "keyTap" ? "Tap" : "ERROR"
                                        }
                                    </span>
                                    {
                                        activeDropdown?.id === item.id && activeDropdown?.attr === 'keyEventType' ?
                                            <img src={dropdownArrowWhite} alt="dropdownArrow"
                                                 className="dropdown-arrow"/> :
                                            <img src={dropdownArrowBlack} alt="dropdownArrow"
                                                 className="dropdown-arrow"/>
                                    }
                                </button>
                            </>
                        )}
                        <button
                            className="macro-item-delete-button"
                            onClick={() => handleDeleteMacroItem(item.id)}
                            title="delete"
                            value="-"
                        >
                            –
                        </button>
                    </div>
                ))}
                
                {/* + 버튼 */}
                <button onClick={handleAddMacroItem} className="macro-item-add-button">
                    +
                </button>
            </div>
            
            <div className="option-group">
                <div className="speed-container">
                    <div className="speed-header">
                        <span className="title">Speed</span>
                        <span className="speed-badge">×{Number(clickSpeed).toFixed(1)}</span>
                    </div>
                    
                    <div className="slider-row">
                        <input
                            id="slider"
                            type="range"
                            min="0.1"
                            max="10"
                            step="0.1"
                            value={clickSpeed}
                            onChange={e => setClickSpeed(parseFloat(e.target.value))}
                        />
                    </div>
                </div>
                
                <div className="repeat-container">
                    <div className="repeat-header">
                        <span className="title">Repeat</span>
                        <span className="repeat-badge">{getRepeatBadgeText()}</span>
                    </div>
                    
                    <div className="repeat-options">
                        <label className={`radio-item ${repeatMode === 'forever' ? 'selected' : ''}`}>
                            <input
                                type="radio"
                                name="repeat-condition"
                                value="forever"
                                checked={repeatMode === 'forever'}
                                onChange={() => setRepeatMode('forever')}
                            />
                            <span>Forever — until I stop it</span>
                        </label>
                        
                        <label className={`radio-item ${repeatMode === 'duration' ? 'selected' : ''}`}>
                            <input
                                type="radio"
                                name="repeat-condition"
                                value="duration"
                                checked={repeatMode === 'duration'}
                                onChange={() => setRepeatMode('duration')}
                            />
                            <span>For</span>
                            <div className="inline-inputs" onClick={e => e.stopPropagation()}>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    className="count-input"
                                    value={durationValue}
                                    onFocus={() => setRepeatMode('duration')}
                                    onChange={e => setDurationValue(Math.max(1, parseInt(e.target.value) || 1))}
                                />
                                <select
                                    className="unit-select"
                                    value={durationUnit}
                                    onFocus={() => setRepeatMode('duration')}
                                    onChange={e => setDurationUnit(e.target.value)}
                                >
                                    <option value="seconds">Seconds</option>
                                    <option value="minutes">Minutes</option>
                                    <option value="hours">Hours</option>
                                </select>
                            </div>
                        </label>
                        
                        <label className={`radio-item ${repeatMode === 'loop' ? 'selected' : ''}`}>
                            <input
                                type="radio"
                                name="repeat-condition"
                                value="loop"
                                checked={repeatMode === 'loop'}
                                onChange={() => setRepeatMode('loop')}
                            />
                            <span>For</span>
                            <div className="inline-inputs" onClick={e => e.stopPropagation()}>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    className="count-input"
                                    value={loopValue}
                                    onFocus={() => setRepeatMode('loop')}
                                    onChange={e => setLoopValue(Math.max(1, parseInt(e.target.value) || 1))}
                                />
                                <span className="unit-text">loops</span>
                            </div>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}
