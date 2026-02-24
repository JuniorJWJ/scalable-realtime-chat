import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import io, { Socket } from "socket.io-client";

interface SocketContextType {
  socket: Socket | null;
  userId: string;
  setUserId: (id: string) => void;
  roomId: string;
  setRoomId: (id: string) => void;
}

interface SocketProviderProps {
  children: ReactNode;
}

const SocketContext = createContext<SocketContextType>({} as SocketContextType);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: SocketProviderProps) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [userId, setUserId] = useState("");
  const [roomId, setRoomId] = useState("");

  useEffect(() => {
    if (!userId || !roomId) return;

    const newSocket = io(
      process.env.REACT_APP_API_URL || "http://localhost:3000",
      {
        query: { roomId, userId },
      },
    );

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [userId, roomId]);

  return (
    <SocketContext.Provider
      value={{ socket, userId, setUserId, roomId, setRoomId }}
    >
      {children}
    </SocketContext.Provider>
  );
};
