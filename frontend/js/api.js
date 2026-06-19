/**
 * API client helper functions for querying backend endpoints.
 * All paths are relative since the API Gateway proxies `/api/*` requests.
 */

const API = {
	async getStats() {
		const response = await fetch('/api/stats');
		if (!response.ok) {
			throw new Error('Failed to fetch bot statistics');
		}
		const result = await response.json();
		return result.data;
	},

	async getNodes() {
		const response = await fetch('/api/nodes');
		if (!response.ok) {
			throw new Error('Failed to fetch node statuses');
		}
		const result = await response.json();
		return result.data;
	},

	async getChartData() {
		const response = await fetch('/api/stats/chart');
		if (!response.ok) {
			throw new Error('Failed to fetch chart data');
		}
		const result = await response.json();
		return result.data;
	},

	async getCommands() {
		const response = await fetch('/api/commands');
		if (!response.ok) {
			throw new Error('Failed to fetch bot commands');
		}
		const result = await response.json();
		return result.data;
	}
};

window.API = API;
