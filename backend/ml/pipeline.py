import re
import unicodedata
from typing import List, Dict, Tuple
from textblob import TextBlob

# A static set of English stopwords to ensure zero runtime internet dependencies
STOPWORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't", "as", "at",
    "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can't", "cannot", "could",
    "couldn't", "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during", "each", "few", "for",
    "from", "further", "had", "hadn't", "has", "hasn't", "have", "haven't", "having", "he", "he'd", "he'll", "he's",
    "her", "here", "here's", "hers", "herself", "him", "himself", "his", "how", "how's", "i", "i'd", "i'll", "i'm",
    "i've", "if", "in", "into", "is", "isn't", "it", "it's", "its", "itself", "let's", "me", "more", "most", "mustn't",
    "my", "myself", "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours",
    "ourselves", "out", "over", "own", "same", "shan't", "she", "she'd", "she'll", "she's", "should", "shouldn't",
    "so", "some", "such", "than", "that", "that's", "the", "their", "theirs", "them", "themselves", "then", "there",
    "there's", "these", "they", "they'd", "they'll", "they're", "they've", "this", "those", "through", "to", "too",
    "under", "until", "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were", "weren't",
    "what", "what's", "when", "when's", "where", "where's", "which", "while", "who", "who's", "whom", "why", "why's",
    "with", "won't", "would", "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your", "yours", "yourself",
    "yourselves"
}

# Basic rule-based lemmatizer mapping for common nouns/verbs to keep dependencies low
COMMON_LEMMAS = {
    "running": "run", "runs": "run", "ran": "run",
    "flying": "fly", "flies": "fly", "flew": "fly",
    "going": "go", "goes": "go", "went": "go",
    "loving": "love", "loves": "love", "loved": "love",
    "hating": "hate", "hates": "hate", "hated": "hate",
    "studying": "study", "studies": "study", "studied": "study",
    "crying": "cry", "cries": "cry", "cried": "cry",
    "happier": "happy", "happiest": "happy",
    "better": "good", "best": "good",
    "worse": "bad", "worst": "bad",
    "sadly": "sad", "sadness": "sad",
    "am": "be", "is": "be", "are": "be", "was": "be", "were": "be"
}

EMOTION_KEYWORDS = {
    "joy": ["happy", "joy", "love", "excited", "glad", "delighted", "awesome", "great", "wonderful", "amazing", "cheerful", "ecstatic"],
    "sadness": ["sad", "unhappy", "cry", "sorrow", "grief", "gloomy", "depressed", "heartbroken", "down", "disappointed", "lonely"],
    "anger": ["angry", "mad", "furious", "annoyed", "irritated", "hate", "rage", "spite", "resent", "pissed", "offended"],
    "fear": ["scared", "afraid", "fear", "anxious", "terrified", "panic", "worry", "dread", "frightened", "nervous"],
    "trust": ["trust", "believe", "agree", "support", "rely", "honest", "loyal", "faithful", "confident", "sure", "certain"],
    "surprise": ["surprise", "shock", "amazed", "astonished", "unexpected", "wow", "startled", "unbelievable"]
}

def clean_text(text: str) -> str:
    """Step 2: Cleaning (URL, emoji, HTML) & Step 3: Normalization"""
    if not text:
        return ""
    
    # 1. Normalize unicode characters (remove accents/decoding anomalies)
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode('utf-8')
    
    # 2. Convert to lowercase
    text = text.lower()
    
    # 3. Remove HTML tags
    text = re.sub(r'<[^>]+>', ' ', text)
    
    # 4. Remove URLs
    text = re.sub(r'https?://\S+|www\.\S+', '', text)
    
    # 5. Remove twitter handles (@user)
    text = re.sub(r'@\w+', '', text)
    
    # 6. Remove excess whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    
    return text

def tokenize(text: str) -> List[str]:
    """Step 4: Tokenization"""
    # Regex split that isolates words, leaving out punctuation
    return re.findall(r'\b\w+\b', text)

def remove_stopwords(tokens: List[str]) -> List[str]:
    """Step 5: Stopword removal"""
    return [t for t in tokens if t not in STOPWORDS]

def lemmatize(tokens: List[str]) -> List[str]:
    """Step 6: Lemmatization (using local morphological mappings)"""
    lemmas = []
    for token in tokens:
        # Check dictionary lemmatizer first
        if token in COMMON_LEMMAS:
            lemmas.append(COMMON_LEMMAS[token])
        # Simple plural stripping
        elif token.endswith("s") and len(token) > 3 and token[:-1] not in STOPWORDS:
            lemmas.append(token[:-1])
        # Simple verb ending stripping
        elif token.endswith("ing") and len(token) > 5:
            lemmas.append(token[:-3])
        else:
            lemmas.append(token)
    return lemmas

def extract_keywords(text: str, top_n: int = 8) -> Dict[str, float]:
    """Step 9: Compute frequency-based keywords and assign confidence weights"""
    cleaned = clean_text(text)
    tokens = tokenize(cleaned)
    meaningful_tokens = remove_stopwords(tokens)
    lemmatized = lemmatize(meaningful_tokens)
    
    freq: Dict[str, int] = {}
    for word in lemmatized:
        if len(word) > 2: # Ignore single/double characters
            freq[word] = freq.get(word, 0) + 1
            
    # Normalize frequencies as weights between 0.0 and 1.0
    if not freq:
        return {}
    
    max_freq = max(freq.values())
    sorted_items = sorted(freq.items(), key=lambda x: x[1], reverse=True)[:top_n]
    
    return {word: round(count / max_freq, 2) for word, count in sorted_items}

def detect_emotion(text: str, polarity: float) -> str:
    """Rule-based mapping based on TextBlob polarity & word matching"""
    text = text.lower()
    scores = {emotion: 0 for emotion in EMOTION_KEYWORDS.keys()}
    
    for emotion, keywords in EMOTION_KEYWORDS.items():
        for keyword in keywords:
            # Add weight for matches
            matches = len(re.findall(rf'\b{keyword}\w*\b', text))
            scores[emotion] += matches
            
    # Sentiment-based boost
    if polarity > 0.3:
        scores["joy"] += 1
        scores["trust"] += 1
    elif polarity < -0.3:
        scores["sadness"] += 1
        scores["anger"] += 1
        
    # Pick highest emotion
    max_emotion = max(scores, key=lambda k: scores[k])
    if scores[max_emotion] == 0:
        # Fallback based on polarity
        if polarity > 0.1:
            return "joy"
        elif polarity < -0.1:
            return "sadness"
        else:
            return "neutral"
            
    return max_emotion

def process_text_pipeline(text: str) -> Tuple[List[str], Dict[str, Any]]:
    """Runs the clean, normalize, tokenize, stopword and lemmatize pipeline.
    Returns:
        (lemmatized_tokens, analysis_metadata)
    """
    cleaned = clean_text(text)
    tokens = tokenize(cleaned)
    filtered = remove_stopwords(tokens)
    lemmatized = lemmatize(filtered)
    
    # Calculate polarity & subjectivity using TextBlob
    blob = TextBlob(text)
    polarity = blob.sentiment.polarity # -1.0 to 1.0
    subjectivity = blob.sentiment.subjectivity # 0.0 to 1.0
    
    emotion = detect_emotion(text, polarity)
    keywords = extract_keywords(text)
    
    metadata = {
        "polarity": polarity,
        "subjectivity": subjectivity,
        "emotion": emotion,
        "keywords": keywords,
        "cleaned_text": cleaned
    }
    
    return lemmatized, metadata
