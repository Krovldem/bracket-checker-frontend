const API_BASE = 'http://localhost:8080';

export const bracketAPI = {
    async checkCode(code) {
        try {
            const response = await fetch(`${API_BASE}/api/check`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ code }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw new Error('Failed to connect to bracket checker service. Make sure the backend is running.');
        }
    },

    async healthCheck() {
        try {
            const response = await fetch(`${API_BASE}/health`);
            return await response.json();
        } catch (error) {
            throw new Error('Backend service is not available');
        }
    }
};