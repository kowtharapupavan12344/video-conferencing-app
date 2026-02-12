import React, { useState } from "react";
import { Video } from "lucide-react";

const CreateRoom = ({ setRoomID }) => {
    const [inputValue, setInputValue] = useState("");

    const handleJoin = () => {
        if (inputValue.trim()) {
            setRoomID(inputValue.trim());
        }
    };

    const handleCreate = () => {
        const id = Math.random().toString(36).substring(2, 9);
        setRoomID(id);
    };

    return (
        <div className="landing-page">
            <div className="glass" style={{ padding: '40px', textAlign: 'center' }}>
                <Video size={64} color="#6366f1" style={{ marginBottom: '20px' }} />
                <h1 style={{ marginBottom: '10px' }}>Join a Meeting</h1>
                <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '30px' }}>
                    Real-time video conferencing for everyone.
                </p>

                <input
                    type="text"
                    placeholder="Enter Room ID"
                    className="input-box"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                />

                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                    <button className="glow-button" onClick={handleJoin}>Join Room</button>
                    <button
                        className="glow-button"
                        style={{ background: 'rgba(255,255,255,0.1)', boxShadow: 'none' }}
                        onClick={handleCreate}
                    >
                        Create New Room
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateRoom;
