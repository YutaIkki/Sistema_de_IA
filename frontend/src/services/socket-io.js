import openSocket from "socket.io-client";
import { getBackendUrl } from "../config";

let socket;
let currentToken = null;

function connectToSocket() {
    const token = JSON.parse(localStorage.getItem("token"));
    
    if (socket && currentToken === token) {
        return socket;
    }
    
    if (socket) {
        socket.disconnect();
    }
    
    currentToken = token;
    socket = openSocket(getBackendUrl(), {
      transports: ["websocket", "polling", "flashsocket"],
      query: {
        token: token,
      },
    });
    
    return socket;
}

export default connectToSocket;