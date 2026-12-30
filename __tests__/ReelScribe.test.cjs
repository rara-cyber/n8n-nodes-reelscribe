// Run with node --test after building the node.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { ReelScribe } = require('../dist/nodes/ReelScribe/ReelScribe.node.js');

const { ReelScribeApi } = require('../dist/credentials/ReelScribeApi.credentials.js');

const node = new ReelScribe();
const [credential] = node.description.credentials;
const data = { apiKey: 'example-key', baseUrl: 'https://example.invalid/custom/' };

function check(request, values = data) {
	const verify = node.methods.credentialTest[credential.testedBy];
	return verify.call({ helpers: { request } }, { data: values });
}

test('incomplete credentials and insecure remote URLs send no requests', async () => {
	let requests = 0;
	for (const fields of [
		{ apiKey: '' },
		{ apiKey: '   ' },
		{ baseUrl: 'https://example.invalid/?path=transcribe' },
		{ baseUrl: 'https://example.invalid/#fragment' },
		{ baseUrl: 'https://user@example.invalid' },
		{ baseUrl: '' },
		{ baseUrl: 'http://example.invalid' },
		{ baseUrl: 'http://localhost.example.invalid' },
	]) {
		const result = await check(async () => requests++, { ...data, ...fields });
		assert.equal(result.status, 'Error');
	}
	assert.equal(requests, 0);
});

test('a valid key needs only one GET to /v1/auth and no credit balance', async () => {
	const requests = [];
	const result = await check(async (options) => {
		requests.push(options);
		return { statusCode: 200, body: { authenticated: true, analyticsId: 'synthetic-id' } };
	});
	assert.equal(result.status, 'OK');
	assert.ok(!JSON.stringify(result).includes('synthetic-id'));
	assert.equal(requests.length, 1);
	const [options] = requests;
	assert.equal(options.method, 'GET');
	assert.equal(options.uri, 'https://example.invalid/custom/v1/auth');
	assert.equal(options.headers.Authorization, `Bearer ${data.apiKey}`);
	assert.equal(options.followRedirect, false);
	assert.equal(options.body, undefined);
});

test('new and saved ReelScribe credentials use the official API without a redirect', async () => {
	const base = new ReelScribeApi().properties.find((p) => p.name === 'baseUrl').default;
	assert.equal(base, 'https://reelscribe.app');
	for (const baseUrl of [base, 'https://www.reelscribe.app', 'https://www.reelscribe.app/']) {
		const requests = [];
		const result = await check(
			async (request) => {
				requests.push(request.uri);
				return { statusCode: 200, body: { authenticated: true, analyticsId: null } };
			},
			{ ...data, baseUrl },
		);
		assert.equal(result.status, 'OK');
		assert.deepEqual(requests, ['https://reelscribe.app/v1/auth']);
	}
});

test('loopback servers can verify credentials over HTTP', async () => {
	for (const host of ['localhost', '127.0.0.1', '[::1]']) {
		const baseUrl = `http://${host}:8080`;
		const result = await check(
			async ({ uri }) => {
				assert.equal(uri, `${baseUrl}/v1/auth`);
				return { statusCode: 200, body: { authenticated: true } };
			},
			{ ...data, baseUrl },
		);
		assert.equal(result.status, 'OK');
	}
});

test('HTTP 200 requires an explicit boolean true', async () => {
	for (const body of [
		null,
		'<html>OK</html>',
		data.apiKey,
		{},
		{ credits: 0 },
		{ authenticated: false },
		{ authenticated: 'true' },
		{ authenticated: 1 },
	]) {
		const result = await check(async () => ({ statusCode: 200, body }));
		assert.equal(result.status, 'Error');
		assert.ok(!result.message.includes(data.apiKey));
	}
});

test('unrelated responses and transport failures never validate a key or expose it', async () => {
	for (const statusCode of [201, 302, 400, 401, 402, 403, 404, 429, 500, 503]) {
		const result = await check(async () => ({
			statusCode,
			body: { authenticated: true, error: { message: data.apiKey } },
		}));
		assert.equal(result.status, 'Error');
		assert.ok(!result.message.includes(data.apiKey));
		if (statusCode === 401) assert.match(result.message, /rejected/i);
		if (statusCode >= 500) assert.match(result.message, /try again/i);
	}
	const result = await check(async () => {
		throw new Error(data.apiKey);
	});
	assert.equal(result.status, 'Error');
	assert.ok(!result.message.includes(data.apiKey));
});

test('Get Credits still reads the balance as a separate workflow operation', async () => {
	const calls = [];
	const context = {
		getInputData: () => [{ json: {} }],
		getCredentials: async () => ({ ...data, baseUrl: 'https://www.reelscribe.app' }),
		getNodeParameter: (name, index, fallback) => (name === 'operation' ? 'getCredits' : fallback),
		getNode: () => node.description,
		continueOnFail: () => false,
		helpers: {
			async httpRequestWithAuthentication(name, request) {
				calls.push({ name, method: request.method, url: request.url });
				return { credits: 0 };
			},
		},
	};
	assert.deepEqual(await node.execute.call(context), [[{ json: { credits: 0 } }]]);
	assert.deepEqual(calls, [
		{ name: 'reelScribeApi', method: 'GET', url: 'https://reelscribe.app/v1/credits' },
	]);
});
