import { useAppSelector } from '@/redux/hooks';
import { RootState } from '@/redux/store';

export const useAuth = () => {
	const auth = useAppSelector((state: RootState) => state.auth);
	
	return {
		user: auth.user,
		token: auth.token,
		isAuthenticated: auth.isAuthenticated,
		isLoading: auth.isLoading,
		userId: auth.user?._id,
	};
};
