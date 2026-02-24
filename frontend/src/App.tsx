import React from 'react';
import { useSocket, SocketProvider } from './contexts/SocketContext';
import { Login } from './components/Login';
import { ChatRoom } from './components/ChatRoom';

const AppContent: React.FC = () => {
  const { userId, roomId } = useSocket();
  if (!userId || !roomId) {
    return <Login />;
  }
  return <ChatRoom />;
};

function App() {
  return (
    <SocketProvider>
      <AppContent />
    </SocketProvider>
  );
}

export default App;