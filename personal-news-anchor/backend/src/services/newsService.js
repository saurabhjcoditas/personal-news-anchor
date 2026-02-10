/**
 * News Service — Fetch real-time news from NewsAPI
 * Replaces static seeded articles with live news feeds
 */
const axios = require('axios');

const NEWS_API_KEY = process.env.NEWS_API_KEY;
const NEWS_API_BASE = 'https://newsapi.org/v2';

// ─── Fetch news articles from NewsAPI ───
async function fetchNewsArticles(query = '', timeframe = '24h', limit = 20) {
  if (!NEWS_API_KEY || NEWS_API_KEY === 'your-newsapi-key-here') {
    console.warn('⚠️ NEWS_API_KEY not set or using placeholder. Cannot fetch real-time news.');
    console.warn('⚠️ Please set NEWS_API_KEY in your .env file. Get a free key from https://newsapi.org/');
    return fetchFallbackNews(query);
  }

  try {
    // Calculate date range based on timeframe
    const now = new Date();
    const fromDate = new Date(now);
    
    // Parse timeframe more flexibly
    const timeframeLower = timeframe.toLowerCase().trim();
    
    if (timeframeLower.includes('min')) {
      // Extract number from "3 min", "3mins", "3 minutes", etc.
      const match = timeframeLower.match(/(\d+)\s*(?:min|mins|minutes?)/);
      const minutes = match ? parseInt(match[1]) : 60;
      fromDate.setMinutes(fromDate.getMinutes() - minutes);
    } else if (timeframeLower.includes('hour')) {
      const match = timeframeLower.match(/(\d+)\s*(?:hour|hours?|h)/);
      const hours = match ? parseInt(match[1]) : 24;
      fromDate.setHours(fromDate.getHours() - hours);
    } else if (timeframeLower.includes('day')) {
      const match = timeframeLower.match(/(\d+)\s*(?:day|days?|d)/);
      const days = match ? parseInt(match[1]) : 1;
      fromDate.setDate(fromDate.getDate() - days);
    } else {
      // Default to 24 hours
      fromDate.setHours(fromDate.getHours() - 24);
    }

    const fromDateStr = fromDate.toISOString().split('T')[0];

    // Build query parameters
    const params = {
      apiKey: NEWS_API_KEY,
      pageSize: Math.min(limit, 100), // NewsAPI max is 100
      sortBy: 'publishedAt',
      language: 'en',
    };

    // Extract location if mentioned in query
    const location = extractLocation(query);
    
    // If query provided, use everything endpoint; otherwise use top headlines
    let endpoint = `${NEWS_API_BASE}/everything`;
    
    if (query && query.trim()) {
      // Extract keywords from query
      const keywords = extractKeywords(query);
      
      // Build search query - prioritize location-specific terms
      let searchQuery = '';
      
      if (location) {
        // For location-specific queries, build a more targeted search
        console.log(`📍 Location detected: ${location.name} (${location.code})`);
        
        // Special handling for India stock market
        if (location.name === 'india' && (query.toLowerCase().includes('stock') || query.toLowerCase().includes('market'))) {
          // Use India-specific stock market terms
          searchQuery = `(India stock market OR BSE OR NSE OR Sensex OR Nifty OR Indian stocks OR Indian market) AND (${keywords.filter(k => k !== 'india').join(' OR ') || 'investment'})`;
        } else {
          // General location-specific query
          searchQuery = `${keywords.filter(k => k !== location.name).join(' OR ')} AND ${location.name}`;
        }
      } else {
        // No location specified, use keywords as-is
        searchQuery = keywords.join(' OR ');
      }
      
      // Fallback if searchQuery is empty
      if (!searchQuery.trim()) {
        searchQuery = keywords.join(' OR ') || 'news';
      }
      
      params.q = searchQuery;
      params.from = fromDateStr;
      
      console.log(`🔍 NewsAPI search query: "${params.q}"`);
    } else {
      // Use top headlines if no specific query
      endpoint = `${NEWS_API_BASE}/top-headlines`;
      params.country = location?.code || 'us'; // Use detected location or default to US
    }

    console.log(`📰 Fetching news from NewsAPI: ${endpoint}`, params);

    const response = await axios.get(endpoint, { params });

    if (response.data.status === 'ok' && response.data.articles) {
      const articles = response.data.articles
        .filter(article => article.title && article.content && article.title !== '[Removed]')
        .slice(0, limit)
        .map((article, index) => ({
          title: article.title,
          content: article.content || article.description || article.title,
          source: article.source?.name || 'Unknown',
          category: categorizeArticle(article, query),
          published_at: new Date(article.publishedAt || new Date()),
          url: article.url,
          image_url: article.urlToImage,
        }));

      console.log(`✅ Fetched ${articles.length} articles from NewsAPI`);
      if (articles.length > 0) {
        console.log(`📰 Sample articles: ${articles.slice(0, 3).map(a => a.title).join(' | ')}`);
      }
      return articles;
    } else {
      console.error('❌ NewsAPI error:', response.data);
      if (response.data.message) {
        console.error(`❌ NewsAPI message: ${response.data.message}`);
      }
      return fetchFallbackNews(query);
    }
  } catch (error) {
    console.error('❌ NewsAPI fetch failed:', error.message);
    return fetchFallbackNews(query);
  }
}

// ─── Extract keywords from user query ───
function extractKeywords(query) {
  // Remove common words and extract meaningful terms
  const stopWords = ['give', 'me', 'news', 'related', 'to', 'about', 'and', 'the', 'a', 'an', 'timeframe', 'should', 'be', 'mins', 'minutes', 'hours', 'min', 'of'];
  
  // Preserve location names and important terms (case-insensitive matching)
  const locationNames = ['india', 'china', 'usa', 'united states', 'uk', 'united kingdom', 'japan', 'germany', 'france', 'canada', 'australia', 'brazil', 'russia'];
  
  const words = query.toLowerCase()
    .split(/[\s,]+/)
    .filter(word => {
      const cleanWord = word.replace(/[.,!?]/g, ''); // Remove punctuation
      return cleanWord.length > 2 && 
             !stopWords.includes(cleanWord) &&
             (cleanWord.length >= 3 || locationNames.includes(cleanWord));
    });
  
  // If no keywords found, return default
  return words.length > 0 ? words : ['news'];
}

// ─── Extract location from query ───
function extractLocation(query) {
  const queryLower = query.toLowerCase();
  const locations = {
    'india': 'in',
    'china': 'cn',
    'usa': 'us',
    'united states': 'us',
    'uk': 'gb',
    'united kingdom': 'gb',
    'japan': 'jp',
    'germany': 'de',
    'france': 'fr',
    'canada': 'ca',
    'australia': 'au',
    'brazil': 'br',
    'russia': 'ru',
  };
  
  for (const [name, code] of Object.entries(locations)) {
    if (queryLower.includes(name)) {
      return { name, code };
    }
  }
  
  return null;
}

// ─── Categorize article based on content and query ───
function categorizeArticle(article, query = '') {
  const title = (article.title || '').toLowerCase();
  const content = (article.content || article.description || '').toLowerCase();
  const text = `${title} ${content}`;
  const queryLower = query.toLowerCase();

  // Investment/Finance categories
  if (text.includes('stock') || text.includes('market') || text.includes('trading') || queryLower.includes('stock')) {
    return 'stocks';
  }
  if (text.includes('crypto') || text.includes('bitcoin') || text.includes('blockchain') || queryLower.includes('crypto')) {
    return 'cryptocurrency';
  }
  if (text.includes('real estate') || text.includes('housing') || text.includes('property') || queryLower.includes('real estate')) {
    return 'real-estate';
  }
  if (text.includes('investment') || text.includes('investor') || text.includes('portfolio') || queryLower.includes('investment')) {
    return 'investment';
  }
  if (text.includes('finance') || text.includes('financial') || text.includes('bank') || queryLower.includes('finance')) {
    return 'finance';
  }
  if (text.includes('economy') || text.includes('economic') || text.includes('gdp') || queryLower.includes('economy')) {
    return 'economy';
  }
  if (text.includes('gold') || text.includes('precious metal') || queryLower.includes('gold')) {
    return 'investment'; // Gold is an investment
  }
  if (text.includes('budget') || text.includes('saving') || text.includes('retirement') || queryLower.includes('personal finance')) {
    return 'personal-finance';
  }

  // Other categories
  if (text.includes('tech') || text.includes('ai') || text.includes('software') || text.includes('digital')) {
    return 'technology';
  }
  if (text.includes('health') || text.includes('medical') || text.includes('disease') || text.includes('vaccine')) {
    return 'health';
  }
  if (text.includes('sport') || text.includes('game') || text.includes('player')) {
    return 'sports';
  }
  if (text.includes('politic') || text.includes('election') || text.includes('government')) {
    return 'politics';
  }
  if (text.includes('climate') || text.includes('environment') || text.includes('carbon')) {
    return 'environment';
  }
  if (text.includes('science') || text.includes('research') || text.includes('study')) {
    return 'science';
  }

  return 'general';
}

// ─── Fallback news source (RSS or mock) ───
async function fetchFallbackNews(query) {
  console.log('📰 Using fallback news source...');
  
  // For now, return empty array - user should set NEWS_API_KEY
  // In production, you could integrate RSS feeds or other free APIs
  return [];
}

module.exports = {
  fetchNewsArticles,
  extractKeywords,
  extractLocation,
  categorizeArticle,
};

