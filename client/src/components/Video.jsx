import React, { useEffect, useRef } from "react";

const Video = (props) => {
    const ref = useRef();

    useEffect(() => {
        props.peer.on("stream", (stream) => {
            ref.current.srcObject = stream;
        });
    }, []);

    return (
        <div className="video-container">
            <video playsInline autoPlay ref={ref} />
            <div className="user-name">Remote User</div>
        </div>
    );
};

export default Video;
