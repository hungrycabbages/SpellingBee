# Spelling Bee - Word Explorer

A modern web application for exploring words, learning pronunciations, and discovering meanings.

## Features

- 🔍 **Multi-Language Word Lookup**: Search English words plus borrowed words from French, Spanish, German, Italian, and more
- 🗣️ **Pronunciation**: Audio pronunciation with phonetic spelling
- 📖 **Comprehensive Definitions**: Multiple definitions with parts of speech from various dictionary sources
- 🌍 **Etymology**: Language origin and word history, including borrowed word detection
- 📝 **Examples**: Real usage examples in sentences
- 🔤 **Letter-by-Letter Spelling**: Interactive spelling with adjustable speed
- 🎤 **Voice Input**: Speak words instead of typing using speech recognition
- 📚 **Search History**: Persistent local storage of searched words
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices
- 🔄 **Multi-API Fallback**: Uses multiple dictionary APIs for comprehensive coverage

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- Modern web browser with audio support

### Installation

1. Clone or download this repository
2. Navigate to the project directory:
   ```bash
   cd spellingbee
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

#### Local Development Server

```bash
npm start
```

The application will be available at `http://localhost:3000`

#### Static File Server

You can also serve the files using any static file server or open `index.html` directly in your browser.

### Deployment

This application can be deployed to any web hosting service:

- **Netlify**: Drag and drop the project folder
- **Vercel**: Connect your Git repository
- **GitHub Pages**: Push to a GitHub repository and enable Pages
- **Heroku**: Deploy using the included `server.js`

## Usage

1. Enter a word in the search box
2. Click the search button or press Enter
3. Explore the word information:
   - Click "Pronounce" to hear the word spoken
   - Click "Spell Out" to hear letter-by-letter spelling
   - View definitions, etymology, and examples
   - Use the interactive spelling feature with speed control

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js (for local server)
- **API**: Free Dictionary API
- **Audio**: Web Speech API
- **Styling**: Modern CSS with Flexbox/Grid

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## API Usage

This application uses multiple dictionary APIs for comprehensive word coverage:

**Primary APIs:**
- [Free Dictionary API](https://dictionaryapi.dev/) - English and multiple languages
- [Wiktionary REST API](https://en.wiktionary.org/api/rest_v1/) - Multi-language definitions

**Supported Languages:**
- English (primary)
- French (borrowed words like "restaurant", "entrepreneur")
- Spanish (borrowed words like "fiesta", "plaza")  
- German (borrowed words like "kindergarten", "schadenfreude")
- Italian (borrowed words like "piano", "opera")

**Search Strategy:**
1. Search English dictionary first
2. If not found, try language-specific dictionaries for borrowed words
3. Fallback to Wiktionary for comprehensive coverage
4. Provide detailed error information if word not found anywhere

The app automatically detects borrowed words and shows their language of origin.

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is licensed under the MIT License.