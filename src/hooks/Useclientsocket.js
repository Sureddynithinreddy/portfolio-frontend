import { useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export function useClientSocket(token) {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    socketRef.current = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current.on("connect", () =>
      console.log("Client socket connected:", socketRef.current.id)
    );
    socketRef.current.on("connect_error", (err) =>
      console.warn("Client socket error:", err.message)
    );

    return () => { socketRef.current?.disconnect(); };
  }, [token]);

  const joinRoom    = useCallback((chatId) => socketRef.current?.emit("joinRoom",    { chatId }), []);
  const leaveRoom   = useCallback((chatId) => socketRef.current?.emit("leaveRoom",   { chatId }), []);
  const sendMsg     = useCallback((chatId, text) => socketRef.current?.emit("sendMessage", { chatId, text }), []);
  const startTyping = useCallback((chatId) => socketRef.current?.emit("typing",      { chatId }), []);
  const stopTyping  = useCallback((chatId) => socketRef.current?.emit("stopTyping",  { chatId }), []);
  const markRead    = useCallback((chatId) => socketRef.current?.emit("markRead",    { chatId }), []);
  const on          = useCallback((ev, cb) => socketRef.current?.on(ev, cb),  []);
  const off         = useCallback((ev, cb) => socketRef.current?.off(ev, cb), []);

  return { joinRoom, leaveRoom, sendMsg, startTyping, stopTyping, markRead, on, off };
}