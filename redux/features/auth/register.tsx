import { useAppDispatch } from '@/redux/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
	ActivityIndicator,
	Button,
	KeyboardAvoidingView,
	Platform,
	Text,
	TextInput,
	View,
} from 'react-native';
import { useRegistrationMutation } from './auth.api-slice';
import { RegAuthType } from './auth.interface';
import { RegisterFormValues, registerSchema } from './auth.schema';
import { setAuthToken, setCredentials } from './authSlice';

export default function RegisterScreen() {
	const router = useRouter();
	const dispatch = useAppDispatch();
	const [registerUser, { isLoading, error }] = useRegistrationMutation();

	const {
		control,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting, isValid },
	} = useForm<RegisterFormValues>({
		resolver: zodResolver(registerSchema),
		mode: 'onChange',
		defaultValues: {
			name: '',
			email: '',
			phone: '',
			password: '',
			confirmPassword: '',
		},
	});

	const onSubmit = async (values: RegisterFormValues) => {
		try {
			const payload: RegAuthType = {
				name: values.name,
				email: values.email,
				phone: values.phone,
				password: values.password,
				role: 'user',
				status: 'active',
			};
			const result = await registerUser(payload).unwrap();

			// Store token and user data after successful registration
			if (result.data?.accessToken && result.data?.user) {
				dispatch(setAuthToken(result.data.accessToken));
				dispatch(
					setCredentials({
						user: result.data.user,
						token: result.data.accessToken,
					})
				);
				router.replace('/(app)');
			} else {
				// If no token returned, navigate to login
				router.replace('/login');
			}
		} catch (e) {
			const err = e as any;
			const serverErrors = err?.data?.errors as
				| { field: string; message: string }[]
				| undefined;
			if (Array.isArray(serverErrors)) {
				serverErrors.forEach((fe) => {
					// Map API field names to our form field names when possible
					const fieldName = fe.field as keyof RegisterFormValues;
					if (fieldName) {
						setError(fieldName, { type: 'server', message: fe.message });
					}
				});
			}
		}
	};

	const apiError =
		(error as any)?.data?.message || (error as any)?.error || undefined;

	return (
		<KeyboardAvoidingView
			behavior={Platform.select({ ios: 'padding', android: undefined })}
			className="flex-1 w-full flex justify-center items-center"
		>
			<View className="p-6 w-full space-y-4 bg-white rounded-md shadow-md">
				<Text className="text-2xl font-bold text-center">📝 Register</Text>

				{/* Name */}
				<Controller
					control={control}
					name="name"
					render={({ field: { onChange, onBlur, value } }) => (
						<>
							<TextInput
								placeholder="Full name"
								autoCapitalize="words"
								autoCorrect={false}
								onBlur={onBlur}
								onChangeText={onChange}
								value={value}
								className="border border-gray-300 rounded-md p-3"
							/>
							{(errors as any).name && (
								<Text className="text-red-500">
									{(errors as any).name.message}
								</Text>
							)}
						</>
					)}
				/>

				{/* Email */}
				<Controller
					control={control}
					name="email"
					render={({ field: { onChange, onBlur, value } }) => (
						<>
							<TextInput
								placeholder="Email"
								autoCapitalize="none"
								autoCorrect={false}
								onChangeText={onChange}
								value={value}
								onBlur={onBlur}
								className="border border-gray-300 rounded-md p-3"
							/>
							{errors.email && (
								<Text className="text-red-500">{errors.email.message}</Text>
							)}
						</>
					)}
				/>

				{/* Phone */}
				<Controller
					control={control}
					name="phone"
					render={({ field: { onChange, onBlur, value } }) => (
						<>
							<TextInput
								placeholder="Phone"
								inputMode="numeric"
								onBlur={onBlur}
								onChangeText={onChange}
								value={value}
								className="border border-gray-300 rounded-md p-3"
							/>
							{(errors as any).phone && (
								<Text className="text-red-500">
									{(errors as any).phone.message}
								</Text>
							)}
						</>
					)}
				/>

				{/* Password */}
				<Controller
					control={control}
					name="password"
					render={({ field: { onChange, onBlur, value } }) => (
						<>
							<TextInput
								placeholder="Password"
								secureTextEntry
								onBlur={onBlur}
								onChangeText={onChange}
								value={value}
								className="border border-gray-300 rounded-md p-3"
							/>
							{errors.password && (
								<Text className="text-red-500">{errors.password.message}</Text>
							)}
						</>
					)}
				/>

				{/* Confirm Password */}
				<Controller
					control={control}
					name="confirmPassword"
					render={({ field: { onChange, onBlur, value } }) => (
						<>
							<TextInput
								placeholder="Confirm Password"
								secureTextEntry
								onBlur={onBlur}
								onChangeText={onChange}
								value={value}
								className="border border-gray-300 rounded-md p-3"
							/>
							{errors.confirmPassword && (
								<Text className="text-red-500">
									{errors.confirmPassword.message}
								</Text>
							)}
						</>
					)}
				/>

				{apiError && (
					<Text className="text-red-500 text-center">{apiError}</Text>
				)}

				<View style={{ gap: 14 }}>
					<Button
						title={
							isLoading || isSubmitting ? 'Creating account...' : 'Register'
						}
						onPress={handleSubmit(onSubmit)}
						disabled={!isValid || isLoading || isSubmitting}
					/>
					<Button title="Back to Login" onPress={() => router.back()} />
				</View>

				{(isLoading || isSubmitting) && <ActivityIndicator size="small" />}
			</View>
		</KeyboardAvoidingView>
	);
}
