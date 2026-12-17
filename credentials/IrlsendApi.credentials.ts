import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class IrlsendApi implements ICredentialType {
	name = 'irlsendApi';

	displayName = 'IRLsend API';

	icon: Icon = { light: 'file:irlsend.svg', dark: 'file:irlsend.dark.svg' };

	documentationUrl = 'https://irlsend.com/developers/';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Make a key at irlsend.com/account/api. Test keys (irl_test_...) print and dial nothing and come with $25 of play money.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://irlsend.com/api/v1',
			url: '/balance',
			method: 'GET',
		},
	};
}
