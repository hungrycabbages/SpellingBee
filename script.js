class SpellingBeeApp {
    constructor() {
        this.currentWord = '';
        this.currentWordData = null;
        this.speechSynthesis = window.speechSynthesis;
        this.speechRecognition = null;
        this.isListening = false;
        this.isSpelling = false;
        this.spellingIndex = 0;
        this.spellingSpeed = 1;
        this.spellingTimeout = null;
        this.searchHistory = [];
        this.storageKey = 'spellingBee_searchHistory';
        
        // Test-related properties
        this.testWords = [];
        this.currentTest = null;
        this.testHistory = [];
        this.testStorageKey = 'spellingBee_testHistory';
        this.testTimer = null;
        this.currentQuestionIndex = 0;
        this.testQuestions = [
            'What is the definition?',
            'What is the language of origin?', 
            'What is the part of speech?',
            'Use it in a sentence',
            'Spell the word'
        ];
        
        this.initializeElements();
        this.bindEvents();
        this.setupSpeechSynthesis();
        this.setupSpeechRecognition();
        this.loadSearchHistory();
        this.loadTestWords();
        this.loadTestHistory();
    }

    initializeElements() {
        // Input and search elements
        this.wordInput = document.getElementById('wordInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.micBtn = document.getElementById('micBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.pronounceBtn = document.getElementById('pronounceBtn');
        this.historyBtn = document.getElementById('historyBtn');

        // History elements
        this.historySection = document.getElementById('historySection');
        this.historyList = document.getElementById('historyList');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');

        // Display elements
        this.resultsSection = document.getElementById('results');
        this.currentWordEl = document.getElementById('currentWord');
        this.phoneticEl = document.getElementById('phonetic');
        this.definitionsEl = document.getElementById('definitions');
        this.originEl = document.getElementById('origin');
        this.partOfSpeechEl = document.getElementById('partOfSpeech');
        this.examplesEl = document.getElementById('examples');

        // Spelling elements
        this.spellingDisplay = document.getElementById('spellingDisplay');
        this.playSpellingBtn = document.getElementById('playSpellingBtn');
        this.pauseSpellingBtn = document.getElementById('pauseSpellingBtn');
        this.speedRange = document.getElementById('speedRange');
        this.speedValue = document.getElementById('speedValue');

        // State elements
        this.loadingEl = document.getElementById('loading');
        this.errorEl = document.getElementById('error');
        this.errorText = document.getElementById('errorText');
        this.debugInfo = document.getElementById('debugInfo');
        
        // Test elements
        this.takeTestBtn = document.getElementById('takeTestBtn');
        this.testResultsBtn = document.getElementById('testResultsBtn');
        this.testSection = document.getElementById('testSection');
        this.testHistorySection = document.getElementById('testHistorySection');
        this.testDifficulty = document.getElementById('testDifficulty');
        this.testTimeLimit = document.getElementById('testTimeLimit');
        this.timeLimitDisplay = document.getElementById('timeLimitDisplay');
        this.startTestBtn = document.getElementById('startTestBtn');
        this.activeTest = document.getElementById('activeTest');
        this.testResults = document.getElementById('testResults');
        this.questionNumber = document.getElementById('questionNumber');
        this.totalQuestions = document.getElementById('totalQuestions');
        this.timeRemaining = document.getElementById('timeRemaining');
        this.currentScore = document.getElementById('currentScore');
        this.totalPossible = document.getElementById('totalPossible');
        this.testWord = document.getElementById('testWord');
        this.listenWordBtn = document.getElementById('listenWordBtn');
        this.skipQuestionBtn = document.getElementById('skipQuestionBtn');
        this.questionText = document.getElementById('questionText');
        this.testAnswer = document.getElementById('testAnswer');
        this.testMicBtn = document.getElementById('testMicBtn');
        this.submitAnswerBtn = document.getElementById('submitAnswerBtn');
        this.nextQuestionBtn = document.getElementById('nextQuestionBtn');
        this.retakeTestBtn = document.getElementById('retakeTestBtn');
        this.viewAllResultsBtn = document.getElementById('viewAllResultsBtn');
        this.backToSearchBtn = document.getElementById('backToSearchBtn');
        this.finalScore = document.getElementById('finalScore');
        this.finalTotal = document.getElementById('finalTotal');
        this.scorePercentage = document.getElementById('scorePercentage');
        this.detailedResults = document.getElementById('detailedResults');
        this.testHistoryList = document.getElementById('testHistoryList');
        this.totalTests = document.getElementById('totalTests');
        this.averageScore = document.getElementById('averageScore');
        this.bestScore = document.getElementById('bestScore');
    }

    bindEvents() {
        // Search events
        this.searchBtn.addEventListener('click', () => this.searchWord());
        this.wordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchWord();
        });
        this.wordInput.addEventListener('input', () => this.validateInput());

        // New control events
        this.micBtn.addEventListener('click', () => this.toggleSpeechRecognition());
        this.clearBtn.addEventListener('click', () => this.clearInput());
        this.historyBtn.addEventListener('click', () => this.toggleHistory());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Pronunciation events
        this.pronounceBtn.addEventListener('click', () => this.pronounceWord());

        // Spelling control events
        this.playSpellingBtn.addEventListener('click', () => this.startSpelling());
        this.pauseSpellingBtn.addEventListener('click', () => this.pauseSpelling());
        this.speedRange.addEventListener('input', () => this.updateSpeed());

        // Test events
        this.takeTestBtn.addEventListener('click', () => this.showTestSection());
        this.testResultsBtn.addEventListener('click', () => this.showTestHistory());
        this.startTestBtn.addEventListener('click', () => this.startTest());
        this.testTimeLimit.addEventListener('input', () => this.updateTimeLimit());
        this.listenWordBtn.addEventListener('click', () => this.pronounceTestWord());
        this.skipQuestionBtn.addEventListener('click', () => this.skipCurrentQuestion());
        this.testMicBtn.addEventListener('click', () => this.toggleTestSpeechRecognition());
        this.submitAnswerBtn.addEventListener('click', () => this.submitTestAnswer());
        this.nextQuestionBtn.addEventListener('click', () => this.nextTestQuestion());
        this.retakeTestBtn.addEventListener('click', () => this.retakeTest());
        this.viewAllResultsBtn.addEventListener('click', () => this.showTestHistory());
        this.backToSearchBtn.addEventListener('click', () => this.backToSearch());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) return;
            
            switch(e.key) {
                case 'p':
                case 'P':
                    if (this.currentWord) {
                        e.preventDefault();
                        this.pronounceWord();
                    }
                    break;
                case 'Escape':
                    this.pauseSpelling();
                    break;
            }
        });

        // Test word buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('test-word-btn')) {
                const word = e.target.dataset.word;
                this.wordInput.value = word;
                this.validateInput();
                this.searchWord();
            }
        });
    }

    setupSpeechSynthesis() {
        // Wait for voices to be loaded
        const loadVoices = () => {
            const voices = this.speechSynthesis.getVoices();
            if (voices.length > 0) {
                this.getPreferredVoice();
                console.log('Speech synthesis ready with', voices.length, 'voices');
            }
        };
        
        // Try loading voices immediately
        loadVoices();
        
        // Also listen for the voiceschanged event
        this.speechSynthesis.addEventListener('voiceschanged', loadVoices);
        
        // Fallback: try again after a short delay
        setTimeout(loadVoices, 100);
    }

    getPreferredVoice() {
        const voices = this.speechSynthesis.getVoices();
        console.log('Available voices:', voices.length);
        
        // Prefer English voices, prioritize system default and good quality voices
        this.voice = voices.find(voice => 
            voice.lang.startsWith('en') && (voice.name.includes('Google') || voice.name.includes('Microsoft'))
        ) || voices.find(voice => 
            voice.lang.startsWith('en') && voice.default
        ) || voices.find(voice => 
            voice.lang.startsWith('en')
        ) || voices[0];
        
        if (this.voice) {
            console.log('Selected voice:', this.voice.name, '(', this.voice.lang, ')');
        } else {
            console.warn('No voice selected, speech synthesis may not work');
        }
    }

    setupSpeechRecognition() {
        // Check for browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            console.warn('Speech recognition not supported in this browser');
            this.micBtn.disabled = true;
            this.micBtn.title = 'Speech recognition not supported in this browser';
            return;
        }

        this.speechRecognition = new SpeechRecognition();
        this.speechRecognition.continuous = false;
        this.speechRecognition.interimResults = false;
        this.speechRecognition.lang = 'en-US';

        this.speechRecognition.onstart = () => {
            this.isListening = true;
            this.micBtn.classList.add('listening');
            this.micBtn.innerHTML = '<i class="fas fa-stop"></i>';
            this.showSpeechStatus('Listening... speak now', 'listening');
        };

        this.speechRecognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript.trim().toLowerCase();
            this.wordInput.value = transcript;
            this.validateInput();
            this.showSpeechStatus(`Heard: "${transcript}"`, 'processing');
            
            // Auto-search if we got a result
            setTimeout(() => {
                if (transcript) {
                    this.searchWord();
                }
            }, 1000);
        };

        this.speechRecognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.stopListening();
            
            let errorMessage = 'Speech recognition error';
            switch(event.error) {
                case 'no-speech':
                    errorMessage = 'No speech detected. Please try again.';
                    break;
                case 'audio-capture':
                    errorMessage = 'Microphone not available. Please check permissions.';
                    break;
                case 'not-allowed':
                    errorMessage = 'Microphone access denied. Please allow microphone access.';
                    break;
                default:
                    errorMessage = `Speech recognition error: ${event.error}`;
            }
            
            this.showError(errorMessage);
        };

        this.speechRecognition.onend = () => {
            this.stopListening();
        };
    }

    toggleSpeechRecognition() {
        if (this.isListening) {
            this.speechRecognition.stop();
        } else {
            this.speechRecognition.start();
        }
    }

    stopListening() {
        this.isListening = false;
        this.micBtn.classList.remove('listening');
        this.micBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        this.hideSpeechStatus();
    }

    showSpeechStatus(message, type = '') {
        // Remove existing status
        this.hideSpeechStatus();
        
        const statusEl = document.createElement('div');
        statusEl.className = `speech-status ${type}`;
        statusEl.textContent = message;
        statusEl.id = 'speechStatus';
        
        this.wordInput.parentNode.insertBefore(statusEl, this.wordInput.nextSibling);
    }

    hideSpeechStatus() {
        const statusEl = document.getElementById('speechStatus');
        if (statusEl) {
            statusEl.remove();
        }
    }

    clearInput() {
        this.wordInput.value = '';
        this.validateInput();
        this.hideResults();
        this.hideError();
        this.disableControls();
        this.currentWord = '';
        this.currentWordData = null;
        this.wordInput.focus();
    }

    toggleHistory() {
        const isVisible = this.historySection.style.display !== 'none';
        this.historySection.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            this.renderHistory();
        }
    }

    loadSearchHistory() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            this.searchHistory = stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.warn('Failed to load search history:', error);
            this.searchHistory = [];
        }
    }

    saveSearchHistory() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.searchHistory));
        } catch (error) {
            console.warn('Failed to save search history:', error);
        }
    }

    addToHistory(word) {
        // Remove if already exists
        this.searchHistory = this.searchHistory.filter(item => item.word !== word);
        
        // Add to beginning with timestamp
        this.searchHistory.unshift({
            word: word,
            timestamp: new Date().toISOString(),
            searchTime: new Date().toLocaleString()
        });
        
        // Keep only last 50 searches
        this.searchHistory = this.searchHistory.slice(0, 50);
        
        this.saveSearchHistory();
        
        // Update history display if visible
        if (this.historySection.style.display !== 'none') {
            this.renderHistory();
        }
    }

    renderHistory() {
        if (this.searchHistory.length === 0) {
            this.historyList.innerHTML = '<p class="no-history">No words searched yet</p>';
            return;
        }

        this.historyList.innerHTML = this.searchHistory.map(item => `
            <div class="history-item" data-word="${item.word}">
                <span class="history-item-text">${item.word}</span>
                <span class="history-item-time">${this.formatTime(item.timestamp)}</span>
            </div>
        `).join('');

        // Add click events to history items
        this.historyList.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const word = item.dataset.word;
                this.wordInput.value = word;
                this.validateInput();
                this.searchWord();
                this.toggleHistory(); // Hide history after selection
            });
        });
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all search history?')) {
            this.searchHistory = [];
            this.saveSearchHistory();
            this.renderHistory();
        }
    }

    validateInput() {
        const word = this.wordInput.value.trim();
        const isValid = word.length > 0 && /^[a-zA-Z\s\-']+$/.test(word);
        this.searchBtn.disabled = !isValid;
    }

    async searchWord() {
        const word = this.wordInput.value.trim().toLowerCase();
        if (!word) return;

        this.showLoading();
        this.hideError();
        this.hideResults();

        try {
            const data = await this.fetchWordData(word);
            this.currentWord = word;
            this.currentWordData = data;
            this.displayWordData(data);
            this.enableControls();
            this.showResults();
            this.addToHistory(word); // Add to search history
        } catch (error) {
            this.showError(error.message, `Error details:\nWord: "${word}"\nTimestamp: ${new Date().toISOString()}\nUser Agent: ${navigator.userAgent}\nError: ${error.stack || error.message}`);
        } finally {
            this.hideLoading();
        }
    }

    async fetchWordData(word) {
        console.log(`Searching for word: "${word}"`);
        
        // Define language APIs to try in order
        const apiSources = [
            {
                name: 'English Dictionary API',
                url: `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`,
                language: 'English'
            },
            {
                name: 'Wiktionary API',
                url: `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`,
                language: 'Multi-language (Wiktionary)',
                isWiktionary: true
            }
        ];

        // Add language-specific APIs for borrowed words
        const languageAPIs = [
            { code: 'fr', name: 'French', url: `https://api.dictionaryapi.dev/api/v2/entries/fr/${word}` },
            { code: 'es', name: 'Spanish', url: `https://api.dictionaryapi.dev/api/v2/entries/es/${word}` },
            { code: 'de', name: 'German', url: `https://api.dictionaryapi.dev/api/v2/entries/de/${word}` },
            { code: 'it', name: 'Italian', url: `https://api.dictionaryapi.dev/api/v2/entries/it/${word}` }
        ];

        let lastError = null;
        let attempts = [];

        // Try English first
        try {
            const result = await this.tryAPI(apiSources[0], word);
            if (result) {
                console.log(`Found "${word}" in English dictionary`);
                return result;
            }
        } catch (error) {
            lastError = error;
            attempts.push({ api: 'English', error: error.message });
            console.log(`English API failed: ${error.message}`);
        }

        // If not found in English, try other languages for borrowed words
        for (const langAPI of languageAPIs) {
            try {
                console.log(`Trying ${langAPI.name} dictionary for "${word}"`);
                const result = await this.tryAPI({
                    name: `${langAPI.name} Dictionary`,
                    url: langAPI.url,
                    language: langAPI.name,
                    languageCode: langAPI.code
                }, word);
                
                if (result) {
                    console.log(`Found "${word}" in ${langAPI.name} dictionary`);
                    // Mark as borrowed word
                    result.isBorrowedWord = true;
                    result.sourceLanguage = langAPI.name;
                    return result;
                }
            } catch (error) {
                attempts.push({ api: langAPI.name, error: error.message });
                console.log(`${langAPI.name} API failed: ${error.message}`);
            }
        }

        // Try Wiktionary as last resort
        try {
            console.log(`Trying Wiktionary for "${word}"`);
            const result = await this.tryWiktionary(word);
            if (result) {
                console.log(`Found "${word}" in Wiktionary`);
                return result;
            }
        } catch (error) {
            attempts.push({ api: 'Wiktionary', error: error.message });
            console.log(`Wiktionary failed: ${error.message}`);
        }

        // If all APIs fail, try alternative search methods
        try {
            console.log(`Trying alternative search methods for "${word}"`);
            const alternativeResult = await this.tryAlternativeSearch(word);
            if (alternativeResult) {
                console.log(`Found "${word}" through alternative search`);
                return alternativeResult;
            }
        } catch (error) {
            attempts.push({ api: 'Alternative Search', error: error.message });
            console.log(`Alternative search failed: ${error.message}`);
        }

        // If all APIs fail, throw comprehensive error with search suggestions
        const errorDetails = attempts.map(a => `${a.api}: ${a.error}`).join('\n');
        const searchSuggestion = this.createSearchSuggestion(word);
        throw new Error(`Word "${word}" not found in any dictionary.\n\nTried:\n${errorDetails}\n\nThis word might be:\n• Very uncommon or specialized\n• A proper noun\n• Misspelled\n• A very recent addition to the language\n\n${searchSuggestion}`);
    }

    async tryAlternativeSearch(word) {
        // Try to create a basic entry with web search suggestions
        try {
            // For words not found in dictionaries, create a placeholder entry
            // with search suggestions and image search
            return {
                word: word,
                phonetic: 'Pronunciation not available',
                phonetics: [],
                meanings: [{
                    partOfSpeech: 'unknown',
                    definitions: [{
                        definition: `"${word}" was not found in available dictionaries. This might be a proper noun, technical term, or very recent word.`,
                        example: ''
                    }]
                }],
                origin: 'Etymology not available - word not found in standard dictionaries',
                apiSource: 'Alternative Search',
                sourceLanguage: 'Unknown',
                isAlternativeSearch: true,
                searchSuggestions: this.createSearchSuggestion(word),
                imageSearchUrl: this.createImageSearchUrl(word)
            };
        } catch (error) {
            return null;
        }
    }

    createSearchSuggestion(word) {
        const googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(word + ' definition meaning')}`;
        const wikipediaSearchUrl = `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(word)}`;
        const merriamWebsterUrl = `https://www.merriam-webster.com/dictionary/${encodeURIComponent(word)}`;
        const oxfordUrl = `https://www.oxfordlearnersdictionaries.com/definition/english/${encodeURIComponent(word)}`;
        
        return {
            googleSearch: googleSearchUrl,
            wikipedia: wikipediaSearchUrl,
            merriamWebster: merriamWebsterUrl,
            oxford: oxfordUrl
        };
    }

    createImageSearchUrl(word) {
        return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(word)}`;
    }

    async tryAPI(apiConfig, word) {
        const response = await fetch(apiConfig.url);
        
        console.log(`${apiConfig.name} Response - Status: ${response.status}, OK: ${response.ok}`);
        
        if (!response.ok) {
            if (response.status === 404) {
                return null; // Word not found in this dictionary
            }
            if (response.status >= 500) {
                throw new Error(`${apiConfig.name} service temporarily unavailable`);
            }
            throw new Error(`${apiConfig.name} error: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!data || (Array.isArray(data) && data.length === 0)) {
            return null;
        }

        // Handle different API response formats
        const entry = Array.isArray(data) ? data[0] : data;
        
        // Standardize the response format
        return this.standardizeAPIResponse(entry, apiConfig);
    }

    async tryWiktionary(word) {
        try {
            const response = await fetch(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`);
            
            if (!response.ok) {
                return null;
            }
            
            const data = await response.json();
            
            if (!data || !data.en) {
                return null;
            }

            // Convert Wiktionary format to our standard format
            return this.convertWiktionaryResponse(data, word);
        } catch (error) {
            console.log('Wiktionary API error:', error);
            return null;
        }
    }

    standardizeAPIResponse(entry, apiConfig) {
        // Add source information
        entry.apiSource = apiConfig.name;
        entry.sourceLanguage = apiConfig.language;
        entry.languageCode = apiConfig.languageCode || 'en';
        
        // Ensure required fields exist
        if (!entry.word && entry.title) {
            entry.word = entry.title;
        }
        
        if (!entry.meanings && entry.definitions) {
            entry.meanings = entry.definitions;
        }

        // Enhanced etymology extraction
        if (!entry.origin && !entry.etymology) {
            entry.origin = this.extractEtymologyFromEntry(entry, apiConfig);
        }

        // Enhanced part of speech processing
        if (entry.meanings) {
            entry.meanings = this.enhancePartsOfSpeech(entry.meanings);
        }

        // Add etymology hints based on language source
        if (apiConfig.languageCode && apiConfig.languageCode !== 'en') {
            entry.isBorrowedWord = true;
            if (!entry.origin) {
                entry.origin = this.generateEtymologyForLanguage(entry.word, apiConfig.language, apiConfig.languageCode);
            }
        }
        
        return entry;
    }

    extractEtymologyFromEntry(entry, apiConfig) {
        // Try to extract etymology from various possible fields
        if (entry.etymology) {
            return Array.isArray(entry.etymology) ? entry.etymology[0] : entry.etymology;
        }
        
        if (entry.origin) {
            return entry.origin;
        }

        // Look for etymology in meanings or definitions
        if (entry.meanings) {
            for (const meaning of entry.meanings) {
                if (meaning.etymology) {
                    return meaning.etymology;
                }
                if (meaning.origin) {
                    return meaning.origin;
                }
            }
        }

        // Check if there are any etymology hints in the raw data
        const entryString = JSON.stringify(entry).toLowerCase();
        if (entryString.includes('latin')) {
            return 'Likely derived from Latin origin. Check Oxford Dictionary for detailed etymology.';
        }
        if (entryString.includes('greek')) {
            return 'Likely derived from Greek origin. Check Oxford Dictionary for detailed etymology.';
        }
        if (entryString.includes('french')) {
            return 'Likely derived from French origin. Check Oxford Dictionary for detailed etymology.';
        }
        if (entryString.includes('german')) {
            return 'Likely derived from German origin. Check Oxford Dictionary for detailed etymology.';
        }

        return null;
    }

    enhancePartsOfSpeech(meanings) {
        return meanings.map(meaning => {
            // Standardize part of speech names
            let pos = meaning.partOfSpeech || 'unknown';
            
            // Common abbreviations and variations
            const posMap = {
                'n': 'noun',
                'v': 'verb',
                'adj': 'adjective',
                'adv': 'adverb',
                'prep': 'preposition',
                'conj': 'conjunction',
                'pron': 'pronoun',
                'interj': 'interjection',
                'det': 'determiner',
                'num': 'numeral',
                'exclamation': 'interjection',
                'noun phrase': 'noun',
                'verb phrase': 'verb',
                'adjective phrase': 'adjective'
            };

            pos = posMap[pos.toLowerCase()] || pos;
            
            // Capitalize first letter
            pos = pos.charAt(0).toUpperCase() + pos.slice(1);
            
            return {
                ...meaning,
                partOfSpeech: pos
            };
        });
    }

    generateEtymologyForLanguage(word, language, languageCode) {
        const etymologyMap = {
            'fr': `This word comes from French. The French word "${word}" was borrowed into English.`,
            'es': `This word comes from Spanish. The Spanish word "${word}" was borrowed into English.`,
            'de': `This word comes from German. The German word "${word}" was borrowed into English.`,
            'it': `This word comes from Italian. The Italian word "${word}" was borrowed into English.`,
            'pt': `This word comes from Portuguese. The Portuguese word "${word}" was borrowed into English.`,
            'nl': `This word comes from Dutch. The Dutch word "${word}" was borrowed into English.`
        };

        return etymologyMap[languageCode] || `This word originates from ${language} and has been adapted into English.`;
    }

    convertWiktionaryResponse(data, word) {
        const englishDefs = data.en || [];
        
        if (englishDefs.length === 0) {
            return null;
        }

        // Convert to our standard format
        const meanings = englishDefs.map(def => ({
            partOfSpeech: def.partOfSpeech || 'unknown',
            definitions: def.definitions ? def.definitions.map(d => ({
                definition: d.definition || d,
                example: d.example || ''
            })) : [{ definition: def.definition || 'Definition available', example: '' }]
        }));

        return {
            word: word,
            phonetic: '',
            phonetics: [],
            meanings: meanings,
            origin: 'Etymology information may be available on Wiktionary',
            apiSource: 'Wiktionary',
            sourceLanguage: 'Multi-language',
            isWiktionary: true
        };
    }

    displayWordData(data) {
        // Display word and phonetic
        this.currentWordEl.textContent = data.word;
        
        // Add source language indicator if it's a borrowed word
        if (data.isBorrowedWord || data.sourceLanguage !== 'English') {
            const sourceIndicator = document.createElement('span');
            sourceIndicator.className = 'source-language';
            sourceIndicator.textContent = ` (${data.sourceLanguage} origin)`;
            this.currentWordEl.appendChild(sourceIndicator);
        }
        
        const phonetic = data.phonetic || 
            (data.phonetics && data.phonetics.find(p => p.text)?.text) || 
            'Phonetic not available';
        this.phoneticEl.textContent = phonetic;

        // Always load image preview in the top-right corner
        this.loadImagePreview(data.word);

        // Display definitions
        this.displayDefinitions(data.meanings);

        // Display etymology/origin with enhanced information
        this.displayOrigin(data);

        // Display parts of speech
        this.displayPartsOfSpeech(data.meanings);

        // Display examples
        this.displayExamples(data.meanings);

        // Setup spelling display
        this.setupSpellingDisplay(data.word);

        // Show API source information
        this.displayAPISource(data);

        // Always show external search options
        this.displayExternalSearchOptions(data.word);
    }

    displayDefinitions(meanings) {
        this.definitionsEl.innerHTML = '';
        
        const allDefinitions = [];
        meanings.forEach(meaning => {
            meaning.definitions.forEach(def => {
                allDefinitions.push({
                    text: def.definition,
                    partOfSpeech: meaning.partOfSpeech,
                    example: def.example
                });
            });
        });

        // Show up to 5 definitions
        allDefinitions.slice(0, 5).forEach(def => {
            const defItem = document.createElement('div');
            defItem.className = 'definition-item';
            
            defItem.innerHTML = `
                <div class="definition-text">${def.text}</div>
                <div class="definition-pos">${def.partOfSpeech}</div>
                ${def.example ? `<div class="definition-example"><em>Example: ${def.example}</em></div>` : ''}
            `;
            
            this.definitionsEl.appendChild(defItem);
        });
    }

    displayOrigin(data) {
        let originText = '';
        
        // Enhanced origin information with Oxford fallback
        if (data.origin) {
            originText = data.origin;
        } else if (data.etymology && data.etymology[0]) {
            originText = data.etymology[0];
        } else if (data.isBorrowedWord) {
            originText = `This word originates from ${data.sourceLanguage} and has been adapted into English.`;
        } else if (data.sourceLanguage && data.sourceLanguage !== 'English') {
            originText = `Found in ${data.sourceLanguage} dictionary - likely a borrowed word or cognate.`;
        } else if (data.isWiktionary) {
            originText = 'Etymology information may be available on Wiktionary. This word may have multiple language origins.';
        } else {
            originText = 'Etymology information not available - searching Oxford...';
            // Try to get etymology from Oxford as fallback
            this.tryOxfordEtymology(data.word);
        }
        
        this.originEl.textContent = originText;
    }

    async tryOxfordEtymology(word) {
        try {
            // Since we can't directly scrape due to CORS, we'll enhance our current approach
            // and provide a more detailed etymology message with Oxford link
            const oxfordUrl = `https://www.oxfordlearnersdictionaries.com/definition/english/${encodeURIComponent(word)}`;
            
            // Create a more informative etymology section
            setTimeout(() => {
                if (this.originEl.textContent.includes('searching Oxford')) {
                    this.originEl.innerHTML = `
                        <span>Etymology not found in free sources.</span><br>
                        <a href="${oxfordUrl}" target="_blank" style="color: var(--primary-color); text-decoration: none; font-weight: 500;">
                            <i class="fas fa-external-link-alt"></i> Check Oxford Dictionary for detailed etymology
                        </a>
                    `;
                }
            }, 1000);
            
        } catch (error) {
            console.log('Oxford etymology lookup failed:', error);
        }
    }

    displayAPISource(data) {
        // Add or update API source indicator
        let sourceEl = document.getElementById('apiSource');
        if (!sourceEl) {
            sourceEl = document.createElement('div');
            sourceEl.id = 'apiSource';
            sourceEl.className = 'api-source';
            this.originEl.parentNode.appendChild(sourceEl);
        }
        
        let sourceText = `Source: ${data.apiSource || 'Dictionary API'}`;
        if (data.sourceLanguage && data.sourceLanguage !== 'English') {
            sourceText += ` (${data.sourceLanguage})`;
        }
        
        sourceEl.textContent = sourceText;
    }

    displaySearchSuggestions(data) {
        // Add or update search suggestions section
        let suggestionsEl = document.getElementById('searchSuggestions');
        if (!suggestionsEl) {
            suggestionsEl = document.createElement('div');
            suggestionsEl.id = 'searchSuggestions';
            suggestionsEl.className = 'search-suggestions';
            
            // Insert after the word header
            const wordHeader = document.querySelector('.word-header');
            wordHeader.parentNode.insertBefore(suggestionsEl, wordHeader.nextSibling);
        }
        
        if (data.searchSuggestions) {
            suggestionsEl.innerHTML = `
                <h3><i class="fas fa-search"></i> Search for More Information</h3>
                <p class="suggestion-note">This word wasn't found in our dictionaries. Try these resources:</p>
                <div class="suggestion-links">
                    <a href="${data.searchSuggestions.oxford}" target="_blank" class="suggestion-btn oxford">
                        <i class="fas fa-graduation-cap"></i> Oxford Dictionary
                    </a>
                    <a href="${data.searchSuggestions.merriamWebster}" target="_blank" class="suggestion-btn merriam">
                        <i class="fas fa-book"></i> Merriam-Webster
                    </a>
                    <a href="${data.searchSuggestions.googleSearch}" target="_blank" class="suggestion-btn google">
                        <i class="fab fa-google"></i> Google Search
                    </a>
                    <a href="${data.searchSuggestions.wikipedia}" target="_blank" class="suggestion-btn wikipedia">
                        <i class="fab fa-wikipedia-w"></i> Wikipedia
                    </a>
                </div>
            `;
        }
    }

    async loadImagePreview(word) {
        const imagePreview = document.getElementById('imagePreview');
        if (!imagePreview) return;

        // Show loading state
        imagePreview.innerHTML = '<div class="image-loading"><i class="fas fa-search"></i><br>Searching for image...</div>';

        // Try multiple relevant image sources in order
        const imageSources = [
            // Try DuckDuckGo instant answer image (sometimes works)
            {
                url: `https://api.duckduckgo.com/iu/?q=${encodeURIComponent(word)}&format=image&no_redirect=1`,
                type: 'duckduckgo'
            },
            // Try WikiMedia Commons search
            {
                url: `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srsearch=${encodeURIComponent(word)}&srnamespace=6&srlimit=1&origin=*`,
                type: 'wikimedia'
            }
        ];

        let imageLoaded = false;

        // First try to get actual relevant images
        for (const source of imageSources) {
            if (imageLoaded) break;
            
            try {
                if (source.type === 'wikimedia') {
                    const success = await this.tryWikimediaImage(word);
                    if (success) {
                        imageLoaded = true;
                        break;
                    }
                }
            } catch (error) {
                console.log(`${source.type} image search failed:`, error);
                continue;
            }
        }

        // If no relevant images found, create a meaningful visual representation
        if (!imageLoaded) {
            await this.createWordVisualization(word);
        }
    }

    async tryWikimediaImage(word) {
        try {
            const response = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srsearch=${encodeURIComponent(word)}&srnamespace=6&srlimit=1&origin=*`);
            const data = await response.json();
            
            if (data.query && data.query.search && data.query.search.length > 0) {
                const imageTitle = data.query.search[0].title;
                const imageInfoResponse = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(imageTitle)}&prop=imageinfo&iiprop=url&iiurlwidth=200&origin=*`);
                const imageInfoData = await imageInfoResponse.json();
                
                const pages = imageInfoData.query.pages;
                const pageId = Object.keys(pages)[0];
                
                if (pages[pageId].imageinfo && pages[pageId].imageinfo[0].thumburl) {
                    const imageUrl = pages[pageId].imageinfo[0].thumburl;
                    const success = await this.testImageLoad(imageUrl);
                    
                    if (success) {
                        const imagePreview = document.getElementById('imagePreview');
                        imagePreview.innerHTML = `
                            <img src="${imageUrl}" alt="Image for ${word}" />
                            <div class="image-source">via Wikimedia</div>
                        `;
                        return true;
                    }
                }
            }
        } catch (error) {
            console.log('Wikimedia image search error:', error);
        }
        return false;
    }

    async createWordVisualization(word) {
        const imagePreview = document.getElementById('imagePreview');
        
        // Create a visual representation based on word characteristics
        const wordLength = word.length;
        const firstLetter = word.charAt(0).toUpperCase();
        
        // Choose colors based on word characteristics
        const colorPalettes = [
            { bg: '#FF6B6B', text: '#FFFFFF' }, // Red
            { bg: '#4ECDC4', text: '#FFFFFF' }, // Teal
            { bg: '#45B7D1', text: '#FFFFFF' }, // Blue
            { bg: '#96CEB4', text: '#FFFFFF' }, // Green
            { bg: '#FFEAA7', text: '#2D3436' }, // Yellow
            { bg: '#DDA0DD', text: '#FFFFFF' }, // Plum
            { bg: '#FFA07A', text: '#FFFFFF' }, // Light Salmon
            { bg: '#87CEEB', text: '#2D3436' }  // Sky Blue
        ];
        
        const colorIndex = word.charCodeAt(0) % colorPalettes.length;
        const palette = colorPalettes[colorIndex];
        
        // Determine icon based on word content or first letter
        let icon = this.getWordIcon(word);
        
        const svg = `
            <svg width="200" height="150" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:${palette.bg};stop-opacity:1" />
                        <stop offset="100%" style="stop-color:${this.adjustBrightness(palette.bg, -20)};stop-opacity:1" />
                    </linearGradient>
                </defs>
                <rect width="200" height="150" fill="url(#grad)" rx="8"/>
                <text x="100" y="60" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="${palette.text}" text-anchor="middle">${icon}</text>
                <text x="100" y="90" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="${palette.text}" text-anchor="middle">${word.toUpperCase()}</text>
                <text x="100" y="130" font-family="Arial, sans-serif" font-size="10" fill="${palette.text}" text-anchor="middle" opacity="0.8">${wordLength} letters</text>
            </svg>
        `;
        
        const dataUrl = `data:image/svg+xml;base64,${btoa(svg)}`;
        
        imagePreview.innerHTML = `
            <img src="${dataUrl}" alt="Visual representation of ${word}" />
            <div class="image-source">Word Visualization</div>
        `;
    }

    getWordIcon(word) {
        const wordLower = word.toLowerCase();
        
        // Common word categories with emoji representations
        const categories = {
            animals: ['🐕', '🐱', '🐘', '🦁', '🐯', '🦄', '🐸', '🦋'],
            food: ['🍎', '🍞', '🧀', '🥕', '🍇', '🍊', '🥑', '🍌'],
            nature: ['🌳', '🌸', '🌞', '🌙', '⭐', '🌈', '🔥', '💧'],
            objects: ['📚', '💎', '🔧', '⚽', '🎵', '🎨', '🏠', '🚗'],
            emotions: ['😊', '❤️', '😢', '😡', '😍', '🤔', '😴', '🎉']
        };
        
        // Check for specific words
        if (wordLower.includes('dog') || wordLower.includes('puppy')) return '🐕';
        if (wordLower.includes('cat') || wordLower.includes('kitten')) return '🐱';
        if (wordLower.includes('tree') || wordLower.includes('forest')) return '🌳';
        if (wordLower.includes('sun') || wordLower.includes('sunny')) return '🌞';
        if (wordLower.includes('moon') || wordLower.includes('night')) return '🌙';
        if (wordLower.includes('star')) return '⭐';
        if (wordLower.includes('heart') || wordLower.includes('love')) return '❤️';
        if (wordLower.includes('happy') || wordLower.includes('joy')) return '😊';
        if (wordLower.includes('sad') || wordLower.includes('cry')) return '😢';
        if (wordLower.includes('book') || wordLower.includes('read')) return '📚';
        if (wordLower.includes('music') || wordLower.includes('song')) return '🎵';
        if (wordLower.includes('car') || wordLower.includes('auto')) return '🚗';
        if (wordLower.includes('house') || wordLower.includes('home')) return '🏠';
        if (wordLower.includes('water') || wordLower.includes('ocean')) return '💧';
        if (wordLower.includes('fire') || wordLower.includes('flame')) return '🔥';
        
        // Default to first letter or a generic icon
        const firstLetter = word.charAt(0).toUpperCase();
        return firstLetter;
    }

    adjustBrightness(hex, percent) {
        const num = parseInt(hex.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
    }

    testImageLoad(imageUrl) {
        return new Promise((resolve) => {
            const img = new Image();
            
            const timeout = setTimeout(() => {
                resolve(false);
            }, 5000); // 5 second timeout
            
            img.onload = () => {
                clearTimeout(timeout);
                resolve(true);
            };
            
            img.onerror = () => {
                clearTimeout(timeout);
                resolve(false);
            };
            
            img.src = imageUrl;
        });
    }

    tryLoadImage(imageUrl, word, sourceIndex) {
        return new Promise((resolve) => {
            const img = new Image();
            
            const timeout = setTimeout(() => {
                resolve(false);
            }, 3000); // 3 second timeout
            
            img.onload = () => {
                clearTimeout(timeout);
                console.log(`Image loaded successfully from source ${sourceIndex + 1} for "${word}"`);
                resolve(true);
            };
            
            img.onerror = () => {
                clearTimeout(timeout);
                console.log(`Image source ${sourceIndex + 1} failed for "${word}"`);
                resolve(false);
            };
            
            img.src = imageUrl;
        });
    }

    displayExternalSearchOptions(word) {
        const searchButtons = document.getElementById('searchButtons');
        if (!searchButtons) return;

        const searchOptions = [
            {
                name: 'Oxford Etymology',
                url: `https://www.oxfordlearnersdictionaries.com/definition/english/${encodeURIComponent(word)}`,
                class: 'oxford',
                icon: 'fas fa-graduation-cap',
                description: 'Detailed etymology & pronunciation'
            },
            {
                name: 'Merriam Etymology',
                url: `https://www.merriam-webster.com/dictionary/${encodeURIComponent(word)}`,
                class: 'merriam',
                icon: 'fas fa-book',
                description: 'Etymology & word history'
            },
            {
                name: 'Etymology Online',
                url: `https://www.etymonline.com/search?q=${encodeURIComponent(word)}`,
                class: 'etymology',
                icon: 'fas fa-history',
                description: 'Word origin & history'
            },
            {
                name: 'Wiktionary',
                url: `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}`,
                class: 'wikipedia',
                icon: 'fab fa-wikipedia-w',
                description: 'Multi-language etymology'
            }
        ];

        searchButtons.innerHTML = searchOptions.map(option => `
            <a href="${option.url}" target="_blank" class="search-btn ${option.class}" title="${option.description}">
                <i class="${option.icon}"></i>
                ${option.name}
            </a>
        `).join('');
    }

    displayImageSearch(word, imageSearchUrl) {
        // Add or update image search section
        let imageEl = document.getElementById('imageSearch');
        if (!imageEl) {
            imageEl = document.createElement('div');
            imageEl.id = 'imageSearch';
            imageEl.className = 'image-search';
            
            // Insert at the end of results
            this.resultsSection.appendChild(imageEl);
        }
        
        const searchUrl = imageSearchUrl || this.createImageSearchUrl(word);
        
        imageEl.innerHTML = `
            <div class="image-search-header">
                <h3><i class="fas fa-images"></i> Visual Reference</h3>
                <a href="${searchUrl}" target="_blank" class="image-search-btn">
                    <i class="fas fa-external-link-alt"></i> Search Images for "${word}"
                </a>
            </div>
            <div class="image-placeholder">
                <i class="fas fa-image"></i>
                <p>Click the button above to search for images of "${word}" on Google Images</p>
            </div>
        `;

        // Try to load a sample image using a free image API
        this.tryLoadSampleImage(word, imageEl);
    }

    async tryLoadSampleImage(word, imageEl) {
        try {
            // Try Unsplash API for a sample image (free, no auth required for basic use)
            const unsplashUrl = `https://source.unsplash.com/400x300/?${encodeURIComponent(word)}`;
            
            // Create an image element to test if we can load it
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = () => {
                // If image loads successfully, show it
                const imageContainer = imageEl.querySelector('.image-placeholder');
                imageContainer.innerHTML = `
                    <img src="${unsplashUrl}" alt="Sample image for ${word}" class="sample-image">
                    <p class="image-caption">Sample image from Unsplash (may not be directly related)</p>
                `;
            };
            
            img.onerror = () => {
                // If image fails to load, keep the placeholder
                console.log(`Could not load sample image for "${word}"`);
            };
            
            img.src = unsplashUrl;
            
        } catch (error) {
            console.log('Image loading error:', error);
        }
    }

    displayPartsOfSpeech(meanings) {
        this.partOfSpeechEl.innerHTML = '';
        
        const uniquePOS = [...new Set(meanings.map(m => m.partOfSpeech))];
        uniquePOS.forEach(pos => {
            const tag = document.createElement('span');
            tag.className = 'pos-tag';
            tag.textContent = pos;
            this.partOfSpeechEl.appendChild(tag);
        });
    }

    displayExamples(meanings) {
        this.examplesEl.innerHTML = '';
        
        const examples = [];
        meanings.forEach(meaning => {
            meaning.definitions.forEach(def => {
                if (def.example) {
                    examples.push(def.example);
                }
            });
        });

        if (examples.length === 0) {
            this.examplesEl.innerHTML = '<p>No examples available</p>';
            return;
        }

        // Show up to 3 examples
        examples.slice(0, 3).forEach(example => {
            const exampleItem = document.createElement('div');
            exampleItem.className = 'example-item';
            exampleItem.textContent = example;
            this.examplesEl.appendChild(exampleItem);
        });
    }

    setupSpellingDisplay(word) {
        this.spellingDisplay.innerHTML = '';
        
        [...word].forEach((letter, index) => {
            const letterEl = document.createElement('div');
            letterEl.className = 'letter';
            letterEl.textContent = letter.toUpperCase();
            letterEl.dataset.index = index;
            this.spellingDisplay.appendChild(letterEl);
        });
    }

    pronounceWord() {
        if (!this.currentWord) return;

        // Try to use audio from API first
        const audioUrl = this.getAudioUrl();
        if (audioUrl) {
            const audio = new Audio(audioUrl);
            audio.play().catch(() => {
                // Fallback to speech synthesis
                this.speakText(this.currentWord);
            });
        } else {
            this.speakText(this.currentWord);
        }
    }

    getAudioUrl() {
        if (!this.currentWordData || !this.currentWordData.phonetics) return null;
        
        const phoneticWithAudio = this.currentWordData.phonetics.find(p => p.audio);
        return phoneticWithAudio ? phoneticWithAudio.audio : null;
    }

    speakText(text, rate = 1) {
        // Cancel any ongoing speech
        this.speechSynthesis.cancel(); 
        
        // Ensure we have voices loaded
        if (!this.voice) {
            this.getPreferredVoice();
        }
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = this.voice;
        utterance.rate = rate;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        // Add error handling
        utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event);
        };
        
        utterance.onstart = () => {
            console.log('Speaking:', text);
        };
        
        this.speechSynthesis.speak(utterance);
        return utterance;
    }

    startSpelling() {
        if (!this.currentWord || this.isSpelling) return;

        this.isSpelling = true;
        this.spellingIndex = 0;
        this.playSpellingBtn.disabled = true;
        this.pauseSpellingBtn.disabled = false;

        // Reset all letters
        this.spellingDisplay.querySelectorAll('.letter').forEach(letter => {
            letter.classList.remove('active', 'spoken');
        });

        this.spellNextLetter();
    }

    spellNextLetter() {
        if (!this.isSpelling || this.spellingIndex >= this.currentWord.length) {
            this.finishSpelling();
            return;
        }

        // Highlight current letter
        const letters = this.spellingDisplay.querySelectorAll('.letter');
        if (letters[this.spellingIndex]) {
            letters[this.spellingIndex].classList.add('active');
        }

        // Speak the letter
        const letter = this.currentWord[this.spellingIndex];
        const letterToSpeak = letter === ' ' ? 'space' : letter.toUpperCase();
        
        const utterance = this.speakText(letterToSpeak, this.spellingSpeed);
        
        utterance.onend = () => {
            if (this.isSpelling && letters[this.spellingIndex]) {
                letters[this.spellingIndex].classList.remove('active');
                letters[this.spellingIndex].classList.add('spoken');
                this.spellingIndex++;
                
                // Delay before next letter
                this.spellingTimeout = setTimeout(() => {
                    this.spellNextLetter();
                }, 500 / this.spellingSpeed);
            }
        };
    }

    pauseSpelling() {
        this.isSpelling = false;
        this.speechSynthesis.cancel();
        if (this.spellingTimeout) {
            clearTimeout(this.spellingTimeout);
        }
        
        this.playSpellingBtn.disabled = false;
        this.pauseSpellingBtn.disabled = true;
        
        // Remove active highlighting
        this.spellingDisplay.querySelectorAll('.letter').forEach(letter => {
            letter.classList.remove('active');
        });
    }

    finishSpelling() {
        this.isSpelling = false;
        this.playSpellingBtn.disabled = false;
        this.pauseSpellingBtn.disabled = true;
        
        // Pronounce the complete word
        setTimeout(() => {
            this.pronounceWord();
        }, 1000);
    }

    updateSpeed() {
        this.spellingSpeed = parseFloat(this.speedRange.value);
        this.speedValue.textContent = `${this.spellingSpeed}x`;
    }

    enableControls() {
        this.pronounceBtn.disabled = false;
    }

    disableControls() {
        this.pronounceBtn.disabled = true;
    }

    showLoading() {
        this.loadingEl.style.display = 'block';
    }

    hideLoading() {
        this.loadingEl.style.display = 'none';
    }

    showResults() {
        this.resultsSection.style.display = 'block';
    }

    hideResults() {
        this.resultsSection.style.display = 'none';
        
        // Clean up image preview
        const imagePreview = document.getElementById('imagePreview');
        if (imagePreview) {
            imagePreview.innerHTML = '';
        }
        
        // Clean up external search buttons
        const searchButtons = document.getElementById('searchButtons');
        if (searchButtons) {
            searchButtons.innerHTML = '';
        }
        
        // Clean up alternative search elements (legacy)
        const searchSuggestions = document.getElementById('searchSuggestions');
        if (searchSuggestions) {
            searchSuggestions.remove();
        }
        
        const imageSearch = document.getElementById('imageSearch');
        if (imageSearch) {
            imageSearch.remove();
        }
        
        const apiSource = document.getElementById('apiSource');
        if (apiSource) {
            apiSource.remove();
        }
    }

    showError(message, debugDetails = null) {
        this.errorText.textContent = message;
        this.errorEl.style.display = 'block';
        
        if (debugDetails && this.debugInfo) {
            this.debugInfo.textContent = debugDetails;
        }
    }

    hideError() {
        this.errorEl.style.display = 'none';
        if (this.debugInfo) {
            this.debugInfo.textContent = '';
        }
    }

    // Test functionality methods
    async loadTestWords() {
        try {
            const response = await fetch('./test-words.json');
            const data = await response.json();
            this.testWords = data.testWords;
            this.testConfigurations = data.testConfigurations;
        } catch (error) {
            console.error('Failed to load test words:', error);
            this.testWords = [];
        }
    }

    loadTestHistory() {
        const saved = localStorage.getItem(this.testStorageKey);
        this.testHistory = saved ? JSON.parse(saved) : [];
        this.updateTestStats();
    }

    saveTestHistory() {
        localStorage.setItem(this.testStorageKey, JSON.stringify(this.testHistory));
        this.updateTestStats();
    }

    updateTimeLimit() {
        const value = this.testTimeLimit.value;
        this.timeLimitDisplay.textContent = `${value}s`;
    }

    showTestSection() {
        this.hideAllSections();
        this.testSection.style.display = 'block';
    }

    showTestHistory() {
        this.hideAllSections();
        this.testHistorySection.style.display = 'block';
        this.renderTestHistory();
    }

    hideAllSections() {
        this.resultsSection.style.display = 'none';
        this.historySection.style.display = 'none';
        this.testSection.style.display = 'none';
        this.testHistorySection.style.display = 'none';
    }

    startTest() {
        const difficulty = this.testDifficulty.value;
        const timeLimit = parseInt(this.testTimeLimit.value);
        const config = this.testConfigurations[difficulty];
        
        if (!config || this.testWords.length === 0) {
            alert('Test words not loaded. Please try again.');
            return;
        }

        // Select random words based on difficulty
        const availableWords = this.testWords.filter(word => 
            config.difficulty.includes(word.difficulty)
        );
        
        const selectedWords = this.shuffleArray([...availableWords])
            .slice(0, config.wordCount);

        this.currentTest = {
            words: selectedWords,
            currentWordIndex: 0,
            currentQuestionIndex: 0,
            timeLimit: timeLimit,
            startTime: new Date(),
            answers: [],
            score: 0
        };

        this.showActiveTest();
        this.startTestQuestion();
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    showActiveTest() {
        document.querySelector('.test-setup').style.display = 'none';
        this.activeTest.style.display = 'block';
        this.testResults.style.display = 'none';
    }

    startTestQuestion() {
        if (!this.currentTest) return;

        const currentWord = this.currentTest.words[this.currentTest.currentWordIndex];
        const questionIndex = this.currentTest.currentQuestionIndex;
        
        this.testWord.textContent = currentWord.word;
        this.questionText.textContent = this.testQuestions[questionIndex];
        this.testAnswer.value = '';
        
        this.updateTestProgress();
        this.startTestTimer();
        
        // Auto-pronounce the word at the start
        if (questionIndex === 0) {
            setTimeout(() => this.pronounceTestWord(), 500);
        }
    }

    updateTestProgress() {
        const wordNum = this.currentTest.currentWordIndex + 1;
        const totalWords = this.currentTest.words.length;
        const questionNum = this.currentTest.currentQuestionIndex + 1;
        
        this.questionNumber.textContent = `Word ${wordNum}, Q${questionNum}`;
        this.totalQuestions.textContent = totalWords * this.testQuestions.length;
        this.currentScore.textContent = this.currentTest.score;
        this.totalPossible.textContent = (this.currentTest.currentWordIndex * this.testQuestions.length) + 
                                        this.currentTest.currentQuestionIndex;
    }

    startTestTimer() {
        if (this.testTimer) {
            clearInterval(this.testTimer);
        }

        let timeLeft = this.currentTest.timeLimit;
        this.timeRemaining.textContent = timeLeft;
        this.timeRemaining.parentElement.classList.remove('urgent');

        this.testTimer = setInterval(() => {
            timeLeft--;
            this.timeRemaining.textContent = timeLeft;
            
            if (timeLeft <= 10) {
                this.timeRemaining.parentElement.classList.add('urgent');
            }
            
            if (timeLeft <= 0) {
                this.timeUp();
            }
        }, 1000);
    }

    timeUp() {
        if (this.testTimer) {
            clearInterval(this.testTimer);
            this.testTimer = null;
        }
        
        this.submitTestAnswer(true); // Auto-submit with timeout flag
    }

    pronounceTestWord() {
        if (!this.currentTest) return;
        
        const word = this.currentTest.words[this.currentTest.currentWordIndex].word;
        
        // Provide visual feedback
        const btn = this.listenWordBtn;
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-volume-up"></i> Speaking...';
        btn.disabled = true;
        
        try {
            const utterance = this.speakText(word);
            
            utterance.onend = () => {
                btn.innerHTML = originalText;
                btn.disabled = false;
            };
            
            utterance.onerror = () => {
                btn.innerHTML = originalText;
                btn.disabled = false;
                console.error('Failed to pronounce word:', word);
                // Fallback: show the word clearly
                alert(`Word: ${word.toUpperCase()}`);
            };
            
        } catch (error) {
            console.error('Speech synthesis error:', error);
            btn.innerHTML = originalText;
            btn.disabled = false;
            // Fallback: show the word clearly
            alert(`Word: ${word.toUpperCase()}`);
        }
    }

    skipCurrentQuestion() {
        this.submitTestAnswer(true); // Submit as skipped
    }

    toggleTestSpeechRecognition() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening((text) => {
                this.testAnswer.value = text;
            });
        }
    }

    submitTestAnswer(isSkipped = false) {
        if (this.testTimer) {
            clearInterval(this.testTimer);
            this.testTimer = null;
        }

        const currentWord = this.currentTest.words[this.currentTest.currentWordIndex];
        const questionIndex = this.currentTest.currentQuestionIndex;
        const userAnswer = this.testAnswer.value.trim();
        
        // Score the answer
        const correctAnswer = this.getCorrectAnswer(currentWord, questionIndex);
        const isCorrect = this.scoreAnswer(userAnswer, correctAnswer, questionIndex, isSkipped);
        
        this.currentTest.answers.push({
            word: currentWord.word,
            question: this.testQuestions[questionIndex],
            userAnswer: userAnswer,
            correctAnswer: correctAnswer,
            isCorrect: isCorrect,
            isSkipped: isSkipped,
            timestamp: new Date()
        });

        if (isCorrect && !isSkipped) {
            this.currentTest.score++;
        }

        this.nextTestQuestion();
    }

    getCorrectAnswer(word, questionIndex) {
        switch (questionIndex) {
            case 0: return word.definition;
            case 1: return word.languageOfOrigin;
            case 2: return word.partOfSpeech;
            case 3: return word.exampleSentence;
            case 4: return word.word;
            default: return '';
        }
    }

    scoreAnswer(userAnswer, correctAnswer, questionIndex, isSkipped) {
        if (isSkipped || !userAnswer) return false;
        
        const userLower = userAnswer.toLowerCase().trim();
        const correctLower = correctAnswer.toLowerCase().trim();
        
        // For spelling questions, exact match required
        if (questionIndex === 4) {
            return userLower === correctLower;
        }
        
        // For other questions, check for key words/concepts
        if (questionIndex === 0) { // Definition
            // Check if user answer contains key concepts from definition
            const definitionWords = correctLower.split(/\s+/).filter(word => word.length > 3);
            const userWords = userLower.split(/\s+/);
            const matches = definitionWords.filter(word => 
                userWords.some(userWord => userWord.includes(word) || word.includes(userWord))
            );
            return matches.length >= Math.min(2, definitionWords.length);
        }
        
        if (questionIndex === 1) { // Language of origin
            return userLower.includes(correctLower) || correctLower.includes(userLower);
        }
        
        if (questionIndex === 2) { // Part of speech
            return userLower.includes(correctLower) || correctLower.includes(userLower);
        }
        
        if (questionIndex === 3) { // Example sentence
            // Check if user provided a reasonable sentence with the word
            const wordInSentence = userLower.includes(correctAnswer.split(' ')[0].toLowerCase());
            const hasBasicStructure = userAnswer.length > 10 && /\w+.*\w+/.test(userAnswer);
            return wordInSentence && hasBasicStructure;
        }
        
        return false;
    }

    nextTestQuestion() {
        this.nextQuestionBtn.style.display = 'block';
        this.submitAnswerBtn.style.display = 'none';
        
        // Setup voice recognition for "next" command
        this.setupNextCommandRecognition();
    }

    setupNextCommandRecognition() {
        if (!this.speechRecognition) return;
        
        const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.continuous = true;
        recognition.interimResults = false;
        
        recognition.onresult = (event) => {
            const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
            if (transcript.includes('next') || transcript.includes('continue')) {
                this.continueTest();
                recognition.stop();
            }
        };
        
        recognition.start();
        
        // Auto-stop after 10 seconds
        setTimeout(() => {
            try { recognition.stop(); } catch (e) {}
        }, 10000);
    }

    continueTest() {
        this.nextQuestionBtn.style.display = 'none';
        this.submitAnswerBtn.style.display = 'block';
        
        this.currentTest.currentQuestionIndex++;
        
        if (this.currentTest.currentQuestionIndex >= this.testQuestions.length) {
            this.currentTest.currentQuestionIndex = 0;
            this.currentTest.currentWordIndex++;
        }
        
        if (this.currentTest.currentWordIndex >= this.currentTest.words.length) {
            this.finishTest();
        } else {
            this.startTestQuestion();
        }
    }

    finishTest() {
        if (this.testTimer) {
            clearInterval(this.testTimer);
            this.testTimer = null;
        }

        this.currentTest.endTime = new Date();
        this.testHistory.push({...this.currentTest});
        this.saveTestHistory();
        
        this.showTestResults();
    }

    showTestResults() {
        this.activeTest.style.display = 'none';
        this.testResults.style.display = 'block';
        
        const totalQuestions = this.currentTest.words.length * this.testQuestions.length;
        const percentage = Math.round((this.currentTest.score / totalQuestions) * 100);
        
        this.finalScore.textContent = this.currentTest.score;
        this.finalTotal.textContent = totalQuestions;
        this.scorePercentage.textContent = percentage;
        
        this.renderDetailedResults();
    }

    renderDetailedResults() {
        const results = this.currentTest.answers;
        const groupedByWord = {};
        
        results.forEach(answer => {
            if (!groupedByWord[answer.word]) {
                groupedByWord[answer.word] = [];
            }
            groupedByWord[answer.word].push(answer);
        });
        
        let html = '';
        Object.keys(groupedByWord).forEach(word => {
            const wordAnswers = groupedByWord[word];
            const correctCount = wordAnswers.filter(a => a.isCorrect).length;
            
            html += `
                <div class="word-result">
                    <h4>${word} (${correctCount}/${wordAnswers.length})</h4>
                    ${wordAnswers.map(answer => `
                        <div class="result-item">
                            <div class="result-word">${answer.question}</div>
                            <div class="result-answer">${answer.userAnswer || '(No answer)'}</div>
                            <div class="result-status ${answer.isCorrect ? 'correct' : answer.isSkipped ? 'skipped' : 'incorrect'}">
                                ${answer.isCorrect ? '✓ Correct' : answer.isSkipped ? '⏭ Skipped' : '✗ Incorrect'}
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        });
        
        this.detailedResults.innerHTML = html;
    }

    updateTestStats() {
        if (!this.totalTests) return;
        
        this.totalTests.textContent = this.testHistory.length;
        
        if (this.testHistory.length === 0) {
            this.averageScore.textContent = '0%';
            this.bestScore.textContent = '0%';
            return;
        }
        
        const scores = this.testHistory.map(test => {
            const totalQ = test.words.length * this.testQuestions.length;
            return Math.round((test.score / totalQ) * 100);
        });
        
        const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        const bestScoreValue = Math.max(...scores);
        
        this.averageScore.textContent = `${avgScore}%`;
        this.bestScore.textContent = `${bestScoreValue}%`;
    }

    renderTestHistory() {
        if (this.testHistory.length === 0) {
            this.testHistoryList.innerHTML = '<p class="no-history">No tests taken yet</p>';
            return;
        }
        
        const html = this.testHistory.slice().reverse().map((test, index) => {
            const totalQ = test.words.length * this.testQuestions.length;
            const percentage = Math.round((test.score / totalQ) * 100);
            const date = new Date(test.startTime).toLocaleDateString();
            const time = new Date(test.startTime).toLocaleTimeString();
            
            return `
                <div class="history-test-item">
                    <div class="test-item-header">
                        <div class="test-date">${date} ${time}</div>
                        <div class="test-score-badge">${test.score}/${totalQ} (${percentage}%)</div>
                    </div>
                    <div class="test-details">
                        <span>Words: ${test.words.length}</span>
                        <span>Duration: ${this.formatDuration(test.startTime, test.endTime)}</span>
                        <span>Difficulty: ${test.words[0]?.difficulty || 'Mixed'}</span>
                    </div>
                </div>
            `;
        }).join('');
        
        this.testHistoryList.innerHTML = html;
    }

    formatDuration(startTime, endTime) {
        const duration = new Date(endTime) - new Date(startTime);
        const minutes = Math.floor(duration / 60000);
        const seconds = Math.floor((duration % 60000) / 1000);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    retakeTest() {
        this.testResults.style.display = 'none';
        document.querySelector('.test-setup').style.display = 'block';
        this.currentTest = null;
    }

    backToSearch() {
        this.hideAllSections();
        this.currentTest = null;
        if (this.testTimer) {
            clearInterval(this.testTimer);
            this.testTimer = null;
        }
    }
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new SpellingBeeApp();
    
    // Add some sample words for quick testing
    const sampleWords = ['pronunciation', 'beautiful', 'rhythm', 'restaurant', 'schadenfreude'];
    console.log('🐝 Spelling Bee App loaded successfully!');
    console.log('💡 Try these sample words:', sampleWords.join(', '));
    console.log('⌨️  Keyboard shortcuts: P = Pronounce, Esc = Stop spelling');
    console.log('🎤 Click the microphone button to speak a word');
    console.log('📚 View your search history with the History button');
    console.log('🌍 Now supports words from multiple languages: English, French, Spanish, German, Italian');
    console.log('🔍 Multi-API search: English Dictionary → Foreign Language Dictionaries → Wiktionary');
});

// Service Worker registration for PWA capabilities (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}