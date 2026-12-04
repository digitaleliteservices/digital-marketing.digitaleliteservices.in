import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Bot,
  RotateCcw,
  AlertCircle,
  RefreshCw,
  Sparkles,
  ArrowUpRight,
  User,
  Mail,
  Phone,
  ShieldCheck,
  ChevronRight,
  Pencil,
  BarChart3,
  Search,
  TrendingUp,
  MessageSquare,
  Code2,
  HelpCircle,
  Clock,
  MapPin,
  Zap,
  Target,
  Layers,
  FileText,
  PenTool,
  PhoneCall,
  Hospital,
  House,
  Building2,
  GraduationCap,
  Gem,
  ShoppingBag,
  Globe,
  Handshake,
  UtensilsCrossed,
  Users,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { sendChatbotMessage, submitLeadEnquiry } from '../services/api';
import DESLogo from '../assets/images/des_logo.png';

const STORAGE_MESSAGES_KEY = 'des_chatbot_messages';
const STORAGE_RESPONSE_ID_KEY = 'des_chatbot_response_id';
const STORAGE_LEAD_KEY = 'des_chatbot_lead';
const STORAGE_QUALIFICATION_KEY = 'des_chatbot_qualification';
const STORAGE_LEAD_SENT_KEY = 'des_chatbot_lead_sent';

const INITIAL_QUALIFICATION = {
  step: 'service',
  serviceId: null,
  service: null,
  businessType: null,
  location: null,
  budget: null,
};

const SERVICE_BRIEF_LABELS = {
  'Digital Marketing': 'Complete Digital Marketing',
  SEO: 'SEO (Search Engine Optimization)',
  'Paid Ads': 'Paid Ads (Google & Meta)',
  'Social Media': 'Social Media Marketing',
  Website: 'Website Design & Development',
};

const SERVICE_INTRO_MESSAGES = {
  'digital-marketing':
    'Great choice. One team for SEO, ads, social media and content, all working together.',
  seo: 'Smart pick. SEO brings you customers who are already searching for what you sell.',
  'paid-ads':
    'Great choice. Ads can start bringing enquiries within the first few weeks.',
  'social-media':
    'Nice. Regular, good-looking content builds trust before a customer even calls you.',
  website:
    'Perfect. A fast, mobile-first website turns your visitors into enquiries.',
};

const SUB_SERVICE_STEPS = {
  seo: {
    question: 'Which kind of SEO do you need?',
    notSureAck:
      "No problem — we'll help recommend the right SEO approach for your goals.",
    placeholder: 'Type the kind of SEO you need...',
    options: [
      {
        id: 'complete-seo',
        label: 'Complete SEO',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'ai-seo',
        label: 'AI SEO (ChatGPT, Gemini)',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'reputation-management',
        label: 'Reputation Management',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'seo-not-sure',
        label: 'Not sure',
        stepType: 'subservice',
        variant: 'pill',
      },
    ],
  },
  'paid-ads': {
    question: 'Where would you like to run ads?',
    notSureAck:
      "No problem — we'll help recommend the right ad platforms for your goals.",
    placeholder: 'Type where you would like to run ads...',
    options: [
      {
        id: 'google-ads',
        label: 'Google Ads',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'meta-ads',
        label: 'Meta Ads (Instagram, Facebook)',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'both-google-meta',
        label: 'Both Google + Meta',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'ads-not-sure',
        label: 'Not sure',
        stepType: 'subservice',
        variant: 'pill',
      },
    ],
  },
  'social-media': {
    question: 'What would you like help with?',
    notSureAck:
      "No problem — we'll help recommend the right social media approach for your goals.",
    placeholder: 'Type what you would like help with...',
    options: [
      {
        id: 'social-media-management',
        label: 'Social Media Management',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'content-creation-shoots',
        label: 'Content Creation & Shoots',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'personal-branding',
        label: 'Personal Branding',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'social-not-sure',
        label: 'Not sure',
        stepType: 'subservice',
        variant: 'pill',
      },
    ],
  },
  website: {
    question: 'What kind of website do you need?',
    notSureAck:
      "No problem — we'll help recommend the right website type for your goals.",
    placeholder: 'Type the kind of website you need...',
    options: [
      {
        id: 'static-website',
        label: 'Static Website',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'dynamic-website',
        label: 'Dynamic Website (WordPress / CMS)',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'ecommerce-website',
        label: 'E-commerce Website',
        stepType: 'subservice',
        variant: 'pill',
      },
      {
        id: 'website-not-sure',
        label: 'Not sure',
        stepType: 'subservice',
        variant: 'pill',
      },
    ],
  },
};

const INITIAL_TOPIC_OPTIONS = [
  {
    id: 'digital-marketing',
    label: 'Digital Marketing',
    stepType: 'service',
    iconKey: 'chart',
  },
  {
    id: 'seo',
    label: 'SEO',
    stepType: 'service',
    iconKey: 'search',
  },
  {
    id: 'paid-ads',
    label: 'Paid Ads',
    stepType: 'service',
    iconKey: 'trend',
  },
  {
    id: 'social-media',
    label: 'Social Media',
    stepType: 'service',
    iconKey: 'social',
  },
  {
    id: 'website',
    label: 'Website',
    stepType: 'service',
    iconKey: 'code',
  },
  {
    id: 'custom-question',
    label: 'I have a question',
    isCustomQuestion: true,
    iconKey: 'help',
  },
];

const BUSINESS_TYPE_OPTIONS = [
  {
    id: 'healthcare-clinic',
    label: 'Healthcare / Clinic',
    stepType: 'business',
    iconKey: 'hospital',
  },
  {
    id: 'real-estate',
    label: 'Real Estate',
    stepType: 'business',
    iconKey: 'house',
  },
  {
    id: 'construction-interiors',
    label: 'Construction & Interiors',
    stepType: 'business',
    iconKey: 'building',
  },
  {
    id: 'education',
    label: 'Education',
    stepType: 'business',
    iconKey: 'education',
  },
  {
    id: 'retail-jewellery',
    label: 'Retail / Jewellery',
    stepType: 'business',
    iconKey: 'gem',
  },
  {
    id: 'ecommerce',
    label: 'E-commerce',
    stepType: 'business',
    iconKey: 'bag',
  },
  {
    id: 'b2b-corporate',
    label: 'B2B / Corporate',
    stepType: 'business',
    iconKey: 'handshake',
  },
  {
    id: 'restaurant-hotel',
    label: 'Restaurant / Hotel',
    stepType: 'business',
    iconKey: 'restaurant',
  },
  {
    id: 'professional-services',
    label: 'Professional Services',
    stepType: 'business',
    iconKey: 'users',
  },
  {
    id: 'other-business',
    label: 'Other',
    stepType: 'business',
    iconKey: 'globe',
  },
];

const LOCATION_OPTIONS = [
  {
    id: 'bangalore',
    label: 'Bangalore',
    stepType: 'location',
    iconKey: 'map',
  },
  {
    id: 'outside-bangalore',
    label: 'Outside Bangalore',
    stepType: 'location',
    iconKey: 'globe',
  },
];

const BUDGET_OPTIONS = [
  {
    id: 'budget-25-50',
    label: '₹25k – ₹50k',
    stepType: 'budget',
    variant: 'pill',
  },
  {
    id: 'budget-50-1l',
    label: '₹50k – ₹1 Lakh',
    stepType: 'budget',
    variant: 'pill',
  },
  {
    id: 'budget-1l-plus',
    label: '₹1 Lakh+',
    stepType: 'budget',
    variant: 'pill',
  },
  {
    id: 'budget-not-sure',
    label: 'Not sure',
    stepType: 'budget',
    variant: 'pill',
  },
];

const FAQ_ANSWERS = {
  'faq-cost':
    "Every business is different, so we start with a free audit and then share a clear scope and a fixed monthly investment, with no hidden charges. You can start with one service and add more whenever you're ready. GST (18%) is added on top.",
  'faq-audit':
    'We review your website, Google presence, social media and ads, then show you what is holding back your enquiries and what to fix first. It is free and there is no obligation.',
  'faq-results':
    'Google and Meta ads can bring enquiries within the first few weeks. SEO and AI search usually take 3 to 6 months to grow steadily, and the results keep building after that. You see the progress every month in one simple report.',
  'faq-contract':
    "Monthly services run for a minimum of 3 months, because good marketing needs a little time to learn and improve. After that you continue month to month, and you can stop with 30 days' email notice.",
  'faq-ad-budget':
    'You pay Google and Meta directly from your own ad accounts, so every rupee of ad spend stays visible to you. Our management fee is separate and fixed, and your ad accounts always stay in your name.',
  'faq-outside-bangalore':
    'Yes. Our office is in Sahakar Nagar, Bangalore, but we work with brands across India and in 3+ countries. We meet online, share reports by email and WhatsApp, and stay just as reachable as we are for local clients.',
};

const POPULAR_FAQ_OPTIONS = [
  {
    id: 'faq-cost',
    label: 'How much do your services cost?',
    stepType: 'faq',
    variant: 'pill',
  },
  {
    id: 'faq-audit',
    label: 'What is the free audit?',
    stepType: 'faq',
    variant: 'pill',
  },
  {
    id: 'faq-results',
    label: 'How soon will I see results?',
    stepType: 'faq',
    variant: 'pill',
  },
  {
    id: 'faq-contract',
    label: 'Is there a minimum contract?',
    stepType: 'faq',
    variant: 'pill',
  },
  {
    id: 'faq-ad-budget',
    label: 'Who pays the ad budget?',
    stepType: 'faq',
    variant: 'pill',
  },
  {
    id: 'faq-outside-bangalore',
    label: 'Do you work with businesses outside Bangalore?',
    stepType: 'faq',
    variant: 'pill',
  },
];

const FAQ_FOLLOWUP_ACTIONS = [
  {
    id: 'action-free-audit',
    label: 'Get my free audit',
    stepType: 'action',
    variant: 'primary-pill',
  },
  {
    id: 'action-ask-another',
    label: 'Ask another question',
    stepType: 'action',
    variant: 'pill',
  },
];

const OPTION_ICONS = {
  chart: BarChart3,
  search: Search,
  trend: TrendingUp,
  social: MessageSquare,
  code: Code2,
  help: HelpCircle,
  clock: Clock,
  map: MapPin,
  sparkles: Sparkles,
  zap: Zap,
  target: Target,
  layers: Layers,
  shield: ShieldCheck,
  file: FileText,
  pen: PenTool,
  phone: PhoneCall,
  hospital: Hospital,
  house: House,
  building: Building2,
  education: GraduationCap,
  gem: Gem,
  bag: ShoppingBag,
  globe: Globe,
  handshake: Handshake,
  restaurant: UtensilsCrossed,
  users: Users,
};

const LEAD_FORM_FIELDS = [
  {
    key: 'name',
    label: 'Full Name',
    type: 'text',
    placeholder: 'e.g. Rahul Sharma',
    icon: User,
  },
  {
    key: 'email',
    label: 'Email Address',
    type: 'email',
    placeholder: 'e.g. rahul@company.com',
    icon: Mail,
  },
  {
    key: 'phone',
    label: 'Phone / WhatsApp Number',
    type: 'tel',
    placeholder: 'e.g. +91 98765 43210',
    icon: Phone,
  },
];

const TOPIC_OPTION_RULES = [
  {
    keywords: ['seo', 'organic', 'keyword', 'rank', 'ranking', 'search engine', 'backlink', 'traffic'],
    options: [
      {
        label: 'SEO Timeline',
        prompt: 'How long does SEO take to show measurable results?',
        iconKey: 'clock',
      },
      {
        label: 'SEO Audit',
        prompt: 'What is included in your Technical & On-Page SEO audit?',
        iconKey: 'search',
      },
      {
        label: 'Local SEO',
        prompt: 'How do you combine Local SEO with Google Maps ranking?',
        iconKey: 'map',
      },
      {
        label: 'SEO Proposal',
        prompt: 'How can I get a custom SEO growth proposal and quote?',
        iconKey: 'sparkles',
      },
    ],
  },
  {
    keywords: ['ppc', 'google ads', 'meta ads', 'paid', 'ad spend', 'roas', 'cpc', 'ads', 'campaign'],
    options: [
      {
        label: 'Ad Budget',
        prompt: 'How do you calculate the recommended Google Ads & PPC budget?',
        iconKey: 'chart',
      },
      {
        label: 'Lead Speed',
        prompt: 'How quickly do Google Ads & PPC campaigns start bringing leads?',
        iconKey: 'zap',
      },
      {
        label: 'Google vs Meta',
        prompt: 'Google Ads vs Meta Ads — which fits my business best?',
        iconKey: 'target',
      },
      {
        label: 'PPC Estimate',
        prompt: 'Can I get a custom PPC campaign strategy and estimate?',
        iconKey: 'sparkles',
      },
    ],
  },
  {
    keywords: ['social', 'instagram', 'facebook', 'reels', 'linkedin', 'youtube', 'followers', 'engagement'],
    options: [
      {
        label: 'Social Packages',
        prompt: 'What is included in your monthly Social Media packages?',
        iconKey: 'layers',
      },
      {
        label: 'Reels & Video',
        prompt: 'Do you handle Reels, video production, and ad creatives?',
        iconKey: 'pen',
      },
      {
        label: 'Social Leads',
        prompt: 'How do you turn social media reach into qualified leads?',
        iconKey: 'trend',
      },
      {
        label: 'Plan Campaign',
        prompt: 'How do we plan a social media campaign for my brand?',
        iconKey: 'sparkles',
      },
    ],
  },
  {
    keywords: ['website', 'web design', 'development', 'landing page', 'ui', 'ux', 'conversion', 'redesign', 'speed'],
    options: [
      {
        label: 'Build Timeline',
        prompt: 'How long does a website or landing page take to launch?',
        iconKey: 'clock',
      },
      {
        label: 'Landing Pages',
        prompt: 'What makes your landing pages high-converting?',
        iconKey: 'trend',
      },
      {
        label: 'SEO & Speed',
        prompt: 'Are your websites SEO-ready and mobile-fast?',
        iconKey: 'zap',
      },
      {
        label: 'Website Quote',
        prompt: 'How can I request a website design & development quote?',
        iconKey: 'code',
      },
    ],
  },
  {
    keywords: ['local', 'map', 'maps', 'gbp', 'google business', 'bangalore', 'bengaluru', 'sahakar', 'nearby'],
    options: [
      {
        label: 'Maps 3-Pack',
        prompt: 'How do you rank businesses in the Google Maps 3-Pack?',
        iconKey: 'map',
      },
      {
        label: 'GBP Setup',
        prompt: 'What is included in Google Business Profile optimization?',
        iconKey: 'search',
      },
      {
        label: 'Meet in Person',
        prompt: 'Can we meet at your Sahakar Nagar, Bangalore office?',
        iconKey: 'phone',
      },
      {
        label: 'Local Audit',
        prompt: 'How do I book a local SEO visibility audit?',
        iconKey: 'sparkles',
      },
    ],
  },
  {
    keywords: ['price', 'pricing', 'cost', 'budget', 'package', 'packages', 'quote', 'retainer', 'contract', 'fee'],
    options: [
      {
        label: 'No Lock-In',
        prompt: 'Are there any long-term lock-in contracts or retainers?',
        iconKey: 'shield',
      },
      {
        label: 'Single Service',
        prompt: 'Can I hire you for a single service like SEO or PPC first?',
        iconKey: 'layers',
      },
      {
        label: 'ROI Tracking',
        prompt: 'How do you report ROI, phone calls, and lead conversions?',
        iconKey: 'chart',
      },
      {
        label: 'Book Call',
        prompt: 'How do I schedule a free strategy & pricing consultation?',
        iconKey: 'phone',
      },
    ],
  },
  {
    keywords: ['content', 'blog', 'copy', 'copywriting', 'article', 'newsletter', 'email marketing'],
    options: [
      {
        label: 'Content Leads',
        prompt: 'How does content marketing generate inbound leads?',
        iconKey: 'trend',
      },
      {
        label: 'Formats',
        prompt: 'What content formats do you produce for clients?',
        iconKey: 'file',
      },
      {
        label: 'Content + SEO',
        prompt: 'How do content marketing and SEO work together?',
        iconKey: 'search',
      },
      {
        label: 'Content Plan',
        prompt: 'How can I request a tailored content marketing plan?',
        iconKey: 'sparkles',
      },
    ],
  },
  {
    keywords: ['reputation', 'orm', 'review', 'reviews', 'rating', 'brand image', 'feedback'],
    options: [
      {
        label: '5-Star Reviews',
        prompt: 'How do you help generate more genuine Google reviews?',
        iconKey: 'sparkles',
      },
      {
        label: 'Feedback Care',
        prompt: 'How do you handle negative online feedback?',
        iconKey: 'shield',
      },
      {
        label: 'Monitoring',
        prompt: 'Do you monitor brand mentions continuously?',
        iconKey: 'search',
      },
      {
        label: 'ORM Strategy',
        prompt: 'Tell me about your Online Reputation Management services.',
        iconKey: 'phone',
      },
    ],
  },
  {
    keywords: ['graphic', 'design', 'logo', 'branding', 'brochure', 'creative', 'banner', 'pitch'],
    options: [
      {
        label: 'Design Scope',
        prompt: 'What graphic design deliverables do you cover?',
        iconKey: 'pen',
      },
      {
        label: 'Turnaround',
        prompt: 'What is the turnaround time for design creatives?',
        iconKey: 'clock',
      },
      {
        label: 'Ad Creatives',
        prompt: 'Can you design ad creatives for Meta and Google Ads?',
        iconKey: 'layers',
      },
      {
        label: 'Design Quote',
        prompt: 'How can I request a branding & graphic design quote?',
        iconKey: 'sparkles',
      },
    ],
  },
  {
    keywords: ['digital marketing', 'marketing', 'growth', 'consultation', 'audit', 'contact', 'call', 'meet', 'strategy', 'proposal'],
    options: [
      {
        label: 'SEO',
        prompt: 'Tell me about your SEO services and search growth.',
        iconKey: 'search',
      },
      {
        label: 'Paid Ads',
        prompt: 'Tell me about your Google Ads and Meta Paid Ads services.',
        iconKey: 'trend',
      },
      {
        label: 'ROI & Reporting',
        prompt: 'How do you measure leads, calls, and campaign ROI?',
        iconKey: 'chart',
      },
      {
        label: 'Free Audit',
        prompt: 'What happens during the free strategy consultation?',
        iconKey: 'phone',
      },
    ],
  },
];

const FALLBACK_FOLLOWUP_OPTIONS = [
  {
    label: 'All Services',
    prompt: 'Tell me about your full-funnel digital marketing services.',
    iconKey: 'layers',
  },
  {
    label: 'ROI & Tracking',
    prompt: 'How do you measure leads, calls, and ROI?',
    iconKey: 'chart',
  },
  {
    label: 'Single Service',
    prompt: 'Can I start with a single service like SEO or PPC?',
    iconKey: 'target',
  },
  {
    label: 'Free Audit',
    prompt: 'How do I book a free strategy audit?',
    iconKey: 'phone',
  },
];

const createWelcomeMessage = (visitorName = '') => {
  const firstName = (visitorName || '').trim().split(/\s+/)[0];
  const greeting = firstName ? `Nice to meet you, ${firstName}!` : 'Nice to meet you!';
  return {
    id: 'welcome',
    role: 'assistant',
    text: `${greeting} What would you like help with today?`,
    options: INITIAL_TOPIC_OPTIONS,
    timestamp: new Date().toISOString(),
  };
};

function normalizeOptionItem(opt) {
  if (typeof opt === 'string') {
    return {
      label: opt,
      prompt: opt,
      iconKey: 'sparkles',
    };
  }
  if (opt && typeof opt === 'object') {
    return {
      id: opt.id,
      label: opt.label || opt.title || opt.text || opt.prompt || '',
      prompt: opt.prompt || opt.label || opt.title || opt.text || '',
      iconKey: opt.iconKey || 'sparkles',
      stepType: opt.stepType || null,
      variant: opt.variant || 'card',
      isCustomQuestion: Boolean(opt.isCustomQuestion),
    };
  }
  return null;
}

function loadStoredQualification() {
  try {
    const raw = sessionStorage.getItem(STORAGE_QUALIFICATION_KEY);
    if (!raw) return { ...INITIAL_QUALIFICATION };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        step: parsed.step || 'service',
        serviceId: parsed.serviceId || null,
        service: parsed.service || null,
        businessType: parsed.businessType || null,
        location: parsed.location || null,
        budget: parsed.budget || null,
      };
    }
  } catch {
    // Ignore storage parse/access errors
  }
  return { ...INITIAL_QUALIFICATION };
}

function loadStoredLeadSentStatus() {
  try {
    return sessionStorage.getItem(STORAGE_LEAD_SENT_KEY) === 'true'
      ? 'sent'
      : 'idle';
  } catch {
    return 'idle';
  }
}

function getContextualOptions({
  userAsk = '',
  botReply = '',
  backendOptions = [],
  askedTexts = new Set(),
}) {
  const isNotAsked = (opt) => {
    const labelKey = (opt.label || '').trim().toLowerCase();
    const promptKey = (opt.prompt || '').trim().toLowerCase();
    return !askedTexts.has(labelKey) && !askedTexts.has(promptKey);
  };

  if (Array.isArray(backendOptions) && backendOptions.length > 0) {
    const cleanBackend = backendOptions
      .map(normalizeOptionItem)
      .filter((opt) => opt && opt.label && isNotAsked(opt))
      .slice(0, 4);
    if (cleanBackend.length > 0) return cleanBackend;
  }

  const askLower = (userAsk || '').toLowerCase();

  if (
    /\b(services?|what do you (offer|provide)|providing|offerings?)\b/i.test(
      askLower
    )
  ) {
    return INITIAL_TOPIC_OPTIONS;
  }
  const replyLower = (botReply || '').toLowerCase();
  const collected = [];
  const seen = new Set();

  const addFromRule = (rule, limit) => {
    let added = 0;
    for (const opt of rule.options) {
      const key = opt.label.toLowerCase();
      if (!seen.has(key) && isNotAsked(opt)) {
        seen.add(key);
        collected.push(opt);
        added += 1;
        if (added >= limit || collected.length >= 4) break;
      }
    }
  };

  // Match primary topic(s) from what the user asked first
  const askMatches = TOPIC_OPTION_RULES
    .map((rule) => ({
      rule,
      score: rule.keywords.reduce((acc, kw) => (askLower.includes(kw) ? acc + 1 : acc), 0),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (askMatches.length > 0) {
    addFromRule(askMatches[0].rule, askMatches.length > 1 ? 3 : 4);
    if (askMatches.length > 1 && collected.length < 4) {
      addFromRule(askMatches[1].rule, 4 - collected.length);
    }
  }

  // Supplement from the assistant's reply if needed
  if (collected.length < 4) {
    const replyMatches = TOPIC_OPTION_RULES
      .map((rule) => ({
        rule,
        score: rule.keywords.reduce((acc, kw) => (replyLower.includes(kw) ? acc + 1 : acc), 0),
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    for (const match of replyMatches) {
      addFromRule(match.rule, 4 - collected.length);
      if (collected.length >= 4) break;
    }
  }

  // Ensure up to 4 clean options even for open-ended queries
  for (const opt of FALLBACK_FOLLOWUP_OPTIONS) {
    if (collected.length >= 4) break;
    const key = opt.label.toLowerCase();
    if (!seen.has(key) && isNotAsked(opt)) {
      seen.add(key);
      collected.push(opt);
    }
  }

  return collected.slice(0, 4);
}

function loadStoredLead() {
  try {
    const raw = sessionStorage.getItem(STORAGE_LEAD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.name === 'string' &&
      parsed.name.trim() &&
      typeof parsed.email === 'string' &&
      parsed.email.trim() &&
      typeof parsed.phone === 'string' &&
      parsed.phone.trim()
    ) {
      return {
        name: parsed.name.trim(),
        email: parsed.email.trim(),
        phone: parsed.phone.trim(),
      };
    }
  } catch {
    // Ignore storage parse/access errors
  }
  return null;
}

function loadStoredMessages(visitorName = '') {
  try {
    const raw = sessionStorage.getItem(STORAGE_MESSAGES_KEY);
    if (!raw) return [createWelcomeMessage(visitorName)];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      if (parsed.length === 1 && parsed[0]?.id === 'welcome') {
        return [createWelcomeMessage(visitorName)];
      }
      return parsed;
    }
  } catch {
    // Ignore storage parse/access errors
  }
  return [createWelcomeMessage(visitorName)];
}

function loadStoredResponseId() {
  try {
    return sessionStorage.getItem(STORAGE_RESPONSE_ID_KEY) || null;
  } catch {
    return null;
  }
}

function isSafeHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Render inline formatting (**bold**, __bold__, *italic*, `code`, [label](url), and bare http(s) URLs)
 * safely using React elements without dangerouslySetInnerHTML.
 */
function renderInlineTokens(text) {
  const tokenRegex =
    /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s]+)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (
      ((part.startsWith('**') && part.endsWith('**')) ||
        (part.startsWith('__') && part.endsWith('__'))) &&
      part.length > 4
    ) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 text-slate-800 text-[11px] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const mdLinkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (mdLinkMatch && isSafeHttpUrl(mdLinkMatch[2])) {
      return (
        <a
          key={idx}
          href={mdLinkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-amber-700 hover:text-amber-800 underline underline-offset-2 font-medium"
        >
          {mdLinkMatch[1]}
        </a>
      );
    }

    if (/^https?:\/\//.test(part)) {
      const cleanedUrl = part.replace(/[.,!?;:)]+$/, '');
      const trailing = part.slice(cleanedUrl.length);
      if (isSafeHttpUrl(cleanedUrl)) {
        return (
          <React.Fragment key={idx}>
            <a
              href={cleanedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-700 hover:text-amber-800 underline underline-offset-2 break-all font-medium"
            >
              {cleanedUrl}
            </a>
            {trailing}
          </React.Fragment>
        );
      }
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedMessage({ text, isUser }) {
  if (isUser) {
    return <p className="whitespace-pre-wrap break-words leading-relaxed">{text}</p>;
  }

  const lines = (text || '').split('\n');
  const blocks = [];
  let listItems = [];
  let listType = null;
  let inCodeBlock = false;
  let codeLines = [];

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: listType, items: listItems });
      listItems = [];
      listType = null;
    }
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trimEnd();

    if (/^\s*```/.test(line)) {
      flushList();
      if (inCodeBlock) {
        blocks.push({ type: 'code', text: codeLines.join('\n') });
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      return;
    }

    const headingMatch = line.match(/^\s*(#{1,6})\s+(.+?)(?:\s+#+)?\s*$/);
    const hrMatch = line.match(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/);
    const quoteMatch = line.match(/^\s*>\s?(.*)$/);
    const bulletMatch = line.match(/^\s*[-*•]\s+(.+)$/);
    const orderedMatch = line.match(/^\s*\d+[.)]\s+(.+)$/);

    if (headingMatch) {
      flushList();
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2],
      });
    } else if (hrMatch) {
      flushList();
      blocks.push({ type: 'hr' });
    } else if (quoteMatch) {
      flushList();
      blocks.push({ type: 'quote', text: quoteMatch[1] });
    } else if (bulletMatch) {
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listItems.push(bulletMatch[1]);
    } else if (orderedMatch) {
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listItems.push(orderedMatch[1]);
    } else {
      flushList();
      if (line.trim() === '') {
        blocks.push({ type: 'spacer' });
      } else {
        blocks.push({ type: 'paragraph', text: line });
      }
    }
  });
  flushList();
  if (inCodeBlock && codeLines.length > 0) {
    blocks.push({ type: 'code', text: codeLines.join('\n') });
  }

  return (
    <div className="space-y-1.5 leading-relaxed break-words">
      {blocks.map((block, idx) => {
        if (block.type === 'spacer') {
          return <div key={idx} className="h-1" />;
        }
        if (block.type === 'hr') {
          return <hr key={idx} className="my-2 border-slate-200" />;
        }
        if (block.type === 'code') {
          return (
            <pre
              key={idx}
              className="p-2.5 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto"
            >
              <code>{block.text}</code>
            </pre>
          );
        }
        if (block.type === 'heading') {
          const headingStyle =
            block.level <= 2
              ? 'text-sm sm:text-[15px] font-bold text-[#080E21] pt-1'
              : block.level === 3
                ? 'text-xs sm:text-[13.5px] font-bold text-[#080E21] pt-0.5'
                : 'text-xs sm:text-[13px] font-semibold text-slate-900 pt-0.5';
          return (
            <h4 key={idx} className={headingStyle}>
              {renderInlineTokens(block.text)}
            </h4>
          );
        }
        if (block.type === 'quote') {
          return (
            <blockquote
              key={idx}
              className="border-l-2 border-amber-400 pl-2.5 text-slate-600 italic"
            >
              {renderInlineTokens(block.text)}
            </blockquote>
          );
        }
        if (block.type === 'ul') {
          return (
            <ul key={idx} className="list-disc pl-4 space-y-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineTokens(item)}</li>
              ))}
            </ul>
          );
        }
        if (block.type === 'ol') {
          return (
            <ol key={idx} className="list-decimal pl-4 space-y-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineTokens(item)}</li>
              ))}
            </ol>
          );
        }
        return <p key={idx}>{renderInlineTokens(block.text)}</p>;
      })}
    </div>
  );
}

/**
 * Floating launcher pill stacked in the bottom-right action column.
 */
export const ChatbotLauncherButton = ({ onClick, isOpen }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open Digital Elite Services AI Chatbot"
      aria-expanded={isOpen}
      title="Chat with DES AI Assistant"
      style={{
        background:
          'linear-gradient(135deg, #2563EB 0%, #4F46E5 50%, #7C3AED 100%)',
      }}
      className="relative z-20 flex items-center gap-2.5 px-4 py-2.5 sm:px-5 sm:py-3 rounded-full text-white border border-white/25 shadow-[0_8px_24px_rgba(79,70,229,0.45)] hover:shadow-[0_12px_32px_rgba(79,70,229,0.65)] hover:brightness-110 hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-300 select-none font-bold text-sm sm:text-[15px] whitespace-nowrap cursor-pointer group overflow-hidden"
    >
      {/* Subtle interactive sheen sweep */}
      <span
        className="absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none animate-bloom-shimmer"
        aria-hidden="true"
      />

      {/* Chatbot icon badge with live online indicator */}
      <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-white text-[#4338CA] shadow-xs shrink-0 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300">
        <Bot className="w-4 h-4 stroke-[2.3]" />
        <span
          className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5"
          aria-hidden="true"
        >
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 ring-2 ring-[#4F46E5]" />
        </span>
      </span>

      <span className="relative flex items-center gap-1.5">
        <span>Chat with AI</span>
      </span>
    </button>
  );
};

/**
 * ChatbotWidget
 *
 * Floating AI assistant drawer integrated with POST /digitaleliteservice/chatbot.
 * Tracks previousResponseId across turns for contextual multi-turn conversations.
 */
export const ChatbotWidget = ({
  isVisible = true,
  isOpen,
  onClose,
  onOpenConsultation,
  onLeadSubmitted,
}) => {
  const [leadInfo, setLeadInfo] = useState(loadStoredLead);
  const [isEditingLead, setIsEditingLead] = useState(false);
  const [leadForm, setLeadForm] = useState(
    () => loadStoredLead() || { name: '', email: '', phone: '' }
  );
  const [leadFormError, setLeadFormError] = useState('');

  const [qualification, setQualification] = useState(loadStoredQualification);
  const [leadSubmission, setLeadSubmission] = useState(() => ({
    status: loadStoredLeadSentStatus(),
    error: '',
    payload: null,
  }));
  const [messages, setMessages] = useState(() =>
    loadStoredMessages(loadStoredLead()?.name)
  );
  const [responseId, setResponseId] = useState(loadStoredResponseId);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [failedMessage, setFailedMessage] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const nameInputRef = useRef(null);
  const abortControllerRef = useRef(null);

  const showLeadForm = !leadInfo || isEditingLead;

  // Persist lead info, qualification state, and conversation in sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_QUALIFICATION_KEY,
        JSON.stringify(qualification)
      );
    } catch {
      // Safe fallback
    }
  }, [qualification]);
  useEffect(() => {
    try {
      if (leadInfo) {
        sessionStorage.setItem(STORAGE_LEAD_KEY, JSON.stringify(leadInfo));
      } else {
        sessionStorage.removeItem(STORAGE_LEAD_KEY);
      }
    } catch {
      // Safe fallback
    }
  }, [leadInfo]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages));
    } catch {
      // Safe fallback
    }
  }, [messages]);

  useEffect(() => {
    try {
      if (responseId) {
        sessionStorage.setItem(STORAGE_RESPONSE_ID_KEY, responseId);
      } else {
        sessionStorage.removeItem(STORAGE_RESPONSE_ID_KEY);
      }
    } catch {
      // Safe fallback
    }
  }, [responseId]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (!isOpen || showLeadForm) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, errorMsg, isOpen, showLeadForm]);

  // Focus appropriate input when drawer opens or mode switches
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      if (showLeadForm) {
        nameInputRef.current?.focus();
      } else {
        inputRef.current?.focus();
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [isOpen, showLeadForm]);

  // Escape key closes chat drawer
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Abort in-flight request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const submitCompleteLead = async (payload) => {
    setLeadSubmission({ status: 'submitting', error: '', payload });
    try {
      await submitLeadEnquiry(payload);
      try {
        sessionStorage.setItem(STORAGE_LEAD_SENT_KEY, 'true');
        sessionStorage.setItem('des_lead_submitted', 'true');
        localStorage.setItem('des_lead_submitted', 'true');
      } catch {
        // Safe fallback
      }
      setLeadSubmission({ status: 'sent', error: '', payload });
      onLeadSubmitted?.();
    } catch (err) {
      setLeadSubmission({
        status: 'error',
        error: err?.message || 'Could not send brief to our team.',
        payload,
      });
    }
  };

  const handleLeadSubmit = (e) => {
    e.preventDefault();
    setLeadFormError('');

    const trimmedName = leadForm.name.trim();
    const trimmedEmail = leadForm.email.trim().toLowerCase();
    const trimmedPhone = leadForm.phone.replace(/\D/g, '').slice(0, 10);

    if (!trimmedName) {
      setLeadFormError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail) {
      setLeadFormError('Please enter your email address.');
      return;
    }
    const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
    if (!emailRegex.test(trimmedEmail)) {
      setLeadFormError('Please enter a valid email address.');
      return;
    }
    if (!trimmedPhone) {
      setLeadFormError('Please enter your 10-digit mobile number.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(trimmedPhone)) {
      setLeadFormError(
        'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
      );
      return;
    }

    const updatedLead = {
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    };

    setLeadInfo(updatedLead);
    setLeadForm(updatedLead);
    setIsEditingLead(false);

    setMessages((prev) => {
      const hasUserTurns = prev.some((m) => m.role === 'user');
      if (!hasUserTurns) {
        return [createWelcomeMessage(trimmedName)];
      }
      return prev;
    });
  };

  const handleResetChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    setErrorMsg('');
    setFailedMessage(null);
    setInputValue('');
    setResponseId(null);
    setQualification({ ...INITIAL_QUALIFICATION });
    setLeadSubmission({ status: 'idle', error: '', payload: null });
    try {
      sessionStorage.removeItem(STORAGE_LEAD_SENT_KEY);
    } catch {
      // Safe fallback
    }
    setMessages([createWelcomeMessage(leadInfo?.name)]);
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.focus();
    }
  };

  const dispatchMessage = async (
    rawText,
    { skipUserAppend = false, displayText = null, overrideContext = null } = {}
  ) => {
    const trimmedMessage = rawText.trim();
    const bubbleText = (displayText || trimmedMessage).trim();
    if (!trimmedMessage || isLoading || !leadInfo) return;

    setErrorMsg('');
    setFailedMessage(null);

    const activeQualification = overrideContext
      ? { ...qualification, ...overrideContext, step: 'chat' }
      : { ...qualification, step: 'chat' };

    if (qualification.step !== 'chat' || overrideContext) {
      setQualification(activeQualification);
    }

    if (
      leadSubmission.status === 'idle' &&
      !overrideContext &&
      !skipUserAppend
    ) {
      const fallbackParts = [
        activeQualification.service ? `Service: ${activeQualification.service}` : null,
        activeQualification.businessType
          ? `Business: ${activeQualification.businessType}`
          : null,
        activeQualification.location
          ? `Based in: ${activeQualification.location}`
          : null,
        activeQualification.budget
          ? `Monthly budget: ${activeQualification.budget}`
          : null,
        `Question: ${bubbleText}`,
      ].filter(Boolean);

      submitCompleteLead({
        name: leadInfo.name,
        email: leadInfo.email,
        phone: leadInfo.phone,
        message: `[Chatbot Enquiry] ${fallbackParts.join(' | ')}`,
      });
    }

    const askedTexts = new Set(
      messages
        .filter((m) => m.role === 'user')
        .map((m) => m.text.trim().toLowerCase())
    );
    askedTexts.add(trimmedMessage.toLowerCase());
    askedTexts.add(bubbleText.toLowerCase());

    if (!skipUserAppend) {
      const userMsg = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: bubbleText,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInputValue('');
      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
      }
    }

    if (!skipUserAppend && !displayText) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now() + 1}`,
          role: 'assistant',
          type: 'next-actions',
          text: "Good question! I don't have a ready answer for that, but our team can help you right away.",
          options: FAQ_FOLLOWUP_ACTIONS,
          timestamp: new Date().toISOString(),
        },
      ]);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);

    const contextTags = [
      `Name: ${leadInfo.name}`,
      `Email: ${leadInfo.email}`,
      `Phone: ${leadInfo.phone}`,
    ];
    if (activeQualification.service) {
      contextTags.push(`Service: ${activeQualification.service}`);
    }
    if (activeQualification.businessType) {
      contextTags.push(`Business: ${activeQualification.businessType}`);
    }
    if (activeQualification.location) {
      contextTags.push(`Based in: ${activeQualification.location}`);
    }
    if (activeQualification.budget) {
      contextTags.push(`Monthly budget: ${activeQualification.budget}`);
    }

    const apiMessage =
      !responseId && leadInfo
        ? `[Visitor Details — ${contextTags.join(' | ')}]\n${trimmedMessage}`
        : trimmedMessage;

    try {
      const result = await sendChatbotMessage({
        message: apiMessage,
        previousResponseId: responseId,
        signal: controller.signal,
      });

      if (result.responseId) {
        setResponseId(result.responseId);
      }

      const nextOptions = getContextualOptions({
        userAsk: `${activeQualification.service || ''} ${activeQualification.businessType || ''} ${activeQualification.location || ''} ${activeQualification.budget || ''} ${bubbleText} ${trimmedMessage}`,
        botReply: result.reply,
        backendOptions: result.options,
        askedTexts,
      });

      const botMsg = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        text: result.reply,
        options: nextOptions,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsLoading(false);
    } catch (err) {
      if (err.name === 'AbortError') {
        setIsLoading(false);
        return;
      }
      setIsLoading(false);
      setFailedMessage({
        prompt: trimmedMessage,
        displayText: bubbleText,
        overrideContext: activeQualification,
      });
      setErrorMsg(
        err.message || 'Sorry, I could not connect right now. Please try again.'
      );
    }
  };

  const advanceSubServiceStep = (subLabel) => {
    const cleanSub = subLabel.trim();
    if (!cleanSub) return;
    const now = Date.now();
    const isNotSure = cleanSub.toLowerCase() === 'not sure';
    const resolvedService = isNotSure
      ? `${qualification.service || 'Service'} (Not sure)`
      : cleanSub;
    const subStepConfig = SUB_SERVICE_STEPS[qualification.serviceId];

    setErrorMsg('');
    setFailedMessage(null);
    setQualification((prev) => ({
      ...prev,
      step: 'business',
      service: resolvedService,
    }));

    const botFollowUps = isNotSure
      ? [
          {
            id: `bot-${now + 1}`,
            role: 'assistant',
            text:
              subStepConfig?.notSureAck ||
              "No problem — we'll help recommend the right approach for your goals.",
            options: [],
            timestamp: new Date().toISOString(),
          },
          {
            id: `bot-${now + 2}`,
            role: 'assistant',
            text: 'What type of business do you run?',
            options: BUSINESS_TYPE_OPTIONS,
            timestamp: new Date().toISOString(),
          },
        ]
      : [
          {
            id: `bot-${now + 1}`,
            role: 'assistant',
            text: 'What type of business do you run?',
            options: BUSINESS_TYPE_OPTIONS,
            timestamp: new Date().toISOString(),
          },
        ];

    setMessages((prev) => [
      ...prev,
      {
        id: `user-${now}`,
        role: 'user',
        text: cleanSub,
        timestamp: new Date().toISOString(),
      },
      ...botFollowUps,
    ]);
  };

  const advanceBusinessStep = (businessLabel) => {
    const cleanBusiness = businessLabel.trim();
    if (!cleanBusiness) return;
    const now = Date.now();
    setErrorMsg('');
    setFailedMessage(null);
    setQualification((prev) => ({
      ...prev,
      step: 'location',
      businessType: cleanBusiness,
    }));
    setMessages((prev) => [
      ...prev,
      {
        id: `user-${now}`,
        role: 'user',
        text: cleanBusiness,
        timestamp: new Date().toISOString(),
      },
      {
        id: `bot-${now + 1}`,
        role: 'assistant',
        text: 'And where is your business based?',
        options: LOCATION_OPTIONS,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const advanceLocationStep = (locationLabel) => {
    const cleanLocation = locationLabel.trim();
    if (!cleanLocation) return;
    const now = Date.now();
    setErrorMsg('');
    setFailedMessage(null);
    setQualification((prev) => ({
      ...prev,
      step: 'budget',
      location: cleanLocation,
    }));
    setMessages((prev) => [
      ...prev,
      {
        id: `user-${now}`,
        role: 'user',
        text: cleanLocation,
        timestamp: new Date().toISOString(),
      },
      {
        id: `bot-${now + 1}`,
        role: 'assistant',
        text: 'What is your monthly marketing budget?',
        options: BUDGET_OPTIONS,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const completeQualificationWithBudget = (budgetLabel) => {
    const cleanBudget = budgetLabel.trim();
    if (!cleanBudget || !leadInfo) return;

    const now = Date.now();
    const rawService = qualification.service || 'Digital Marketing';
    const serviceDisplay = SERVICE_BRIEF_LABELS[rawService] || rawService;
    const selectedBusiness = qualification.businessType || 'Not specified';
    const selectedLocation = qualification.location || 'Not specified';

    const nextContext = {
      service: serviceDisplay,
      businessType: selectedBusiness,
      location: selectedLocation,
      budget: cleanBudget,
      step: 'chat',
    };

    const briefData = {
      name: leadInfo.name,
      service: serviceDisplay,
      business: selectedBusiness,
      location: selectedLocation,
      budget: cleanBudget,
    };

    const firstName = leadInfo.name.trim().split(/\s+/)[0];

    setErrorMsg('');
    setFailedMessage(null);
    setQualification(nextContext);
    setMessages((prev) => [
      ...prev,
      {
        id: `user-${now}`,
        role: 'user',
        text: cleanBudget,
        timestamp: new Date().toISOString(),
      },
      {
        id: `bot-${now + 1}`,
        role: 'assistant',
        type: 'brief',
        text: "Great, here's your quick brief:",
        briefData,
        options: [],
        timestamp: new Date().toISOString(),
      },
      {
        id: `bot-${now + 2}`,
        role: 'assistant',
        type: 'next-actions',
        text: `What would you like to do next${firstName ? `, ${firstName}` : ''}?`,
        options: [
          {
            id: 'action-free-audit',
            label: 'Get my free audit',
            stepType: 'action',
            variant: 'primary-pill',
          },
          {
            id: 'action-talk-person',
            label: 'Talk to a person now',
            stepType: 'action',
            variant: 'pill',
          },
        ],
        timestamp: new Date().toISOString(),
      },
    ]);

    submitCompleteLead({
      name: leadInfo.name,
      email: leadInfo.email,
      phone: leadInfo.phone,
      message: `[Chatbot Lead Brief] Service: ${serviceDisplay} | Business: ${selectedBusiness} | Based in: ${selectedLocation} | Monthly budget: ${cleanBudget}`,
    });
  };

  const handleOptionClick = (rawOption) => {
    const option = normalizeOptionItem(rawOption);
    if (!option || isLoading || !leadInfo) return;

    const now = Date.now();

    if (option.isCustomQuestion) {
      setErrorMsg('');
      setFailedMessage(null);
      setQualification((prev) => ({ ...prev, step: 'chat' }));
      setMessages((prev) => [
        ...prev,
        {
          id: `user-${now}`,
          role: 'user',
          text: option.label,
          timestamp: new Date().toISOString(),
        },
        {
          id: `bot-${now + 1}`,
          role: 'assistant',
          type: 'next-actions',
          text: 'Sure! Type your question below, or pick a popular one:',
          options: POPULAR_FAQ_OPTIONS,
          timestamp: new Date().toISOString(),
        },
      ]);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return;
    }

    if (option.stepType === 'faq') {
      const answerText = FAQ_ANSWERS[option.id];
      if (answerText) {
        setErrorMsg('');
        setFailedMessage(null);
        setMessages((prev) => [
          ...prev,
          {
            id: `user-${now}`,
            role: 'user',
            text: option.label,
            timestamp: new Date().toISOString(),
          },
          {
            id: `bot-${now + 1}`,
            role: 'assistant',
            type: 'next-actions',
            text: answerText,
            options: FAQ_FOLLOWUP_ACTIONS,
            timestamp: new Date().toISOString(),
          },
        ]);
        return;
      }
    }

    if (option.stepType === 'service') {
      const introText =
        SERVICE_INTRO_MESSAGES[option.id] ||
        `Great choice. Our team specializes in ${option.label} to drive measurable business growth.`;
      const subStep = SUB_SERVICE_STEPS[option.id];

      setErrorMsg('');
      setFailedMessage(null);
      setQualification({
        step: subStep ? 'subservice' : 'business',
        serviceId: option.id,
        service: option.label,
        businessType: null,
        location: null,
        budget: null,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `user-${now}`,
          role: 'user',
          text: option.label,
          timestamp: new Date().toISOString(),
        },
        {
          id: `bot-${now + 1}`,
          role: 'assistant',
          text: introText,
          options: [],
          timestamp: new Date().toISOString(),
        },
        {
          id: `bot-${now + 2}`,
          role: 'assistant',
          text: subStep ? subStep.question : 'What type of business do you run?',
          options: subStep ? subStep.options : BUSINESS_TYPE_OPTIONS,
          timestamp: new Date().toISOString(),
        },
      ]);
      return;
    }

    if (option.stepType === 'subservice') {
      advanceSubServiceStep(option.label);
      return;
    }

    if (option.stepType === 'business') {
      if (option.id === 'other-business') {
        setErrorMsg('');
        setFailedMessage(null);
        setQualification((prev) => ({ ...prev, step: 'business_custom' }));
        setMessages((prev) => [
          ...prev,
          {
            id: `user-${now}`,
            role: 'user',
            text: option.label,
            timestamp: new Date().toISOString(),
          },
          {
            id: `bot-${now + 1}`,
            role: 'assistant',
            text: 'Sure! Please type your business type or industry below:',
            options: [],
            timestamp: new Date().toISOString(),
          },
        ]);
        setTimeout(() => {
          inputRef.current?.focus();
        }, 60);
        return;
      }

      advanceBusinessStep(option.label);
      return;
    }

    if (option.stepType === 'location') {
      advanceLocationStep(option.label);
      return;
    }

    if (option.stepType === 'budget') {
      completeQualificationWithBudget(option.label);
      return;
    }

    if (option.stepType === 'action') {
      if (option.id === 'action-free-audit') {
        onClose?.();
        onOpenConsultation?.();
        return;
      }

      if (option.id === 'action-ask-another') {
        setMessages((prev) => [
          ...prev,
          {
            id: `user-${now}`,
            role: 'user',
            text: option.label,
            timestamp: new Date().toISOString(),
          },
          {
            id: `bot-${now + 1}`,
            role: 'assistant',
            type: 'next-actions',
            text: 'Sure! Type your question below, or pick a popular one:',
            options: POPULAR_FAQ_OPTIONS,
            timestamp: new Date().toISOString(),
          },
        ]);
        setTimeout(() => {
          inputRef.current?.focus();
        }, 60);
        return;
      }

      if (option.id === 'action-talk-person') {
        const firstName = leadInfo.name.trim().split(/\s+/)[0];
        setMessages((prev) => [
          ...prev,
          {
            id: `user-${now}`,
            role: 'user',
            text: option.label,
            timestamp: new Date().toISOString(),
          },
          {
            id: `bot-${now + 1}`,
            role: 'assistant',
            text: `You can reach our Bangalore strategy team directly right now${firstName ? `, ${firstName}` : ''}:\n\n- **Phone / Call:** +91 6366930178\n- **Email:** info@digitaleliteservices.in\n- **Office:** Sahakar Nagar, Bengaluru\n\nOr type any question below and I'll assist you immediately!`,
            options: [],
            timestamp: new Date().toISOString(),
          },
        ]);
        return;
      }
    }

    dispatchMessage(option.prompt, { displayText: option.label });
  };

  const submitUserInput = () => {
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading || !leadInfo) return;

    if (qualification.step === 'subservice') {
      setInputValue('');
      if (inputRef.current) inputRef.current.style.height = 'auto';
      advanceSubServiceStep(trimmed);
      return;
    }

    if (
      qualification.step === 'business' ||
      qualification.step === 'business_custom'
    ) {
      setInputValue('');
      if (inputRef.current) inputRef.current.style.height = 'auto';
      advanceBusinessStep(trimmed);
      return;
    }

    if (qualification.step === 'location') {
      setInputValue('');
      if (inputRef.current) inputRef.current.style.height = 'auto';
      advanceLocationStep(trimmed);
      return;
    }

    if (qualification.step === 'budget') {
      setInputValue('');
      if (inputRef.current) inputRef.current.style.height = 'auto';
      completeQualificationWithBudget(trimmed);
      return;
    }

    dispatchMessage(trimmed);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitUserInput();
  };

  const handleTextareaChange = (e) => {
    setInputValue(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 96)}px`;
  };

  const handleTextareaKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitUserInput();
    }
  };

  const handleRetry = () => {
    if (!failedMessage || isLoading) return;
    if (typeof failedMessage === 'string') {
      dispatchMessage(failedMessage, { skipUserAppend: true });
    } else {
      dispatchMessage(failedMessage.prompt, {
        skipUserAppend: true,
        displayText: failedMessage.displayText,
        overrideContext: failedMessage.overrideContext || null,
      });
    }
  };

  if (!isVisible || !isOpen) return null;

  const hasUserMessages = messages.some((m) => m.role === 'user');
  const lastMessage = messages[messages.length - 1];
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  const askedSet = new Set(
    messages
      .filter((m) => m.role === 'user')
      .map((m) => m.text.trim().toLowerCase())
  );
  const activeOptions =
    !showLeadForm && !isLoading && lastMessage?.role === 'assistant'
      ? Array.isArray(lastMessage.options)
        ? lastMessage.options.map(normalizeOptionItem).filter(Boolean)
        : !hasUserMessages
          ? INITIAL_TOPIC_OPTIONS
          : getContextualOptions({
              userAsk: lastUserMessage?.text || '',
              botReply: lastMessage.text || '',
              askedTexts: askedSet,
            })
      : [];

  return (
    <section
      role="dialog"
      aria-label="Digital Elite Services AI Chatbot"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[60] w-[calc(100vw-2rem)] sm:w-[310px] md:w-[325px] h-[min(430px,calc(100dvh-5.5rem))] bg-white text-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-[0_24px_60px_-12px_rgba(8,14,33,0.35),0_0_1px_1px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-200"
    >
      {/* Header */}
      <header className="relative bg-[#080E21] text-white px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between border-b border-white/10 shrink-0">
        <div
          className="absolute -top-10 -right-10 w-36 h-36 bg-[#F5A623]/15 rounded-full blur-2xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-3 min-w-0">
          <div className="relative w-10 h-10 rounded-full bg-white/10 border border-white/15 p-1 flex items-center justify-center shrink-0">
            <img
              src={DESLogo}
              alt="Digital Elite Services"
              className="w-full h-full object-contain rounded-full"
            />
            <span
              className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#080E21]"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm sm:text-[15px] font-bold text-white tracking-tight truncate">
                DES AI Assistant
              </h3>
            </div>
            <p className="text-[11px] text-slate-300 truncate">
              Online • Digital Growth &amp; Marketing Help
            </p>
          </div>
        </div>

        <div className="relative flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleResetChat}
            disabled={showLeadForm || (!hasUserMessages && !isLoading && !errorMsg)}
            title="Start new conversation"
            aria-label="Start new conversation"
            className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            title="Close chat"
            aria-label="Close chat"
            className="p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Active Visitor Info Strip */}
      {leadInfo && !showLeadForm && (
        <div className="px-4 py-1.5 bg-slate-100/80 border-b border-slate-200/80 flex items-center justify-between gap-2 text-[11px] text-slate-600 shrink-0">
          <span className="truncate">
            Chatting as <strong className="text-slate-800">{leadInfo.name}</strong> •{' '}
            {leadInfo.phone}
          </span>
          <button
            type="button"
            onClick={() => {
              setLeadForm(leadInfo);
              setLeadFormError('');
              setIsEditingLead(true);
            }}
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 shrink-0 cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
            <span>Edit</span>
          </button>
        </div>
      )}

      {/* Body: Step 1 General Info Intake OR Step 2 Live Chat + Contextual Options */}
      {showLeadForm ? (
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#F8FAFC]">
          <div className="flex items-end gap-2 justify-start">
            <div className="w-7 h-7 rounded-full bg-[#080E21] text-[#F5A623] flex items-center justify-center shrink-0 shadow-xs border border-slate-200">
              <Bot className="w-4 h-4" />
            </div>
            <div className="max-w-[85%] px-3.5 py-2.5 text-xs sm:text-[13px] bg-white text-slate-700 border border-slate-200/80 rounded-2xl rounded-bl-sm shadow-xs leading-relaxed">
              {/* <p>
                Welcome to <strong className="text-slate-900">Digital Elite Services</strong>!
                Please share your general details first so I can personalize answers and options for you.
              </p> */}
              <p>
                Hi there! 👋 I’m <strong className="text-slate-900">Maya</strong>, Digital Elite Services’ growth co-pilot.
              </p>

            </div>
          </div>

          <form
            noValidate
            onSubmit={handleLeadSubmit}
            className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-3 space-y-2.5 text-left"
          >
            {leadFormError && (
              <div className="p-2.5 text-xs bg-rose-50 border border-rose-200 text-rose-700 rounded-xl leading-snug">
                {leadFormError}
              </div>
            )}

            {LEAD_FORM_FIELDS.map(({ key, label, type, placeholder, icon: FieldIcon }) => (
              <div key={key}>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  {label} <span className="text-[#e28a05]">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <FieldIcon className="w-3.5 h-3.5" />
                  </div>
                  <input
                    ref={key === 'name' ? nameInputRef : undefined}
                    type={type}
                    required
                    inputMode={key === 'phone' ? 'numeric' : undefined}
                    maxLength={key === 'phone' ? 10 : undefined}
                    minLength={key === 'phone' ? 10 : undefined}
                    pattern={key === 'phone' ? '^[6-9]\\d{9}$' : undefined}
                    placeholder={placeholder}
                    value={leadForm[key]}
                    onChange={(e) => {
                      if (leadFormError) setLeadFormError('');
                      let nextVal = e.target.value;
                      if (key === 'phone') {
                        nextVal = nextVal.replace(/\D/g, '').slice(0, 10);
                      } else if (key === 'email') {
                        nextVal = nextVal.replace(/\s+/g, '').toLowerCase();
                      }
                      setLeadForm({ ...leadForm, [key]: nextVal });
                    }}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/10 rounded-xl text-xs text-slate-900 placeholder-slate-400 outline-none transition-all"
                  />
                </div>
              </div>
            ))}

            <div className="pt-1 flex items-center gap-2">
              {isEditingLead && leadInfo && (
                <button
                  type="button"
                  onClick={() => {
                    setLeadFormError('');
                    setIsEditingLead(false);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                style={{
                  background:
                    'linear-gradient(135deg, #2563EB 0%, #4F46E5 50%, #7C3AED 100%)',
                }}
                className="flex-1 py-2.5 px-4 rounded-xl text-white font-bold text-xs shadow-md shadow-indigo-500/25 hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{isEditingLead ? 'Save & Continue Chat' : 'Start Chat'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 pt-0.5 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>100% Privacy • Instant AI Assistance</span>
            </div>
          </form>
        </div>
      ) : (
        <>
          {/* Message Feed */}
          <div
            aria-live="polite"
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#F8FAFC]"
          >
            {messages.map((msg, msgIdx) => {
              const isUser = msg.role === 'user';
              const nextMsg = messages[msgIdx + 1];
              const isLastInBotGroup =
                !isUser && (!nextMsg || nextMsg.role === 'user');
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser &&
                    (isLastInBotGroup ? (
                      <div className="w-7 h-7 rounded-full bg-[#080E21] text-[#F5A623] flex items-center justify-center shrink-0 shadow-xs border border-slate-200">
                        <Bot className="w-4 h-4" />
                      </div>
                    ) : (
                      <div className="w-7 shrink-0" aria-hidden="true" />
                    ))}

                  <div
                    className={`max-w-[82%] px-3.5 py-2.5 text-xs sm:text-[13px] shadow-xs ${
                      isUser
                        ? 'bg-[#080E21] text-white rounded-2xl rounded-br-sm'
                        : 'bg-white text-slate-700 border border-slate-200/80 rounded-2xl rounded-bl-sm'
                    } ${msg.type === 'brief' ? 'w-full' : ''}`}
                  >
                    {msg.type === 'brief' && msg.briefData ? (
                      <div className="space-y-2.5">
                        <p className="font-medium text-slate-800">{msg.text}</p>
                        <div className="bg-[#F4F8FC] border border-slate-200/80 rounded-xl px-3.5 py-2">
                          {[
                            { label: 'Name', value: msg.briefData.name },
                            { label: 'Service', value: msg.briefData.service },
                            { label: 'Business', value: msg.briefData.business },
                            { label: 'Based in', value: msg.briefData.location },
                            { label: 'Monthly budget', value: msg.briefData.budget },
                          ].map((row, rowIdx, arr) => (
                            <div
                              key={row.label}
                              className={`flex items-start justify-between gap-3 py-1.5 text-xs ${
                                rowIdx < arr.length - 1
                                  ? 'border-b border-dashed border-slate-200'
                                  : ''
                              }`}
                            >
                              <span className="text-slate-500 shrink-0">
                                {row.label}
                              </span>
                              <span className="font-semibold text-slate-900 text-right break-words">
                                {row.value}
                              </span>
                            </div>
                          ))}
                        </div>

                        {leadSubmission.status === 'submitting' && (
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600 shrink-0" />
                            <span>Sending your brief to our strategy team...</span>
                          </div>
                        )}
                        {leadSubmission.status === 'sent' && (
                          <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Brief submitted! Our team will reach out shortly.</span>
                          </div>
                        )}
                        {leadSubmission.status === 'error' && (
                          <div className="flex items-center justify-between gap-2 text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                            <span className="truncate">{leadSubmission.error}</span>
                            {leadSubmission.payload && (
                              <button
                                type="button"
                                onClick={() => submitCompleteLead(leadSubmission.payload)}
                                className="font-semibold underline shrink-0 cursor-pointer"
                              >
                                Retry
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <FormattedMessage text={msg.text} isUser={isUser} />
                    )}
                  </div>
                </div>
              );
            })}

            {/* Option Buttons (Pills for Sub-Service/Budget/Next Actions, 2-Column Icon Cards otherwise) */}
            {activeOptions.length > 0 && (
              <div className="pl-2 pt-0.5 space-y-2">
                {qualification.step === 'chat' &&
                  hasUserMessages &&
                  lastMessage?.type !== 'next-actions' && (
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Suggested next options
                    </p>
                  )}
                {activeOptions.every(
                  (opt) => opt.variant === 'pill' || opt.variant === 'primary-pill'
                ) ? (
                  <div className="flex flex-wrap gap-2">
                    {activeOptions.map((option) => (
                      <button
                        key={option.id || option.label}
                        type="button"
                        onClick={() => handleOptionClick(option)}
                        style={
                          option.variant === 'primary-pill'
                            ? {
                                background:
                                  'linear-gradient(135deg, #FF7A00 0%, #F5A623 100%)',
                                color: '#FFFFFF',
                              }
                            : undefined
                        }
                        className={
                          option.variant === 'primary-pill'
                            ? 'px-4 py-2 rounded-full hover:brightness-105 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer'
                            : 'px-4 py-2 rounded-full bg-white hover:bg-orange-50/60 border border-slate-200/90 hover:border-orange-300 text-xs font-medium text-slate-800 shadow-2xs transition-all cursor-pointer'
                        }
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1">
                    {activeOptions.map((option) => {
                      const OptionIcon = OPTION_ICONS[option.iconKey] || Sparkles;
                      return (
                        <button
                          key={option.id || option.label}
                          type="button"
                          onClick={() => handleOptionClick(option)}
                          className="group flex items-center gap-1.5 min-w-0 px-1.5 py-1 rounded-lg bg-white hover:bg-orange-50/50 border border-slate-200/90 hover:border-orange-300 shadow-2xs transition-all text-left cursor-pointer"
                        >
                          <span className="w-5 h-5 rounded-md bg-orange-50 text-orange-500 group-hover:bg-orange-100 flex items-center justify-center shrink-0 transition-colors">
                            <OptionIcon className="w-3 h-3 stroke-[2.1]" />
                          </span>
                          <span className="min-w-0 flex-1 text-[9px] font-medium text-slate-800 leading-tight break-words">
                            {option.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex items-end gap-2 justify-start">
                <div className="w-7 h-7 rounded-full bg-[#080E21] text-[#F5A623] flex items-center justify-center shrink-0 shadow-xs border border-slate-200">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="px-4 py-3 bg-white border border-slate-200/80 rounded-2xl rounded-bl-sm shadow-xs flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F5A623] animate-bounce [animation-delay:-0.25s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F5A623] animate-bounce [animation-delay:-0.12s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F5A623] animate-bounce" />
                </div>
              </div>
            )}

            {/* Error Banner with Retry */}
            {errorMsg && (
              <div className="pl-9">
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span className="leading-snug">{errorMsg}</span>
                  </div>
                  {failedMessage && (
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-[11px] transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Retry message</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 sm:p-3.5 bg-white border-t border-slate-200/90 shrink-0 space-y-2"
          >
            <div className="flex items-end gap-2 bg-slate-50 focus-within:bg-white border border-slate-200 focus-within:border-indigo-500 focus-within:ring-3 focus-within:ring-indigo-500/10 rounded-2xl px-3 py-2 transition-all">
              <textarea
                ref={inputRef}
                rows={1}
                value={inputValue}
                onChange={handleTextareaChange}
                onKeyDown={handleTextareaKeyDown}
                disabled={isLoading}
                placeholder={
                  qualification.step === 'subservice'
                    ? SUB_SERVICE_STEPS[qualification.serviceId]?.placeholder ||
                      'Type your preference...'
                    : qualification.step === 'business' ||
                        qualification.step === 'business_custom'
                      ? 'Type your business or industry...'
                      : qualification.step === 'location'
                        ? 'Type your city / location...'
                        : qualification.step === 'budget'
                          ? 'Type your monthly budget...'
                          : 'Ask about SEO, PPC, Web Design...'
                }
                aria-label="Type your message"
                className="flex-1 bg-transparent text-xs sm:text-[13px] text-slate-900 placeholder-slate-400 outline-none resize-none max-h-24 leading-relaxed py-0.5 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                aria-label="Send message"
                title="Send message"
                className="w-8 h-8 rounded-full bg-[#F5A623] hover:bg-[#e69818] active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed text-[#080E21] flex items-center justify-center shrink-0 shadow-xs transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 px-1 text-[9px] text-slate-400 whitespace-nowrap">
              <span className="truncate">Enter to send • Shift+Enter for new line</span>
              {onOpenConsultation && (
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onOpenConsultation();
                  }}
                  className="inline-flex items-center gap-0.5 shrink-0 font-semibold text-amber-700 hover:text-amber-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Book Consultation</span>
                  <ArrowUpRight className="w-3 h-3 shrink-0" />
                </button>
              )}
            </div>
          </form>
        </>
      )}
    </section>
  );
};

