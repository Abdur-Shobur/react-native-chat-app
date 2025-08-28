import RegisterForm from '@/redux/features/auth/register';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

export default function RegisterScreen() {
	const router = useRouter();

	return (
		<View className="flex-1 justify-center items-center   h-screen max-w-[600px] mx-auto w-full">
			<RegisterForm />
		</View>
	);
}
