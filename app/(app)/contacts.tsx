import { Ionicons } from '@expo/vector-icons';
import * as ExpoContacts from 'expo-contacts';
import React, { useEffect, useState } from 'react';
import {
	Alert,
	FlatList,
	PermissionsAndroid,
	Platform,
	Text,
	TouchableOpacity,
	View,
} from 'react-native';

interface Contact {
	id: string;
	name: string;
	phoneNumbers: string[];
	image?: string;
}

export default function Contacts() {
	const [contacts, setContacts] = useState<Contact[]>([]);
	const [loading, setLoading] = useState(true);
	const [permissionGranted, setPermissionGranted] = useState(false);

	const requestPermissions = async () => {
		try {
			if (Platform.OS === 'android') {
				const granted = await PermissionsAndroid.request(
					PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
					{
						title: 'Contacts Permission',
						message:
							'This app needs access to your contacts to show them in the chat.',
						buttonNeutral: 'Ask Me Later',
						buttonNegative: 'Cancel',
						buttonPositive: 'OK',
					}
				);
				if (granted === PermissionsAndroid.RESULTS.GRANTED) {
					setPermissionGranted(true);
					return true;
				}
			} else {
				const { status } = await ExpoContacts.requestPermissionsAsync();
				if (status === 'granted') {
					setPermissionGranted(true);
					return true;
				}
			}
			return false;
		} catch (error) {
			console.error('Error requesting permissions:', error);
			return false;
		}
	};

	const loadContacts = async () => {
		try {
			setLoading(true);
			const hasPermission = await requestPermissions();

			if (!hasPermission) {
				Alert.alert(
					'Permission Denied',
					'Please grant contacts permission to view your contacts.',
					[{ text: 'OK' }]
				);
				setLoading(false);
				return;
			}

			const { data } = await ExpoContacts.getContactsAsync({
				fields: [
					ExpoContacts.Fields.PhoneNumbers,
					ExpoContacts.Fields.Name,
					ExpoContacts.Fields.Image,
				],
			});

			if (data.length > 0) {
				const formattedContacts: Contact[] = data
					.filter(
						(contact: any) => contact.name && contact.phoneNumbers?.length > 0
					)
					.map((contact: any) => ({
						id: contact.id,
						name: contact.name || 'Unknown',
						phoneNumbers:
							contact.phoneNumbers?.map((phone: any) => phone.number) || [],
						image: contact.image?.uri,
					}))
					.sort((a: Contact, b: Contact) => a.name.localeCompare(b.name));

				setContacts(formattedContacts);
			}
		} catch (error) {
			console.error('Error loading contacts:', error);
			Alert.alert('Error', 'Failed to load contacts. Please try again.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		loadContacts();
	}, []);

	const ContactItem = ({ contact }: { contact: Contact }) => (
		<TouchableOpacity className="flex-row items-center px-4 py-3 border-b border-gray-100">
			<View className="w-12 h-12 bg-gray-300 rounded-full mr-3 items-center justify-center">
				{contact.image ? (
					<View className="w-12 h-12 rounded-full overflow-hidden">
						{/* Add Image component here if you want to show contact photos */}
					</View>
				) : (
					<Text className="text-gray-600 font-semibold text-lg">
						{contact.name.charAt(0).toUpperCase()}
					</Text>
				)}
			</View>

			<View className="flex-1">
				<Text className="font-semibold text-gray-800 text-base">
					{contact.name}
				</Text>
				{contact.phoneNumbers.length > 0 && (
					<Text className="text-gray-600 text-sm">
						{contact.phoneNumbers[0]}
					</Text>
				)}
			</View>

			<TouchableOpacity className="ml-2">
				<Ionicons name="chatbubble" size={20} color="#34D399" />
			</TouchableOpacity>
		</TouchableOpacity>
	);

	const renderSectionHeader = ({ section }: { section: { title: string } }) => (
		<View className="bg-gray-50 px-4 py-2">
			<Text className="font-semibold text-gray-600 text-sm">
				{section.title}
			</Text>
		</View>
	);

	const groupContactsByFirstLetter = () => {
		const grouped: { [key: string]: Contact[] } = {};

		contacts.forEach((contact) => {
			const firstLetter = contact.name.charAt(0).toUpperCase();
			if (!grouped[firstLetter]) {
				grouped[firstLetter] = [];
			}
			grouped[firstLetter].push(contact);
		});

		return Object.keys(grouped)
			.sort()
			.map((letter) => ({
				title: letter,
				data: grouped[letter],
			}));
	};

	return (
		<View className="flex-1 bg-white">
			{/* Header */}
			<View className="flex-row items-center justify-between px-4 py-3 bg-green-500">
				<Text className="text-white font-bold text-xl">Contacts</Text>
				<View className="flex-row">
					<TouchableOpacity className="mr-4">
						<Ionicons name="search" size={24} color="white" />
					</TouchableOpacity>
					<TouchableOpacity>
						<Ionicons name="add" size={24} color="white" />
					</TouchableOpacity>
				</View>
			</View>

			{/* Content */}
			{loading ? (
				<View className="flex-1 justify-center items-center">
					<Text className="text-gray-600">Loading contacts...</Text>
				</View>
			) : !permissionGranted ? (
				<View className="flex-1 justify-center items-center px-6">
					<Ionicons name="people" size={64} color="#ccc" />
					<Text className="text-gray-600 text-center mt-4 text-lg">
						Contacts Permission Required
					</Text>
					<Text className="text-gray-500 text-center mt-2">
						Please grant permission to access your contacts
					</Text>
					<TouchableOpacity
						className="bg-green-500 px-6 py-3 rounded-full mt-4"
						onPress={loadContacts}
					>
						<Text className="text-white font-semibold">Grant Permission</Text>
					</TouchableOpacity>
				</View>
			) : contacts.length === 0 ? (
				<View className="flex-1 justify-center items-center">
					<Text className="text-gray-600">No contacts found</Text>
				</View>
			) : (
				<FlatList
					data={groupContactsByFirstLetter()}
					keyExtractor={(item, index) => index.toString()}
					renderItem={({ item }) => (
						<View>
							{renderSectionHeader({ section: item })}
							{item.data.map((contact) => (
								<ContactItem key={contact.id} contact={contact} />
							))}
						</View>
					)}
					showsVerticalScrollIndicator={false}
				/>
			)}
		</View>
	);
}
