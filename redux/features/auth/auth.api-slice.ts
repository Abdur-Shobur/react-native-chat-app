import { ApiResponseType } from '../api/api-response-type';
import { apiSlice } from '../api/apiSlice';
import { RegAuthType } from './auth.interface';

export const api = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		login: builder.mutation<
			ApiResponseType<{
				accessToken: string;
				user: RegAuthType;
			}>,
			{ email: string; password: string }
		>({
			query: (payload) => ({
				url: `/auth/login`,
				method: 'POST',
				body: payload,
			}),
			invalidatesTags: [],
		}),

		// auth registration
		registration: builder.mutation<
			ApiResponseType<{
				accessToken: string;
				user: RegAuthType;
			}>,
			RegAuthType
		>({
			query: (payload) => ({
				url: `/auth/register`,
				method: 'POST',
				body: payload,
			}),
		}),
	}),
	overrideExisting: false,
});

export const { useLoginMutation, useRegistrationMutation } = api;
