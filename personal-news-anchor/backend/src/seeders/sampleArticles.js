/**
 * Sample Articles Seeder — Populates DB with realistic news articles
 * Run: npm run seed
 */
require('dotenv').config();
const { sequelize, Article, User, UserPreference } = require('../models');

const SAMPLE_ARTICLES = [
  {
    title: 'AI Breakthrough: New Language Model Achieves Human-Level Reasoning',
    content: `Researchers at a leading AI lab have unveiled a new language model that demonstrates unprecedented reasoning capabilities. The model, trained on a diverse dataset spanning scientific papers, legal documents, and creative writing, can solve complex multi-step problems that previously required human expertise. Early benchmarks show the model outperforming existing systems by 15% on standardized reasoning tests. Industry experts suggest this could accelerate adoption of AI in healthcare diagnostics, legal analysis, and scientific research. The development has also raised discussions about AI safety and the need for robust evaluation frameworks.`,
    category: 'technology',
    source: 'TechWire',
  },
  {
    title: 'Global Climate Summit Reaches Historic Agreement on Carbon Emissions',
    content: `World leaders gathered at the annual Global Climate Summit have reached a landmark agreement to reduce carbon emissions by 50% by 2035. The agreement, signed by 195 nations, includes binding commitments for industrial nations to transition to renewable energy sources and establish a $100 billion green technology fund for developing countries. Environmental groups have cautiously praised the deal, while some critics argue the targets don't go far enough. The agreement also introduces a new carbon credit trading mechanism designed to incentivize rapid decarbonization across heavy industry sectors.`,
    category: 'world',
    source: 'Global News Network',
  },
  {
    title: 'Stock Markets Rally as Federal Reserve Signals Rate Pause',
    content: `Major stock indices surged to new highs today after the Federal Reserve indicated it would pause interest rate increases for the foreseeable future. The S&P 500 climbed 2.3%, while the tech-heavy Nasdaq gained 3.1%. The Fed cited cooling inflation and stable employment figures as reasons for the pause. Analysts predict this could spark a new wave of corporate investment and IPO activity. Bond yields fell sharply on the news, and the dollar weakened against major currencies. Small-cap stocks led the rally, suggesting broad-based market optimism.`,
    category: 'stocks',
    source: 'Financial Times Daily',
  },
  {
    title: 'Revolutionary mRNA Vaccine Shows Promise Against Multiple Cancer Types',
    content: `A clinical trial for a new mRNA-based cancer vaccine has shown remarkable results across multiple cancer types. The Phase 2 trial, involving 400 patients with melanoma, lung cancer, and pancreatic cancer, demonstrated a 60% reduction in tumor recurrence when combined with standard immunotherapy. The vaccine works by training the immune system to recognize tumor-specific proteins. Researchers say this personalized approach could transform cancer treatment, potentially replacing some chemotherapy regimens. The pharmaceutical company plans to begin Phase 3 trials next quarter, with potential FDA approval expected within two years.`,
    category: 'health',
    source: 'Medical Science Today',
  },
  {
    title: 'SpaceX Successfully Tests Next-Generation Starship for Mars Mission',
    content: `SpaceX has completed a successful full-duration test of its next-generation Starship vehicle, bringing humanity one step closer to Mars. The test flight reached orbital velocity and successfully demonstrated the new heat shield technology required for Mars atmospheric entry. CEO Elon Musk announced that the first uncrewed Mars cargo mission is now targeted for 2028, two years ahead of the original schedule. The Starship's improved Raptor 3 engines delivered 20% more thrust than previous versions. NASA has also expressed interest in using the Starship platform for future lunar surface missions as part of the Artemis program.`,
    category: 'science',
    source: 'Space & Exploration Weekly',
  },
  {
    title: 'Major Cybersecurity Breach Affects 50 Million Users Worldwide',
    content: `A sophisticated cybersecurity attack has compromised the personal data of approximately 50 million users across a major social media platform. The breach, discovered by security researchers, exploited a zero-day vulnerability in the platform's authentication system. Stolen data includes email addresses, phone numbers, and encrypted passwords. The company has forced password resets for all affected accounts and is working with law enforcement. Cybersecurity experts warn this incident highlights the growing sophistication of state-sponsored hacking groups and the need for stronger multi-factor authentication standards.`,
    category: 'technology',
    source: 'CyberSec News',
  },
  {
    title: 'Olympic Committee Announces New Sports for 2032 Games',
    content: `The International Olympic Committee has officially approved five new sports for the 2032 Summer Games, including esports, cricket, flag football, lacrosse, and squash. The decision reflects the IOC's strategy to attract younger audiences and expand global participation. Esports will debut as a medal event, featuring competitive titles selected through a rigorous evaluation process. Cricket's inclusion is expected to significantly boost viewership in South Asia. The announcement has been met with enthusiasm from sports federations worldwide, though some traditionalists have expressed concerns about the growing size of the Olympic program.`,
    category: 'sports',
    source: 'Sports Global',
  },
  {
    title: 'Breakthrough in Quantum Computing Achieves Error Correction Milestone',
    content: `Scientists at a leading quantum computing laboratory have achieved a critical milestone in quantum error correction, demonstrating a logical qubit that maintains coherence 10 times longer than previous records. This breakthrough addresses one of the biggest obstacles to practical quantum computing. The team used a novel approach combining surface codes with real-time error detection, running on a 72-qubit processor. Industry analysts suggest this could accelerate the timeline for quantum advantage in drug discovery, cryptography, and optimization problems by several years. Major tech companies have already expressed interest in licensing the technology.`,
    category: 'science',
    source: 'Quantum Computing Review',
  },
  {
    title: 'Housing Market Shows Signs of Cooling as Mortgage Rates Stabilize',
    content: `The national housing market is showing signs of moderation as mortgage rates stabilize around 6.5%. Home sales declined 8% month-over-month, while new listings increased by 12%, giving buyers more options. Median home prices remain elevated but have stopped their rapid ascent, rising only 1.2% year-over-year compared to the 15% gains seen two years ago. Real estate economists predict a gradual shift toward a more balanced market through the end of the year. First-time buyers are particularly benefiting from new down payment assistance programs introduced by several states.`,
    category: 'real-estate',
    source: 'Real Estate Journal',
  },
  {
    title: 'Electric Vehicle Sales Surpass Gasoline Cars in Europe for First Time',
    content: `In a historic shift, electric vehicle sales in Europe have surpassed traditional gasoline-powered cars for the first time. EVs accounted for 38% of new car registrations last month, compared to 35% for pure gasoline vehicles. The milestone was driven by new affordable EV models from both European and Chinese manufacturers, along with expanded charging infrastructure. Government incentives and stricter emission standards have also played a significant role. Industry experts predict that by 2028, EVs will account for more than 60% of all new car sales in the European market.`,
    category: 'technology',
    source: 'Auto Industry Report',
  },
  {
    title: 'Bitcoin Surges Past $100,000 as Institutional Adoption Accelerates',
    content: `Bitcoin reached a new all-time high of $102,500 today as major institutional investors continue to pour capital into cryptocurrency markets. The rally was fueled by announcements from three Fortune 500 companies adding Bitcoin to their corporate treasuries, along with regulatory clarity from several countries. Ethereum and other major altcoins also saw significant gains, with the total cryptocurrency market capitalization exceeding $4 trillion for the first time. Analysts attribute the surge to growing acceptance of digital assets as a legitimate asset class and increasing demand from pension funds and endowments.`,
    category: 'cryptocurrency',
    source: 'Crypto Market Watch',
  },
  {
    title: 'Investment Funds See Record Inflows as Investors Seek Diversification',
    content: `Global investment funds experienced their largest monthly inflows in history, with over $500 billion flowing into diversified portfolios last month. The surge was driven by retail investors seeking to protect their wealth against inflation and institutional investors rebalancing their asset allocations. Index funds and ETFs captured the majority of new investments, while actively managed funds also saw strong growth. Financial advisors report increased interest in sustainable investing and ESG-focused portfolios. The trend reflects growing financial literacy and the democratization of investment opportunities through low-cost platforms.`,
    category: 'investment',
    source: 'Investment Weekly',
  },
  {
    title: 'Federal Reserve Announces New Personal Finance Education Initiative',
    content: `The Federal Reserve has launched a comprehensive personal finance education program aimed at improving financial literacy among Americans. The initiative includes free online courses covering budgeting, saving, investing basics, and retirement planning. The program will be rolled out in partnership with community colleges and financial institutions nationwide. Studies show that improved financial literacy correlates with better retirement outcomes and reduced debt levels. The Fed hopes to reach 10 million Americans over the next three years through this program.`,
    category: 'personal-finance',
    source: 'Financial Education Today',
  },
  {
    title: 'Major Banks Report Strong Quarterly Earnings Amid Economic Recovery',
    content: `The nation's largest banks reported robust quarterly earnings, with profits up 15% year-over-year. The strong performance was driven by increased lending activity, higher interest margins, and reduced loan loss provisions. Investment banking divisions also saw record fees from M&A activity and IPO underwriting. Bank executives expressed optimism about the economic outlook, citing strong consumer spending and business investment. However, they also noted concerns about potential credit risks if interest rates continue to rise.`,
    category: 'finance',
    source: 'Banking & Finance Daily',
  },
  {
    title: 'Global Economy Shows Resilience Despite Geopolitical Tensions',
    content: `The International Monetary Fund upgraded its global growth forecast for 2024, citing stronger-than-expected economic resilience in major economies. The IMF now projects 3.2% global GDP growth, up from its previous 2.9% estimate. The upgrade reflects robust consumer spending in the United States, strong manufacturing output in Europe, and accelerating growth in emerging markets. However, the report also warns of risks from trade tensions, energy price volatility, and potential financial market disruptions. Central banks worldwide are carefully balancing inflation control with economic growth objectives.`,
    category: 'economy',
    source: 'Global Economic Review',
  },
  {
    title: 'Commercial Real Estate Investment Reaches Pre-Pandemic Levels',
    content: `Commercial real estate investment activity has fully recovered to pre-pandemic levels, with $180 billion in transactions completed in the first quarter. Office buildings, retail spaces, and industrial properties are all seeing strong demand from investors. The recovery is being driven by low vacancy rates, rising rental income, and attractive yields compared to other asset classes. Real estate investment trusts (REITs) have outperformed the broader stock market this year, with total returns exceeding 12%. Analysts predict continued strength in the sector as businesses expand and e-commerce drives demand for warehouse and distribution centers.`,
    category: 'real-estate',
    source: 'Commercial Real Estate News',
  },
  {
    title: 'Retirement Savings Crisis: Study Shows Americans Falling Behind',
    content: `A new study reveals that 60% of Americans are not on track to meet their retirement savings goals. The research, conducted by a leading financial planning organization, found that the average worker has only saved $65,000 for retirement, far short of the recommended $1.2 million target. The study attributes the shortfall to rising living costs, stagnant wages, and lack of access to employer-sponsored retirement plans. Financial advisors are urging younger workers to start saving earlier and take advantage of employer matching contributions. The findings have sparked calls for policy changes to expand retirement savings options.`,
    category: 'personal-finance',
    source: 'Retirement Planning Journal',
  },
];

async function seed() {
  try {
    console.log('🌱 Syncing database...');
    await sequelize.sync({ force: true });

    console.log('📰 Seeding sample articles...');
    await Article.bulkCreate(SAMPLE_ARTICLES);

    console.log('👤 Creating demo user...');
    const user = await User.create({
      name: 'Demo User',
      email: 'demo@newsanchor.ai',
    });

    console.log('⚙️  Setting user preferences...');
    await UserPreference.bulkCreate([
      { user_id: user.id, category: 'technology', weight: 1.0 },
      { user_id: user.id, category: 'science', weight: 0.9 },
      { user_id: user.id, category: 'business', weight: 0.7 },
      { user_id: user.id, category: 'health', weight: 0.6 },
      { user_id: user.id, category: 'world', weight: 0.5 },
    ]);

    console.log('✅ Seed complete! Demo user ID:', user.id);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();




