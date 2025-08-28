import { z } from 'zod';

export const loginSchema = z.object({
	email: z.string().email('Enter a valid email'),
	password: z.string().min(6, 'Minimum 6 characters'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
	.object({
		name: z
			.string({ error: 'Enter your name' })
			.min(2, 'Minimum 2 characters')
			.max(100, 'Maximum 100 characters'),
		email: z.email('Enter a valid email'),
		phone: z
			.string({ error: 'Enter a valid phone' })
			.min(6, 'Minimum 6 digits'),
		password: z
			.string({ error: 'Enter a valid password' })
			.min(6, 'Minimum 6 characters'),
		confirmPassword: z
			.string({ error: 'Enter a valid password' })
			.min(6, 'Minimum 6 characters'),
	})
	.refine((vals) => vals.password === vals.confirmPassword, {
		message: 'Passwords do not match',
		path: ['confirmPassword'],
	});

export type RegisterFormValues = z.infer<typeof registerSchema>;
