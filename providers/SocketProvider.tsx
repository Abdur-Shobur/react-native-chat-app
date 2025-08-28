import { connectSocket, disconnectSocket } from '@/lib/socket';
import { useAuth } from '@/redux/features/auth/useAuth';
import React, { createContext, useContext, useEffect, useState } from 'react';

interface SocketContextType {
	isConnected: boolean;
	socket: any;
	connect: () => Promise<void>;
	disconnect: () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const useSocketContext = () => {
	const context = useContext(SocketContext);
	if (!context) {
		throw new Error('useSocketContext must be used within a SocketProvider');
	}
	return context;
};

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	const { isAuthenticated, user } = useAuth();
	const [isConnected, setIsConnected] = useState(false);
	const [socket, setSocket] = useState<any>(null);

	const connect = async () => {
		try {
			const newSocket = await connectSocket();
			if (newSocket) {
				setSocket(newSocket);
				setIsConnected(true);

				// Register user if authenticated
				if (user?._id) {
					newSocket.emit('register', user._id);
				}
			}
		} catch (error) {
			console.error('Failed to connect socket:', error);
			setIsConnected(false);
		}
	};

	const disconnect = () => {
		disconnectSocket();
		setSocket(null);
		setIsConnected(false);
	};

	useEffect(() => {
		if (isAuthenticated && user?._id) {
			connect();
		} else {
			disconnect();
		}

		return () => {
			disconnect();
		};
	}, [isAuthenticated, user?._id]);

	const value: SocketContextType = {
		isConnected,
		socket,
		connect,
		disconnect,
	};

	return (
		<SocketContext.Provider value={value}>{children}</SocketContext.Provider>
	);
};
