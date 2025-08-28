import AsyncStorage from '@react-native-async-storage/async-storage';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RegAuthType } from './auth.interface';

interface AuthState {
	user: RegAuthType | null;
	token: string | null;
	isAuthenticated: boolean;
	isLoading: boolean;
}

const initialState: AuthState = {
	user: null,
	token: null,
	isAuthenticated: false,
	isLoading: true,
};

const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		setCredentials: (
			state,
			action: PayloadAction<{ user: RegAuthType; token: string }>
		) => {
			state.user = action.payload.user;
			state.token = action.payload.token;
			state.isAuthenticated = true;
			state.isLoading = false;
		},
		setLoading: (state, action: PayloadAction<boolean>) => {
			state.isLoading = action.payload;
		},
		logout: (state) => {
			state.user = null;
			state.token = null;
			state.isAuthenticated = false;
			state.isLoading = false;
		},
		updateUser: (state, action: PayloadAction<RegAuthType>) => {
			state.user = action.payload;
		},
	},
});

export const { setCredentials, setLoading, logout, updateUser } =
	authSlice.actions;

// Async actions for token management
export const setAuthToken = (token: string) => async (dispatch: any) => {
	try {
		await AsyncStorage.setItem('accessToken', token);
	} catch (error) {
		console.error('Error storing token:', error);
	}
};

export const removeAuthToken = () => async (dispatch: any) => {
	try {
		await AsyncStorage.removeItem('accessToken');
		dispatch(logout());
	} catch (error) {
		console.error('Error removing token:', error);
	}
};

export const initializeAuth = () => async (dispatch: any) => {
	try {
		dispatch(setLoading(true));
		const token = await AsyncStorage.getItem('accessToken');
		if (token) {
			// You might want to validate the token here by making an API call
			// For now, we'll just set the token
			dispatch(setCredentials({ user: {} as RegAuthType, token }));
		}
	} catch (error) {
		console.error('Error initializing auth:', error);
	} finally {
		dispatch(setLoading(false));
	}
};

export default authSlice.reducer;
