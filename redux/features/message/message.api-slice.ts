import { apiSlice } from '../api/apiSlice';
import { ApiResponse, ApiResponseMeta } from '../basic-api';

interface SenderType {
	_id: string;
	name: string;
	phone: string;
	role?: {
		_id: string;
		name: string;
		type: string;
	};
}
export interface Message {
	sender: SenderType;
	replyTo?: Message;
	replyToUser?: SenderType;
	text: string;
	receiver: string;
	chatType: 'personal' | 'group';
	type: 'text';
	createdAt: string;
	groupInfo?: {
		_id: string;
		name: string;
	};
	userInfo?: {
		_id: string;
		name: string;
	};
	lastMessage?: {
		text: string;
		createdAt: string;
		_id: string;
	};
	_id: string;
	visibility: 'public' | 'private';
}
export const api = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		chat: builder.query<ApiResponse<Message[]>, undefined>({
			query: (): string => `messages/chat`,
			providesTags: ['Messages'],
		}),

		getChatMessages: builder.query<
			ApiResponseMeta<Message[]>,
			{ chatType: string; targetId: string; limit?: number; page: number }
		>({
			query: ({ chatType, targetId, limit = 20, page }) =>
				`/messages/chat-messages/${chatType}/${targetId}?page=${page}&limit=${limit}`,
			providesTags: ['Messages'],
		}),

		updateVisibility: builder.mutation<
			ApiResponse<Message>,
			{ chatId: string }
		>({
			query: ({ chatId }) => ({
				url: `/messages/toggle-visibility/${chatId}`,
				method: 'PATCH',
				body: { chatId },
			}),
			invalidatesTags: ['Messages'],
		}),

		deleteMessage: builder.mutation<
			ApiResponse<Message>,
			{ messageId: string }
		>({
			query: ({ messageId }) => ({
				url: `/messages/${messageId}`,
				method: 'DELETE',
				body: { messageId },
			}),
			invalidatesTags: ['Messages'],
		}),

		sendMessage: builder.mutation<
			ApiResponse<Message>,
			{
				text: string;
				receiver: string;
				chatType: 'personal' | 'group';
				replyTo?: string;
			}
		>({
			query: (payload) => ({
				url: '/messages/send',
				method: 'POST',
				body: payload,
			}),
			invalidatesTags: ['Messages'],
		}),
	}),
});

export const {
	useChatQuery,
	useGetChatMessagesQuery,
	useUpdateVisibilityMutation,
	useLazyGetChatMessagesQuery,
	useDeleteMessageMutation,
	useSendMessageMutation,
} = api;
