'use client';

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { TouchableOpacity } from 'react-native';

export default function MessageDelete({
	handleDelete,
}: {
	handleDelete: () => void;
}) {
	return (
		<TouchableOpacity
			onPress={handleDelete}
			className="w-10 h-10 bg-red-500 rounded-full items-center justify-center"
			accessibilityLabel="Delete Message"
		>
			<Ionicons name="trash" size={24} color="white" />
		</TouchableOpacity>
	);
}
