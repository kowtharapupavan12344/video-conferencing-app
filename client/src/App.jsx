import React, { useState } from "react";
import CreateRoom from "./components/CreateRoom";
import Room from "./components/Room";

function App() {
  const [roomID, setRoomID] = useState(null);

  return (
    <div className="App">
      {!roomID ? (
        <CreateRoom setRoomID={setRoomID} />
      ) : (
        <Room roomID={roomID} />
      )}
    </div>
  );
}

export default App;
