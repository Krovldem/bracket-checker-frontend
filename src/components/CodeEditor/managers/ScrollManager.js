export default class ScrollManager {
    constructor() {
        this.lineNumbersRef = null;
        this.editorContentRef = null;
        this.textareaRef = null;
        this.isSyncing = false; // Флаг для предотвращения рекурсии

        this.syncScroll = this.syncScroll.bind(this);
        this.handleEditorScroll = this.handleEditorScroll.bind(this);
        this.handleLineNumbersWheel = this.handleLineNumbersWheel.bind(this);
        this.handleLineNumbersScroll = this.handleLineNumbersScroll.bind(this);
        this.handleTextareaScroll = this.handleTextareaScroll.bind(this);
    }

    init() {
        this.setupScrollSync();
    }

    cleanup() {
        this.removeScrollSync();
    }

    setRefs(lineNumbersRef, editorContentRef, textareaRef) {
        this.lineNumbersRef = lineNumbersRef;
        this.editorContentRef = editorContentRef;
        this.textareaRef = textareaRef;
    }

    setupScrollSync() {
        if (!this.editorContentRef?.current || !this.lineNumbersRef?.current || !this.textareaRef?.current) return;

        // Синхронизация из editor в lineNumbers
        this.editorContentRef.current.addEventListener('scroll', this.handleEditorScroll);

        // Синхронизация из lineNumbers в editor
        this.lineNumbersRef.current.addEventListener('wheel', this.handleLineNumbersWheel);
        this.lineNumbersRef.current.addEventListener('scroll', this.handleLineNumbersScroll);

        // Синхронизация из textarea в остальные
        this.textareaRef.current.addEventListener('scroll', this.handleTextareaScroll);
    }

    removeScrollSync() {
        if (this.editorContentRef?.current) {
            this.editorContentRef.current.removeEventListener('scroll', this.handleEditorScroll);
        }

        if (this.lineNumbersRef?.current) {
            this.lineNumbersRef.current.removeEventListener('wheel', this.handleLineNumbersWheel);
            this.lineNumbersRef.current.removeEventListener('scroll', this.handleLineNumbersScroll);
        }

        if (this.textareaRef?.current) {
            this.textareaRef.current.removeEventListener('scroll', this.handleTextareaScroll);
        }
    }

    handleEditorScroll() {
        if (this.isSyncing) return;
        this.isSyncing = true;

        requestAnimationFrame(() => {
            this.syncScroll('editor');
            this.isSyncing = false;
        });
    }

    handleLineNumbersScroll() {
        if (this.isSyncing) return;
        this.isSyncing = true;

        requestAnimationFrame(() => {
            this.syncScroll('lineNumbers');
            this.isSyncing = false;
        });
    }

    handleTextareaScroll() {
        if (this.isSyncing) return;
        this.isSyncing = true;

        requestAnimationFrame(() => {
            this.syncScroll('textarea');
            this.isSyncing = false;
        });
    }

    handleLineNumbersWheel(e) {
        e.preventDefault();

        if (!this.editorContentRef?.current || !this.lineNumbersRef?.current) return;

        // Применяем прокрутку к главному контейнеру
        const delta = e.deltaY;
        const currentScroll = this.editorContentRef.current.scrollTop;
        this.editorContentRef.current.scrollTop = currentScroll + delta;

        // Синхронизируем все элементы
        this.syncScroll('editor');
    }

    syncScroll(source) {
        if (this.isSyncing) return;
        this.isSyncing = true;

        try {
            let scrollTop = 0;
            let scrollLeft = 0;

            // Определяем источник прокрутки
            switch (source) {
                case 'editor':
                    if (this.editorContentRef?.current) {
                        scrollTop = this.editorContentRef.current.scrollTop;
                        scrollLeft = this.editorContentRef.current.scrollLeft;
                    }
                    break;

                case 'lineNumbers':
                    if (this.lineNumbersRef?.current) {
                        scrollTop = this.lineNumbersRef.current.scrollTop;
                    }
                    break;

                case 'textarea':
                    if (this.textareaRef?.current) {
                        scrollTop = this.textareaRef.current.scrollTop;
                        scrollLeft = this.textareaRef.current.scrollLeft;
                    }
                    break;
            }

            // Синхронизируем все элементы
            if (source !== 'editor' && this.editorContentRef?.current) {
                this.editorContentRef.current.scrollTop = scrollTop;
                this.editorContentRef.current.scrollLeft = scrollLeft;
            }

            if (source !== 'lineNumbers' && this.lineNumbersRef?.current) {
                this.lineNumbersRef.current.scrollTop = scrollTop;
            }

            if (source !== 'textarea' && this.textareaRef?.current) {
                this.textareaRef.current.scrollTop = scrollTop;
                this.textareaRef.current.scrollLeft = scrollLeft;
            }
        } finally {
            // Используем setTimeout чтобы избежать рекурсии
            setTimeout(() => {
                this.isSyncing = false;
            }, 0);
        }
    }

    scrollToLine(lineNumber) {
        if (!this.editorContentRef?.current) return;

        const lineHeight = 24;
        const targetLine = Math.max(0, lineNumber - 1); // lineNumber обычно начинается с 1
        const scrollTop = targetLine * lineHeight;

        this.editorContentRef.current.scrollTop = scrollTop;
        this.syncScroll('editor');
    }
}