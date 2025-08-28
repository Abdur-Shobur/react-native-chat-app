import { SocketProvider } from '@/providers/SocketProvider';
import { store } from '@/redux';
import { initializeAuth } from '@/redux/features/auth/authSlice';
import { useAuth } from '@/redux/features/auth/useAuth';
import { useAppDispatch } from '@/redux/hooks';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import './global.css';

function AppContent() {
	const dispatch = useAppDispatch();
	const { isLoading } = useAuth();

	useEffect(() => {
		dispatch(initializeAuth());
	}, [dispatch]);

	if (isLoading) {
		return (
			<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
				<Text>Loading...</Text>
			</View>
		);
	}

	return (
		<Stack
			screenOptions={{
				gestureEnabled: true,
				animation: 'slide_from_right',
			}}
		>
			{/* Auth */}
			<Stack.Screen name="index" options={{ headerShown: false }} />
			<Stack.Screen name="login" options={{ headerShown: false }} />
			<Stack.Screen name="register" options={{ headerShown: false }} />

			{/* Main App (tabs) */}
			<Stack.Screen name="(app)" options={{ headerShown: false }} />

			{/* Chat Room (outside tabs, full screen) */}
			<Stack.Screen
				name="chat/[id]"
				options={{ title: 'Chat', headerShown: false }}
			/>
		</Stack>
	);
}

export default function RootLayout() {
	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<Provider store={store}>
				<SocketProvider>
					<AppContent />
				</SocketProvider>
			</Provider>
		</GestureHandlerRootView>
	);
}
