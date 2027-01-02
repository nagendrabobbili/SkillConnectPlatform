import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';

const SPEECH_LANGUAGES = [
  { code: 'en-IN', label: 'English (India)' },
  { code: 'te-IN', label: 'Telugu (తెలుగు)' },
  { code: 'hi-IN', label: 'Hindi (हिन्दी)' },
  { code: 'ta-IN', label: 'Tamil (தமிழ்)' },
  { code: 'kn-IN', label: 'Kannada (ಕನ್ನಡ)' },
  { code: 'ml-IN', label: 'Malayalam (മലയാളം)' },
  { code: 'mr-IN', label: 'Marathi (मराठी)' },
  { code: 'bn-IN', label: 'Bengali (বাংলা)' },
];

function getSpeechRecognition() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

/**
 * Accessible voice-to-text helper using the browser Web Speech API (free, no API key).
 * Helps rural or non-typing users describe their problem by speaking in their local language.
 */
export default function VoiceInputButton({ onTranscript, label = 'Speak Your Problem' }) {
  const [language, setLanguage] = useState('en-IN');
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const recognitionRef = useRef(null);

  const supported = Boolean(getSpeechRecognition());

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors on unmount
        }
      }
    };
  }, []);

  function startListening() {
    setVoiceError('');
    setInterimText('');
    const SpeechRec = getSpeechRecognition();
    if (!SpeechRec) {
      setVoiceError('Voice input is not supported in this browser. Try Google Chrome or Microsoft Edge.');
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalChunk += transcript;
        } else {
          interimChunk += transcript;
        }
      }
      setInterimText(interimChunk);
      if (finalChunk.trim() && onTranscript) {
        onTranscript(finalChunk.trim());
      }
    };

    recognition.onerror = (event) => {
      setListening(false);
      setInterimText('');
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError('Microphone permission denied. Please allow mic access in your browser settings.');
      } else if (event.error === 'no-speech') {
        setVoiceError('No speech detected. Tap the microphone and speak clearly.');
      } else if (event.error === 'audio-capture') {
        setVoiceError('No microphone was found on this device.');
      } else {
        setVoiceError('Could not capture voice input. Please try again.');
      }
    };

    recognition.onend = () => {
      setListening(false);
      setInterimText('');
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setListening(false);
      setVoiceError('Could not start voice assistant. Please try again.');
    }
  }

  function stopListening() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    setListening(false);
    setInterimText('');
  }

  if (!supported) {
    return (
      <p className="form-hint mt-2">
        Voice assist works best in Google Chrome, Microsoft Edge, or Android browsers.
      </p>
    );
  }

  return (
    <div className="voice-assist-bar">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={`btn btn-sm ${listening ? 'btn-danger voice-pulse' : 'btn-accent'}`}
          onClick={listening ? stopListening : startListening}
          aria-pressed={listening}
        >
          {listening ? <MicOff size={15} /> : <Mic size={15} />}
          <span>{listening ? 'Stop Listening' : label}</span>
        </button>

        <select
          className="form-select voice-lang-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          disabled={listening}
          aria-label="Voice input language"
        >
          {SPEECH_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>{lang.label}</option>
          ))}
        </select>

        {listening && (
          <span className="voice-status-text">
            <Volume2 size={14} />
            Listening… speak clearly
          </span>
        )}
      </div>

      {interimText && (
        <div className="voice-interim-box">
          Hearing: “{interimText}”
        </div>
      )}

      {voiceError && <span className="form-error">{voiceError}</span>}
    </div>
  );
}
