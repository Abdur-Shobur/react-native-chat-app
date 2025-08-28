import AuthLoginScreen from '@/redux/features/auth/auth.login';
import { View } from 'react-native';

export default function LoginScreen() {
	return (
		<View className="flex-1 justify-center items-center   h-screen max-w-[600px] mx-auto w-full">
			<AuthLoginScreen />
		</View>
	);
}
