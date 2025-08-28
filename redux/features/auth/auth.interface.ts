export type AuthType = {
	id?: string;
	username: string;
	password: string;
};
export type RegAuthType = {
	id?: string;
	name: string;
	email: string;
	phone: string;
	role: string;
	password: string;
	status: string;
};

const data = {
	status: true,
	message: 'Login successful',
	data: {
		user: {
			email: 'admin@gmail.com',
			name: 'JOGGOTA BD',
			phone: '1231233211',
			status: 'active',
			role: 'admin',
			id: '67b2c9fc32c98e2ba9cce8d2',
		},
		accessToken:
			'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6IkpPR0dPVEEgQkQiLCJfaWQiOiI2N2IyYzlmYzMyYzk4ZTJiYTljY2U4ZDIiLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3NTYzODc5MTUsImV4cCI6MTc1ODk3OTkxNX0.WmgZeDLW_XDreXtqFgux51GswYUq7PLn4lw7RhVFhPY',
	},
	statusCode: 200,
};
