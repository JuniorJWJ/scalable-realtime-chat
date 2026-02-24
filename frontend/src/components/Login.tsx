import React, { useState } from 'react';
import { useSocket } from '../contexts/SocketContext';

export const Login: React.FC = () => {
  const { setUserId, setRoomId } = useSocket();
  const [inputUser, setInputUser] = useState('');
  const [inputRoom, setInputRoom] = useState('');

  const handleJoin = () => {
    if (inputUser && inputRoom) {
      setUserId(inputUser);
      setRoomId(inputRoom);
    }
  };

  return (
    <div>
      <h2>Entrar no Chat</h2>
      <input
        placeholder="Seu nome"
        value={inputUser}
        onChange={(e) => setInputUser(e.target.value)}
      />
      <input
        placeholder="Sala"
        value={inputRoom}
        onChange={(e) => setInputRoom(e.target.value)}
      />
      <button onClick={handleJoin}>Entrar</button>
    </div>
  );
};