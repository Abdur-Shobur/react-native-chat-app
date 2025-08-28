import { useRouter } from 'expo-router';
import { Button, Text, View } from 'react-native';

export default function DetailsScreen() {
	const router = useRouter();

	return (
		<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
			<Text>This is the Details Screen</Text>
			<Button title="Go TO Home" onPress={() => router.push('/')} />

			<Text>Go to chat with id 42</Text>
			<Button title="Go to Chat 42" onPress={() => router.push('/chat/42')} />
		</View>
	);
}
