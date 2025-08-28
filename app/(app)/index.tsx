import { useChatQuery } from '@/redux/features/message/message.api-slice';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
	RefreshControl,
	ScrollView,
	Text,
	TouchableOpacity,
	View,
} from 'react-native';

interface ChatPreview {
	id: string;
	name: string;
	lastMessage: string;
	timestamp: string;
	unreadCount: number;
	avatar?: string;
	isOnline: boolean;
}

export default function ChatList() {
	const router = useRouter();
	const { data: chatData, isLoading, error, refetch } = useChatQuery();

	// Transform API data to chat preview format
	const transformChatData = (): ChatPreview[] => {
		if (!chatData?.data) return [];

		return chatData.data.map((message) => {
			const isPersonal = message.chatType === 'personal';
			const otherUser = isPersonal ? message.userInfo : message.groupInfo;
			const lastMessage = message.lastMessage?.text || 'No messages yet';
			const timestamp = message.lastMessage?.createdAt
				? new Date(message.lastMessage.createdAt).toLocaleTimeString([], {
						hour: '2-digit',
						minute: '2-digit',
					})
				: '';

			return {
				id: message._id,
				name: otherUser?.name || 'Unknown',
				lastMessage,
				timestamp,
				unreadCount: 0, // TODO: Add unread count from API
				isOnline: false, // TODO: Add online status from API
			};
		});
	};

	const chats = transformChatData();

	const ChatItem = ({ chat }: { chat: ChatPreview }) => (
		<TouchableOpacity
			className="flex-row items-center px-4 py-3 border-b border-gray-100"
			onPress={() => router.push(`/chat/${chat.id}`)}
		>
			<View className="relative">
				<View className="w-12 h-12 bg-gray-300 rounded-full mr-3" />
				{chat.isOnline && (
					<View className="absolute bottom-0 right-3 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
				)}
			</View>

			<View className="flex-1">
				<View className="flex-row items-center justify-between">
					<Text className="font-semibold text-gray-800 text-base">
						{chat.name}
					</Text>
					<Text className="text-gray-500 text-sm">{chat.timestamp}</Text>
				</View>

				<View className="flex-row items-center justify-between mt-1">
					<Text className="text-gray-600 text-sm flex-1 mr-2" numberOfLines={1}>
						{chat.lastMessage}
					</Text>
					{chat.unreadCount > 0 && (
						<View className="bg-green-500 rounded-full min-w-[20px] h-5 items-center justify-center px-1">
							<Text className="text-white text-xs font-semibold">
								{chat.unreadCount}
							</Text>
						</View>
					)}
				</View>
			</View>
		</TouchableOpacity>
	);

	const renderContent = () => {
		if (isLoading) {
			return (
				<View className="flex-1 justify-center items-center">
					<Text className="text-gray-600">Loading chats...</Text>
				</View>
			);
		}

		if (error) {
			return (
				<View className="flex-1 justify-center items-center px-6">
					<Ionicons name="alert-circle" size={64} color="#ef4444" />
					<Text className="text-gray-600 text-center mt-4 text-lg">
						Failed to load chats
					</Text>
					<Text className="text-gray-500 text-center mt-2">
						Please check your connection and try again
					</Text>
					<TouchableOpacity
						className="bg-green-500 px-6 py-3 rounded-full mt-4"
						onPress={() => refetch()}
					>
						<Text className="text-white font-semibold">Retry</Text>
					</TouchableOpacity>
				</View>
			);
		}

		if (chats.length === 0) {
			return (
				<View className="flex-1 justify-center items-center px-6">
					<Ionicons name="chatbubbles" size={64} color="#ccc" />
					<Text className="text-gray-600 text-center mt-4 text-lg">
						No chats yet
					</Text>
					<Text className="text-gray-500 text-center mt-2">
						Start a conversation with your contacts
					</Text>
				</View>
			);
		}

		return (
			<ScrollView
				className="flex-1"
				showsVerticalScrollIndicator={false}
				refreshControl={
					<RefreshControl refreshing={isLoading} onRefresh={refetch} />
				}
			>
				{chats.map((chat) => (
					<ChatItem key={chat.id} chat={chat} />
				))}
			</ScrollView>
		);
	};

	return (
		<View className="flex-1 bg-white">
			{/* Header */}
			<View className="flex-row items-center justify-between px-4 py-3 bg-green-500">
				<Text className="text-white font-bold text-xl">Chats</Text>
				<View className="flex-row">
					<TouchableOpacity className="mr-4">
						<Ionicons name="search" size={24} color="white" />
					</TouchableOpacity>
					<TouchableOpacity>
						<Ionicons name="ellipsis-vertical" size={24} color="white" />
					</TouchableOpacity>
				</View>
			</View>

			{/* Content */}
			{renderContent()}

			{/* Floating Action Button */}
			<TouchableOpacity className="absolute bottom-6 right-6 w-14 h-14 bg-green-500 rounded-full items-center justify-center shadow-lg">
				<Ionicons name="chatbubble" size={24} color="white" />
			</TouchableOpacity>
		</View>
	);
}
