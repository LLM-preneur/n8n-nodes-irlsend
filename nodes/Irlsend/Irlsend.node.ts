import type {
	IDataObject,
	JsonObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodePropertyOptions,
	INodeProperties,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const BASE = 'https://irlsend.com/api/v1';

const address = (prefix: string, label: string, show: { resource: string[]; operation?: string[] }): INodeProperties => ({
	displayName: label,
	name: prefix,
	type: 'collection',
	placeholder: 'Add Address Field',
	default: {},
	displayOptions: { show },
	description: 'Name, street, city, and state and ZIP for the US (or country for an address abroad)',
	options: [
		{ displayName: 'Apartment, Suite or Unit', name: 'line2', type: 'string', default: '' },
		{ displayName: 'City', name: 'city', type: 'string', default: '' },
		{ displayName: 'Country', name: 'country', type: 'string', default: '', description: 'Leave empty for the US' },
		{ displayName: 'Name', name: 'name', type: 'string', default: '' },
		{ displayName: 'State', name: 'state', type: 'string', default: '', description: '2 letters, like CA' },
		{ displayName: 'Street', name: 'line1', type: 'string', default: '' },
		{ displayName: 'ZIP or Postal Code', name: 'zip', type: 'string', default: '' },
	],
});

export class Irlsend implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'IRLsend',
		name: 'irlsend',
		icon: { light: 'file:irlsend.svg', dark: 'file:irlsend.dark.svg' },
		group: ['output'],
		version: [1],
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Send letters, certified mail, faxes and postcards with IRLsend',
		defaults: { name: 'IRLsend' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'irlsendApi', required: true }],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Account', value: 'account' },
					{ name: 'Fax', value: 'fax' },
					{ name: 'Letter', value: 'letter' },
					{ name: 'Order', value: 'order' },
					{ name: 'Postcard', value: 'postcard' },
				],
				default: 'letter',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['letter'] } },
				options: [{ name: 'Send', value: 'send', action: 'Send a letter' }],
				default: 'send',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['fax'] } },
				options: [{ name: 'Send', value: 'send', action: 'Send a fax' }],
				default: 'send',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['postcard'] } },
				options: [
					{ name: 'Create Design', value: 'createDesign', action: 'Create a postcard design' },
					{ name: 'Send', value: 'send', action: 'Send a postcard' },
				],
				default: 'send',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['order'] } },
				options: [
					{ name: 'Get', value: 'get', action: 'Get an order' },
					{ name: 'Get Many', value: 'getAll', action: 'Get many orders' },
				],
				default: 'get',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['account'] } },
				options: [{ name: 'Get Balance', value: 'balance', action: 'Get the balance' }],
				default: 'balance',
			},

			// ---- letter
			address('to', 'Recipient', { resource: ['letter'] }),
			address('from', 'Return Address', { resource: ['letter'] }),
			{
				displayName: 'Letter Text',
				name: 'body',
				type: 'string',
				typeOptions: { rows: 8 },
				default: '',
				required: true,
				displayOptions: { show: { resource: ['letter'] } },
				description: 'The whole letter, starting with the greeting',
			},
			{
				displayName: 'Mail Class',
				name: 'mailClass',
				type: 'options',
				required: true,
				displayOptions: { show: { resource: ['letter'] } },
				options: [
					{ name: 'Certified With Return Receipt ($14.69)', value: 'certified_rr' },
					{ name: 'Certified With Tracking ($10.99)', value: 'certified' },
					{ name: 'First-Class ($1.99)', value: 'first_class' },
					{ name: 'Registered ($33.69)', value: 'registered' },
				],
				default: 'first_class',
			},
			{
				displayName: 'Additional Fields',
				name: 'letterOptions',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['letter'] } },
				options: [
					{ displayName: 'Color', name: 'color', type: 'boolean', default: false },
					{ displayName: 'Double-Sided', name: 'double_sided', type: 'boolean', default: false },
					{ displayName: 'Return Envelope', name: 'return_envelope', type: 'boolean', default: false },
					{ displayName: 'Signed By', name: 'sign', type: 'string', default: '' },
					{ displayName: 'Subject', name: 'subject', type: 'string', default: '' },
				],
			},

			// ---- fax
			{
				displayName: 'Fax Number',
				name: 'toFax',
				type: 'string',
				default: '',
				required: true,
				placeholder: '(855) 555-0123',
				displayOptions: { show: { resource: ['fax'] } },
				description: 'A US or Canada fax number',
			},
			{
				displayName: 'Additional Fields',
				name: 'faxOptions',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['fax'] } },
				options: [
					{ displayName: 'Cover Sheet', name: 'cover', type: 'boolean', default: true },
					{ displayName: 'From (Cover Sheet)', name: 'from_name', type: 'string', default: '' },
					{
						displayName: 'Input Binary Field',
						name: 'binaryProperty',
						type: 'string',
						default: 'data',
						description: 'The binary field holding the PDF, JPG or PNG to fax',
					},
					{ displayName: 'Note (Cover Sheet)', name: 'note', type: 'string', default: '' },
					{ displayName: 'Subject (Cover Sheet)', name: 'subject', type: 'string', default: '' },
					{ displayName: 'Text', name: 'text', type: 'string', typeOptions: { rows: 4 }, default: '' },
					{ displayName: 'To (Cover Sheet)', name: 'to_name', type: 'string', default: '' },
				],
			},

			// ---- postcard: design
			{
				displayName: 'Size',
				name: 'size',
				type: 'options',
				required: true,
				displayOptions: { show: { resource: ['postcard'], operation: ['createDesign'] } },
				options: [
					{ name: '4x6 (Can Go Abroad)', value: '4x6' },
					{ name: '5x7', value: '5x7' },
					{ name: '6x11', value: '6x11' },
					{ name: '6x9', value: '6x9' },
				],
				default: '6x9',
			},
			{
				displayName: 'Front Image Binary Field',
				name: 'frontProperty',
				type: 'string',
				default: 'data',
				required: true,
				displayOptions: { show: { resource: ['postcard'], operation: ['createDesign'] } },
				description: 'A landscape JPG or PNG. Best at 300 pixels per inch with 1/8 inch extra on each edge.',
			},
			{
				displayName: 'Additional Fields',
				name: 'designOptions',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['postcard'], operation: ['createDesign'] } },
				options: [
					{
						displayName: 'Back Image Binary Field',
						name: 'backProperty',
						type: 'string',
						default: '',
						description: 'The bottom right corner is kept white for the address and postage',
					},
					{
						displayName: 'Back Message',
						name: 'message',
						type: 'string',
						typeOptions: { rows: 4 },
						default: '',
						description: 'Used without a back image. Add fields like {{first_name}} to fill in per card.',
					},
					{ displayName: 'Name', name: 'name', type: 'string', default: '' },
				],
			},

			// ---- postcard: send
			{
				displayName: 'Design Name or ID',
				name: 'design',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getDesigns' },
				default: '',
				required: true,
				displayOptions: { show: { resource: ['postcard'], operation: ['send'] } },
				description:
					'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
			},
			address('to', 'Recipient', { resource: ['postcard'], operation: ['send'] }),
			{
				displayName: 'Fill-In Fields',
				name: 'merge',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['postcard'], operation: ['send'] } },
				description: "Values for the design's {{fields}}, like first_name",
				options: [
					{
						displayName: 'Field',
						name: 'field',
						values: [
							{ displayName: 'Name', name: 'name', type: 'string', default: '' },
							{ displayName: 'Value', name: 'value', type: 'string', default: '' },
						],
					},
				],
			},

			// ---- order
			{
				displayName: 'Order ID',
				name: 'orderId',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'irl-20261217-abc123',
				displayOptions: { show: { resource: ['order'], operation: ['get'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 100 },
				default: 50,
				displayOptions: { show: { resource: ['order'], operation: ['getAll'] } },
				description: 'Max number of results to return',
			},
		],
	};

	methods = {
		loadOptions: {
			async getDesigns(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const r = (await this.helpers.httpRequestWithAuthentication.call(this, 'irlsendApi', {
					method: 'GET',
					url: `${BASE}/designs`,
					json: true,
				})) as { data: Array<{ id: string; name: string; size: string }> };
				return r.data.map((d) => ({ name: `${d.name || d.id} (${d.size})`, value: d.id }));
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const out: INodeExecutionData[] = [];

		const call = async (method: IHttpRequestMethods, path: string, body?: IDataObject, qs?: IDataObject) =>
			(await this.helpers.httpRequestWithAuthentication.call(this, 'irlsendApi', {
				method,
				url: `${BASE}${path}`,
				body,
				qs,
				json: true,
			})) as IDataObject;

		const b64 = async (i: number, prop: string) =>
			(await this.helpers.getBinaryDataBuffer(i, prop)).toString('base64');

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				let res: IDataObject | IDataObject[];

				if (resource === 'letter') {
					const opts = this.getNodeParameter('letterOptions', i, {}) as IDataObject;
					res = await call('POST', '/letters', {
						to: this.getNodeParameter('to', i, {}) as IDataObject,
						from: this.getNodeParameter('from', i, {}) as IDataObject,
						body: this.getNodeParameter('body', i) as string,
						mail_class: this.getNodeParameter('mailClass', i) as string,
						...opts,
					});
				} else if (resource === 'fax') {
					const opts = this.getNodeParameter('faxOptions', i, {}) as IDataObject;
					const prop = String(opts.binaryProperty ?? 'data').trim();
					delete opts.binaryProperty;
					const body: IDataObject = { to_fax: this.getNodeParameter('toFax', i) as string, ...opts };
					if (prop && items[i].binary?.[prop]) body.document = await b64(i, prop);
					if (!body.document && !body.text) {
						throw new NodeOperationError(this.getNode(), 'Add a document (binary field) or text to fax', {
							itemIndex: i,
						});
					}
					res = await call('POST', '/faxes', body);
				} else if (resource === 'postcard' && operation === 'createDesign') {
					const opts = this.getNodeParameter('designOptions', i, {}) as IDataObject;
					const body: IDataObject = {
						size: this.getNodeParameter('size', i) as string,
						front: await b64(i, this.getNodeParameter('frontProperty', i) as string),
						name: opts.name,
						message: opts.message,
					};
					if (opts.backProperty) body.back = await b64(i, opts.backProperty as string);
					res = await call('POST', '/designs', body);
				} else if (resource === 'postcard') {
					const merge: IDataObject = {};
					const rows = (this.getNodeParameter('merge', i, {}) as { field?: Array<{ name: string; value: string }> })
						.field;
					for (const f of rows ?? []) if (f.name) merge[f.name] = f.value;
					res = await call('POST', '/postcards', {
						design: this.getNodeParameter('design', i) as string,
						to: this.getNodeParameter('to', i, {}) as IDataObject,
						merge,
					});
				} else if (resource === 'order' && operation === 'get') {
					const id = encodeURIComponent(this.getNodeParameter('orderId', i) as string);
					res = await call('GET', `/orders/${id}`);
				} else if (resource === 'order') {
					const r = await call('GET', '/orders', undefined, { limit: this.getNodeParameter('limit', i) as number });
					res = (r.data as IDataObject[]) ?? [];
				} else {
					res = await call('GET', '/balance');
				}

				for (const r of Array.isArray(res) ? res : [res]) out.push({ json: r, pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					out.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error.message, { itemIndex: i });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}
		return [out];
	}
}
