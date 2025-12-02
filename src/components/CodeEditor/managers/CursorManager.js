export default class CursorManager {
    constructor(options = {}) {
        const { textareaRef, textContainerRef, editorContentRef } = options;

        this.textareaRef = textareaRef;
        this.textContainerRef = textContainerRef || { current: null };
        this.editorContentRef = editorContentRef || { current: null };

        this.cursorIndicatorRef = { current: null };
        this.cursorPosition = { line: 1, column: 1 };
        this.code = '';
        this.isFocused = false;

        this.handleCursorEvents = this.handleCursorEvents.bind(this);
        this.handleTextClick = this.handleTextClick.bind(this);
        this.updatePosition = this.updatePosition.bind(this);
    }

    // Добавьте этот метод
    setTextContainerRef(textContainerRef) {
        this.textContainerRef = textContainerRef;
    }

    setCursorIndicatorRef(ref) {
        this.cursorIndicatorRef.current = ref;
    }

    setFocus(isFocused) {
        this.isFocused = isFocused;
        this.updateCursorVisibility();
    }

    updateCode(newCode) {
        this.code = newCode;
    }

    resetPosition() {
        this.cursorPosition = { line: 1, column: 1 };
        this.updatePosition();
    }

    getCursorPosition() {
        return { ...this.cursorPosition };
    }

    init() {
        // Инициализация может быть пустой или содержать базовую логику
        this.updatePosition();
    }

    cleanup() {
        // Очистка ресурсов, если необходимо
    }

    handleCursorEvents() {
        this.updatePosition();
    }

    handleTextClick(e, textContainerRef) {
        if (!this.textareaRef?.current || !textContainerRef?.current) return;

        const textarea = this.textareaRef.current;
        const container = textContainerRef.current;
        const rect = container.getBoundingClientRect();

        // Рассчитываем позицию клика относительно контейнера
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Находим строку и позицию
        const lineHeight = 1.6 * 14; // line-height * font-size
        const charWidth = 8.4; // Примерная ширина символа

        const line = Math.floor(y / lineHeight) + 1;
        const column = Math.floor(x / charWidth) + 1;

        // Устанавливаем курсор в textarea
        const lines = this.code.split('\n');
        let position = 0;

        for (let i = 0; i < Math.min(line, lines.length) - 1; i++) {
            position += lines[i].length + 1; // +1 для символа новой строки
        }

        position += Math.min(column, lines[Math.min(line, lines.length) - 1]?.length || 0);

        textarea.focus();
        textarea.setSelectionRange(position, position);

        this.cursorPosition = { line, column };
        this.updatePosition();
    }

    updatePosition() {
        if (!this.textareaRef?.current || !this.textContainerRef?.current) return;

        const textarea = this.textareaRef.current;
        const selectionStart = textarea.selectionStart;
        const code = textarea.value;

        // Вычисляем позицию курсора
        const lines = code.substring(0, selectionStart).split('\n');
        const line = lines.length;
        const column = lines[lines.length - 1].length + 1;

        this.cursorPosition = { line, column };

        // Обновляем позицию визуального курсора
        this.updateVisualCursor();

        return this.cursorPosition;
    }

    updateVisualCursor() {
        if (!this.textContainerRef?.current || !this.cursorIndicatorRef.current) return;

        const lineHeight = 1.6 * 14; // line-height * font-size в пикселях
        const charWidth = 8.4; // Примерная ширина символа

        // Позиционируем курсор
        const top = (this.cursorPosition.line - 1) * lineHeight;
        const left = (this.cursorPosition.column - 1) * charWidth;

        const cursorElement = this.cursorIndicatorRef.current;
        cursorElement.style.top = `${top}px`;
        cursorElement.style.left = `${left}px`;
        cursorElement.style.display = this.isFocused ? 'block' : 'none';
    }

    updateCursorVisibility() {
        if (!this.cursorIndicatorRef.current) return;

        this.cursorIndicatorRef.current.style.display = this.isFocused ? 'block' : 'none';
        this.updateVisualCursor();
    }
}