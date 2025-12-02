const API_BASE = 'http://localhost:18080/';

export const bracketAPI = {
    async uploadFile(file) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`${API_BASE}upload`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            throw new Error(`Upload failed: ${response.status}`);
        }

        const data = await response.json();
        return {
            success: data.success,
            content: data.content || '',
            errors: data.errors || []
        };
    },

    async checkCode(code) {
        const response = await fetch(`${API_BASE}check`, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain',
            },
            body: code
        });

        if (!response.ok) {
            throw new Error(`Check failed: ${response.status}`);
        }

        return await response.json();
    },

    async downloadReport(data) {
        const response = await fetch(`${API_BASE}download-report`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error(`Download failed: ${response.status}`);
        }

        return await response.blob();
    }
};