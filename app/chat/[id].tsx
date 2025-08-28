import { useSocket } from '@/hooks/useSocket';
import { useAuth } from '@/redux/features/auth/useAuth';
import {
	useGetChatMessagesQuery,
	useSendMessageMutation,
} from '@/redux/features/message/message.api-slice';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
	KeyboardAvoidingView,
	Platform,
	SafeAreaView,
	ScrollView,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from 'react-native';

interface Message {
	id: string;
	text: string;
	sender: 'me' | 'other';
	timestamp: Date;
}

export default function ChatRoom() {
	const { id } = useLocalSearchParams();
	const { userId, user } = useAuth();
	const [newMessage, setNewMessage] = useState('');
	const [localMessages, setLocalMessages] = useState<Message[]>([]);
	const scrollViewRef = useRef<ScrollView>(null);

	// Fetch messages for this specific chat
	const {
		data: messagesData,
		isLoading,
		error,
		refetch,
	} = useGetChatMessagesQuery({
		chatType: 'personal',
		targetId: id as string,
		page: 1,
		limit: 50,
	});

	// Send message mutation
	const [sendMessageMutation, { isLoading: isSending }] =
		useSendMessageMutation();

	// Socket connection
	const {
		isConnected,
		sendMessage: socketSendMessage,
		joinChat,
		leaveChat,
	} = useSocket({
		onMessageReceived: (message) => {
			// Only add message if it's for this chat
			if (message.receiver === id || message.sender._id === id) {
				const newMsg: Message = {
					id: message._id,
					text: message.text,
					sender: message.sender._id === userId ? 'me' : 'other',
					timestamp: new Date(message.createdAt),
				};
				setLocalMessages((prev) => [...prev, newMsg]);
				scrollToBottom();
			}
		},
		onMessageDeleted: (messageId) => {
			setLocalMessages((prev) => prev.filter((msg) => msg.id !== messageId));
		},
	});

	// Transform API messages to local format
	const transformMessages = (): Message[] => {
		if (!messagesData?.data?.data) return [];

		return messagesData.data.data.map((apiMessage: any) => ({
			id: apiMessage._id,
			text: apiMessage.text,
			sender: apiMessage.sender._id === userId ? 'me' : 'other',
			timestamp: new Date(apiMessage.createdAt),
		}));
	};

	// Combine API messages with local messages
	const allMessages = [...transformMessages(), ...localMessages].sort(
		(a, b) => a.timestamp.getTime() - b.timestamp.getTime()
	);

	// Join/leave chat room
	useEffect(() => {
		if (isConnected && id) {
			joinChat(id as string, 'personal');
		}

		return () => {
			if (id) {
				leaveChat(id as string);
			}
		};
	}, [isConnected, id]);

	// Scroll to bottom when new messages arrive
	const scrollToBottom = () => {
		setTimeout(() => {
			scrollViewRef.current?.scrollToEnd({ animated: true });
		}, 100);
	};

	const sendMessage = async () => {
		if (newMessage.trim() && userId) {
			try {
				const messageText = newMessage.trim();
				setNewMessage('');

				// Add message to local state immediately for instant feedback
				const tempMessage: Message = {
					id: `temp-${Date.now()}`,
					text: messageText,
					sender: 'me',
					timestamp: new Date(),
				};
				setLocalMessages((prev) => [...prev, tempMessage]);
				scrollToBottom();

				// Send via socket for real-time delivery
				socketSendMessage({
					text: messageText,
					receiver: id as string,
					chatType: 'personal',
				});

				// Also send via API for persistence
				await sendMessageMutation({
					text: messageText,
					receiver: id as string,
					chatType: 'personal',
				}).unwrap();

				// Remove temp message and let real message come through socket
				setLocalMessages((prev) =>
					prev.filter((msg) => msg.id !== tempMessage.id)
				);
			} catch (error) {
				console.error('Failed to send message:', error);
				// Optionally show error message to user
			}
		}
	};

	const formatTime = (date: Date) => {
		return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
	};

	const MessageBubble = ({ message }: { message: Message }) => {
		const isMe = message.sender === 'me';

		return (
			<View
				className={`flex-row ${isMe ? 'justify-end' : 'justify-start'} mb-2 px-4`}
			>
				<View
					className={`max-w-[75%] rounded-2xl px-4 py-2 ${
						isMe ? 'bg-blue-500 rounded-br-md' : 'bg-gray-200 rounded-bl-md'
					}`}
				>
					<Text
						className={`text-base ${isMe ? 'text-white' : 'text-gray-800'}`}
					>
						{message.text}
					</Text>
					<Text
						className={`text-xs mt-1 ${
							isMe ? 'text-blue-100' : 'text-gray-500'
						}`}
					>
						{formatTime(message.timestamp)}
					</Text>
				</View>
			</View>
		);
	};

	const renderContent = () => {
		if (isLoading) {
			return (
				<View className="flex-1 justify-center items-center">
					<Text className="text-gray-600">Loading messages...</Text>
				</View>
			);
		}

		if (error) {
			return (
				<View className="flex-1 justify-center items-center px-6">
					<Ionicons name="alert-circle" size={64} color="#ef4444" />
					<Text className="text-gray-600 text-center mt-4 text-lg">
						Failed to load messages
					</Text>
					<Text className="text-gray-500 text-center mt-2">
						Please check your connection and try again
					</Text>
				</View>
			);
		}

		if (allMessages.length === 0) {
			return (
				<View className="flex-1 justify-center items-center px-6">
					<Ionicons name="chatbubbles" size={64} color="#ccc" />
					<Text className="text-gray-600 text-center mt-4 text-lg">
						No messages yet
					</Text>
					<Text className="text-gray-500 text-center mt-2">
						Start the conversation by sending a message
					</Text>
				</View>
			);
		}

		return (
			<ScrollView
				ref={scrollViewRef}
				className="flex-1"
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{ paddingVertical: 10 }}
			>
				{allMessages.map((message: Message) => (
					<MessageBubble key={message.id} message={message} />
				))}
			</ScrollView>
		);
	};

	return (
		<SafeAreaView className="flex-1 bg-white">
			{/* Header */}
			<View className="flex-row items-center justify-between px-4 py-3 bg-green-500">
				<View className="flex-row items-center">
					<TouchableOpacity onPress={() => router.back()} className="mr-3">
						<Ionicons name="arrow-back" size={24} color="white" />
					</TouchableOpacity>
					<View className="w-10 h-10 bg-gray-300 rounded-full mr-3" />
					<View>
						<Text className="text-white font-semibold text-lg">User {id}</Text>
						<Text
							className={`text-sm ${isConnected ? 'text-green-100' : 'text-red-200'}`}
						>
							{isConnected ? 'online' : 'connecting...'}
						</Text>
					</View>
				</View>
				<View className="flex-row">
					<TouchableOpacity className="mr-4">
						<Ionicons name="call" size={24} color="white" />
					</TouchableOpacity>
					<TouchableOpacity>
						<Ionicons name="videocam" size={24} color="white" />
					</TouchableOpacity>
				</View>
			</View>

			{/* Messages */}
			<KeyboardAvoidingView
				behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
				className="flex-1"
			>
				{renderContent()}

				{/* Input Area */}
				<View className="flex-row items-center px-4 py-2 bg-gray-50 border-t border-gray-200">
					<TouchableOpacity onPress={() => router.back()} className="mr-3">
						<Ionicons name="add-circle" size={24} color="#34D399" />
					</TouchableOpacity>
					<View className="flex-1 flex-row items-center bg-white rounded-full px-4 py-2 border border-gray-200">
						<TextInput
							className="flex-1 text-base"
							placeholder="Type a message..."
							value={newMessage}
							onChangeText={setNewMessage}
							multiline
							maxLength={1000}
						/>
						<TouchableOpacity className="ml-2">
							<Ionicons name="happy" size={24} color="#34D399" />
						</TouchableOpacity>
					</View>
					<TouchableOpacity
						className="ml-3 w-10 h-10 bg-green-500 rounded-full items-center justify-center"
						onPress={sendMessage}
						disabled={!newMessage.trim() || isSending}
					>
						{isSending ? (
							<View className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
						) : (
							<Ionicons
								name="send"
								size={20}
								color={newMessage.trim() ? 'white' : '#ccc'}
							/>
						)}
					</TouchableOpacity>
				</View>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}
