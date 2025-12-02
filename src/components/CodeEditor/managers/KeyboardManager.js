export default class KeyboardManager {
    constructor(textareaRef, onCodeChange) {
        this.textareaRef = textareaRef;
        this.onCodeChange = onCodeChange;
        this.onSearchToggle = null;
        this.handleKeyDown = this.handleKeyDown.bind(this);
    }

    init() {
        this.setupEventListeners();
    }

    cleanup() {
        this.removeEventListeners();
    }

    setupEventListeners() {
        const textarea = this.textareaRef.current;
        if (!textarea) return;

        textarea.addEventListener('keydown', this.handleKeyDown);
    }

    removeEventListeners() {
        const textarea = this.textareaRef.current;
        if (!textarea) return;

        textarea.removeEventListener('keydown', this.handleKeyDown);
    }

    handleKeyDown(e) {
        // Ctrl+A - выделить всё
        if (e.ctrlKey && e.key === 'a') {
            e.preventDefault();
            this.selectAll();
        }
        // Ctrl+C - копировать
        else if (e.ctrlKey && e.key === 'c') {
            // Разрешаем стандартное поведение - браузер сам скопирует выделенный текст
            return;
        }
        // Ctrl+V - вставить
        else if (e.ctrlKey && e.key === 'v') {
            // Разрешаем стандартное поведение, но добавляем обработку после вставки
            setTimeout(() => {
                this.handlePaste();
            }, 0);
        }
        // Ctrl+X - вырезать
        else if (e.ctrlKey && e.key === 'x') {
            // Разрешаем стандартное поведение
            return;
        }
        // Ctrl+F - поиск
        else if (e.ctrlKey && e.key === 'f') {
            e.preventDefault();
            if (this.onSearchToggle) {
                this.onSearchToggle();
            }
        }
    }

    selectAll() {
        const textarea = this.textareaRef.current;
        if (!textarea) return;

        textarea.focus();
        textarea.setSelectionRange(0, textarea.value.length);
    }

    handlePaste() {
        // Вызываем onCodeChange после вставки
        if (this.onCodeChange && this.textareaRef.current) {
            const event = {
                target: {
                    value: this.textareaRef.current.value
                }
            };
            this.onCodeChange(event);
        }
    }

    setOnSearchToggle(callback) {
        this.onSearchToggle = callback;
    }
}