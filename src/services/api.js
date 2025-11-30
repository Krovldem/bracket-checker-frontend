// services/api.js - ДОБАВИТЬ normalizeErrors метод
const API_BASE = 'http://localhost:8080/api';

export const bracketAPI = {
    async checkCode(code) {
        try {
            const response = await fetch(`${API_BASE}/check/brackets`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ code }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Raw brackets response:', data);

            return {
                success: data.success,
                analysisType: data.analysisType,
                errors: this.normalizeErrors(data.errors, 'brackets')
            };
        } catch (error) {
            console.error('API Error:', error);
            throw new Error('Failed to connect to bracket checker service. Make sure the backend is running.');
        }
    },

    async analyzePascal(code) {
        try {
            const response = await fetch(`${API_BASE}/analyze/pascal`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ code }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Raw pascal response:', data);

            return {
                success: data.success,
                analysisType: data.analysisType,
                errors: this.normalizeErrors(data.errors, 'pascal')
            };
        } catch (error) {
            console.error('API Error:', error);
            throw new Error('Failed to connect to pascal analyzer service. Make sure the backend is running.');
        }
    },



    // НОВЫЙ МЕТОД ДЛЯ НОРМАЛИЗАЦИИ ОШИБОК
    normalizeErrors(errors, analysisType) {
        if (!errors || !Array.isArray(errors)) {
            return [];
        }

        return errors.map(error => {
            // Формат: { line, position, message, type }
            if (error && typeof error === 'object' && error.line !== undefined) {
                return {
                    line: parseInt(error.line),
                    position: parseInt(error.position || 1),
                    message: error.message || '',
                    type: error.type || (analysisType === 'pascal' ? 'structure' : 'bracket')
                };
            }

            // Формат: { first: line, second: message }
            if (error && typeof error === 'object' && error.first !== undefined) {
                return {
                    line: parseInt(error.first),
                    position: 1,
                    message: error.second || '',
                    type: analysisType === 'pascal' ? 'structure' : 'bracket'
                };
            }

            // Формат: [line, message]
            if (Array.isArray(error) && error.length >= 2) {
                return {
                    line: parseInt(error[0]),
                    position: 1,
                    message: error[1] || '',
                    type: analysisType === 'pascal' ? 'structure' : 'bracket'
                };
            }

            return {
                line: 1,
                position: 1,
                message: 'Unknown error format',
                type: analysisType === 'pascal' ? 'structure' : 'bracket'
            };
        });
    },

    // Остальные методы БЕЗ ИЗМЕНЕНИЙ
    async healthCheck() {
        try {
            const response = await fetch(`${API_BASE}/health`);
            return await response.json();
        } catch (error) {
            throw new Error('Backend service is not available');
        }
    },

    async uploadFile(file, analysisType) {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(`${API_BASE}/upload?analysisType=${analysisType}`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return {
                success: data.success,
                analysisType: data.analysisType,
                errors: this.normalizeErrors(data.errors, analysisType)
            };
        } catch (error) {
            console.error('File upload error:', error);
            throw new Error('Failed to upload file: ' + error.message);
        }
    },

    async downloadResults(code, analysisType, result) {
        try {
            const response = await fetch(`${API_BASE}/download`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    code,
                    analysisType,
                    result
                }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;

            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            link.download = `syntax-analysis-${analysisType}-${timestamp}.txt`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            return true;
        } catch (error) {
            console.error('Download error:', error);
            throw new Error('Failed to download results: ' + error.message);
        }
    }
};