import AsyncStorage from '@react-native-async-storage/async-storage';
import * as io from 'socket.io-client';
import { env } from './env';

let socket: Socket | null = null;

export const connectSocket = async (): Promise<Socket | null> => {
	const token = await AsyncStorage.getItem('accessToken');

	if (!token) {
		console.warn('No access token found');
		return null;
	}

	// ❗ Prevent duplicate socket connections
	if (socket && socket.connected) {
		return socket;
	}

	// Disconnect existing socket if it exists
	if (socket) {
		socket.disconnect();
		socket = null;
	}

	// Create new socket connection
	const socketUrl = env.apiUrl || 'http://localhost:3000';

	socket = io(socketUrl, {
		path: '/socket.io',
		auth: {
			token: token,
		},
		autoConnect: false,
		transports: ['websocket', 'polling'],
		timeout: 20000,
	});

	return new Promise((resolve, reject) => {
		if (!socket) {
			reject(new Error('Failed to create socket'));
			return;
		}

		(socket as any).auth = { token }; // Re-assign token in case it changed

		socket.connect(); // manually connect

		socket.on('connect', () => {
			console.log('✅ Socket connected successfully');
			resolve(socket!);
		});

		socket.on('connect_error', (err: any) => {
			console.error('❌ Socket connection error:', err.message);
			reject(err);
		});

		socket.on('disconnect', (reason: any) => {
			console.log('🔌 Socket disconnected:', reason);
		});

		// Timeout after 10 seconds
		setTimeout(() => {
			if (!socket?.connected) {
				reject(new Error('Socket connection timeout'));
			}
		}, 10000);
	});
};

export const getSocket = (): Socket | null => {
	return socket;
};

export const disconnectSocket = () => {
	if (socket) {
		socket.disconnect();
		socket = null;
	}
};

export const isSocketConnected = (): boolean => {
	return socket?.connected || false;
};
