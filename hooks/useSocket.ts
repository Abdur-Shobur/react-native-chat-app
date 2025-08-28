import { connectSocket, disconnectSocket } from '@/lib/socket';
import { useAuth } from '@/redux/features/auth/useAuth';
import { useEffect, useRef, useState } from 'react';

interface UseSocketOptions {
	onMessageReceived?: (message: any) => void;
	onUserStatusChange?: (users: any[]) => void;
	onMessageDeleted?: (messageId: string) => void;
	onVisibilityUpdate?: (message: any) => void;
}

export const useSocket = (options: UseSocketOptions = {}) => {
	const { user } = useAuth();
	const [isConnected, setIsConnected] = useState(false);
	const [activeUsers, setActiveUsers] = useState<any[]>([]);
	const socketRef = useRef<any>(null);
	const cleanupRef = useRef<(() => void) | null>(null);

	const connect = async () => {
		try {
			const socket = await connectSocket();
			if (socket && user?._id) {
				socketRef.current = socket;
				setIsConnected(true);

				// Register user
				socket.emit('register', user._id);
				socket.emit('getActiveUsers');

				// Set up event listeners
				const handleActiveUsers = (users: any[]) => {
					setActiveUsers(users);
					options.onUserStatusChange?.(users);
				};

				const handleReceiveMessage = (message: any) => {
					options.onMessageReceived?.(message);
				};

				const handleVisibilityUpdate = (message: any) => {
					options.onVisibilityUpdate?.(message);
				};

				const handleMessageDeleted = ({ messageId }: { messageId: string }) => {
					options.onMessageDeleted?.(messageId);
				};

				socket.on('activeUsers', handleActiveUsers);
				socket.on('activeUsersUpdated', handleActiveUsers);
				socket.on('receiveMessage', handleReceiveMessage);
				socket.on('visibilityUpdated', handleVisibilityUpdate);
				socket.on('messageDeleted', handleMessageDeleted);

				// Store cleanup function
				cleanupRef.current = () => {
					socket.off('activeUsers', handleActiveUsers);
					socket.off('activeUsersUpdated', handleActiveUsers);
					socket.off('receiveMessage', handleReceiveMessage);
					socket.off('visibilityUpdated', handleVisibilityUpdate);
					socket.off('messageDeleted', handleMessageDeleted);
					socket.disconnect();
				};
			}
		} catch (error) {
			console.error('Socket connection failed:', error);
			setIsConnected(false);
		}
	};

	const disconnect = () => {
		if (cleanupRef.current) {
			cleanupRef.current();
			cleanupRef.current = null;
		}
		disconnectSocket();
		setIsConnected(false);
		setActiveUsers([]);
	};

	const sendMessage = (messageData: {
		text: string;
		receiver: string;
		chatType: 'personal' | 'group';
		replyTo?: string;
	}) => {
		if (socketRef.current?.connected) {
			socketRef.current.emit('sendMessage', messageData);
		}
	};

	const joinChat = (chatId: string, chatType: 'personal' | 'group') => {
		if (socketRef.current?.connected) {
			socketRef.current.emit('joinChat', { chatId, chatType });
		}
	};

	const leaveChat = (chatId: string) => {
		if (socketRef.current?.connected) {
			socketRef.current.emit('leaveChat', { chatId });
		}
	};

	useEffect(() => {
		if (user?._id) {
			connect();
		}

		return () => {
			disconnect();
		};
	}, [user?._id]);

	return {
		isConnected,
		activeUsers,
		sendMessage,
		joinChat,
		leaveChat,
		connect,
		disconnect,
		socket: socketRef.current,
	};
};
