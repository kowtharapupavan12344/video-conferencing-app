import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import Peer from "simple-peer";
import Video from "./Video";
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff } from "lucide-react";

const Room = (props) => {
    const [peers, setPeers] = useState([]);
    const [micActive, setMicActive] = useState(true);
    const [videoActive, setVideoActive] = useState(true);

    const socketRef = useRef();
    const userVideo = useRef();
    const peersRef = useRef([]);
    const roomID = props.roomID;

    useEffect(() => {
        socketRef.current = io.connect("http://localhost:5000");

        navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((stream) => {
            userVideo.current.srcObject = stream;

            socketRef.current.emit("join-room", roomID);

            socketRef.current.on("all-users", (users) => {
                const peers = [];
                users.forEach((userID) => {
                    const peer = createPeer(userID, socketRef.current.id, stream);
                    peersRef.current.push({
                        peerID: userID,
                        peer,
                    });
                    peers.push({
                        peerID: userID,
                        peer,
                    });
                });
                setPeers(peers);
            });

            socketRef.current.on("user-joined", (payload) => {
                const peer = addPeer(payload.signal, payload.callerID, stream);
                peersRef.current.push({
                    peerID: payload.callerID,
                    peer,
                });

                const peerObj = {
                    peer,
                    peerID: payload.callerID,
                };

                setPeers((users) => [...users, peerObj]);
            });

            socketRef.current.on("receiving-returned-signal", (payload) => {
                const item = peersRef.current.find((p) => p.peerID === payload.id);
                item.peer.signal(payload.signal);
            });

            socketRef.current.on("user-left", (id) => {
                const peerObj = peersRef.current.find((p) => p.peerID === id);
                if (peerObj) {
                    peerObj.peer.destroy();
                }
                const peers = peersRef.current.filter((p) => p.peerID !== id);
                peersRef.current = peers;
                setPeers((users) => users.filter((p) => p.peerID !== id));
            });
        });

        return () => {
            socketRef.current.disconnect();
        };
    }, []);

    function createPeer(userToSignal, callerID, stream) {
        const peer = new Peer({
            initiator: true,
            trickle: false,
            stream,
        });

        peer.on("signal", (signal) => {
            socketRef.current.emit("sending-signal", {
                userToSignal,
                callerID,
                signal,
            });
        });

        return peer;
    }

    function addPeer(incomingSignal, callerID, stream) {
        const peer = new Peer({
            initiator: false,
            trickle: false,
            stream,
        });

        peer.on("signal", (signal) => {
            socketRef.current.emit("returning-signal", { signal, callerID });
        });

        peer.signal(incomingSignal);

        return peer;
    }

    const toggleMic = () => {
        const audioTrack = userVideo.current.srcObject.getAudioTracks()[0];
        audioTrack.enabled = !audioTrack.enabled;
        setMicActive(audioTrack.enabled);
    };

    const toggleVideo = () => {
        const videoTrack = userVideo.current.srcObject.getVideoTracks()[0];
        videoTrack.enabled = !videoTrack.enabled;
        setVideoActive(videoTrack.enabled);
    };

    return (
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            <div className="video-grid">
                <div className="video-container">
                    <video muted ref={userVideo} autoPlay playsInline />
                    <div className="user-name">You (Local)</div>
                </div>
                {peers.map((peer) => {
                    return (
                        <Video key={peer.peerID} peer={peer.peer} />
                    );
                })}
            </div>

            <div className="controls">
                <button className={`control-btn ${!micActive ? "active" : ""}`} onClick={toggleMic}>
                    {micActive ? <Mic size={20} /> : <MicOff size={20} />}
                </button>
                <button className={`control-btn ${!videoActive ? "active" : ""}`} onClick={toggleVideo}>
                    {videoActive ? <VideoIcon size={20} /> : <VideoOff size={20} />}
                </button>
                <button className="control-btn active" onClick={() => window.location.reload()}>
                    <PhoneOff size={20} />
                </button>
            </div>
        </div>
    );
};

export default Room;
