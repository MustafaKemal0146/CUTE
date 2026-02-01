// C.U.T.E CouncilCreator Component - Mustafa Kemal Çıngıl
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard, AnimatedButton, BeeLoader } from '../ui';
import { ProblemInput } from './ProblemInput';
import { TemplateSelector } from './TemplateSelector';
import { useTemplates } from '../../hooks/useTemplates';
import { useSession } from '../../hooks/useSession';
import type { CouncilTemplate } from '../../types';

interface CouncilCreatorProps {
  onSessionCreated: (sessionId: string) => void;
}

type Step = 'template' | 'problem' | 'confirm';

// Default templates when API is not available
const DEFAULT_TEMPLATES: CouncilTemplate[] = [
  {
    template_id: 'standard_council',
    name: '🏛️ Standard Council',
    description: 'A balanced council with all five core personas for comprehensive decision analysis',
    agents: [
      { id: 'architect', name: 'The Architect', role: 'First Principles', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'devils_advocate', name: "Devil's Advocate", role: 'Pre-mortem Analysis', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'visionary', name: 'The Visionary', role: 'Blue Ocean Strategy', system_prompt: '', temperature: 0.9, top_p: 0.95, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'pragmatist', name: 'The Pragmatist', role: 'Cost-Benefit Analysis', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
    ],
    output_format: { sections: ['Decision', 'Confidence', 'Risks', 'Actions'], tone: 'Professional' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'quick_council',
    name: '⚡ Quick Council',
    description: 'A fast 2-agent council for rapid decisions when time is critical',
    agents: [
      { id: 'architect', name: 'The Architect', role: 'First Principles', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'pragmatist', name: 'The Pragmatist', role: 'Cost-Benefit Analysis', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
    ],
    output_format: { sections: ['Decision', 'Risks'], tone: 'Concise' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'creative_council',
    name: '🎨 Creative Council',
    description: 'Innovation-focused council for brainstorming and creative solutions',
    agents: [
      { id: 'visionary', name: 'The Visionary', role: 'Blue Ocean Strategy', system_prompt: '', temperature: 0.95, top_p: 0.95, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'devils_advocate', name: "Devil's Advocate", role: 'Pre-mortem Analysis', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'architect', name: 'The Architect', role: 'First Principles', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
    ],
    output_format: { sections: ['Ideas', 'Risks', 'Next Steps'], tone: 'Creative' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'startup_council',
    name: '🚀 Startup Council',
    description: 'Perfect for startup decisions - product launches, pivots, and growth strategies',
    agents: [
      { id: 'visionary', name: 'Growth Hacker', role: 'Viral Growth', system_prompt: '', temperature: 0.9, top_p: 0.95, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'pragmatist', name: 'CFO Mindset', role: 'Burn Rate Analysis', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'devils_advocate', name: 'Market Skeptic', role: 'Competition Analysis', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'architect', name: 'Tech Lead', role: 'Technical Feasibility', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Go/No-Go', 'MVP Scope', 'Risks', 'Runway Impact'], tone: 'Startup' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'investment_council',
    name: '💰 Investment Council',
    description: 'Financial decision-making for investments, acquisitions, and portfolio management',
    agents: [
      { id: 'analyst', name: 'Quant Analyst', role: 'Data-Driven Analysis', system_prompt: '', temperature: 0.4, top_p: 0.8, provider: 'openai', model: 'gpt-4o' },
      { id: 'risk', name: 'Risk Manager', role: 'Downside Protection', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'macro', name: 'Macro Strategist', role: 'Market Trends', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
      { id: 'contrarian', name: 'Contrarian', role: 'Against the Crowd', system_prompt: '', temperature: 0.85, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
    ],
    output_format: { sections: ['Recommendation', 'Risk/Reward', 'Entry/Exit', 'Position Size'], tone: 'Financial' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'tech_council',
    name: '💻 Tech Architecture Council',
    description: 'Technical decisions - architecture, stack choices, and system design',
    agents: [
      { id: 'architect', name: 'System Architect', role: 'Scalability Focus', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'security', name: 'Security Expert', role: 'Threat Modeling', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'devops', name: 'DevOps Engineer', role: 'Infrastructure', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'dx', name: 'DX Advocate', role: 'Developer Experience', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Architecture', 'Trade-offs', 'Security', 'Implementation'], tone: 'Technical' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'hiring_council',
    name: '👥 Hiring Council',
    description: 'Evaluate candidates and make hiring decisions with multiple perspectives',
    agents: [
      { id: 'culture', name: 'Culture Fit', role: 'Team Dynamics', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'technical', name: 'Technical Bar', role: 'Skills Assessment', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'openai', model: 'gpt-4o' },
      { id: 'growth', name: 'Growth Potential', role: 'Long-term Value', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
    ],
    output_format: { sections: ['Hire/No-Hire', 'Strengths', 'Concerns', 'Level'], tone: 'HR Professional' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'crisis_council',
    name: '🚨 Crisis Management',
    description: 'Emergency decision-making for crisis situations and damage control',
    agents: [
      { id: 'commander', name: 'Incident Commander', role: 'Rapid Response', system_prompt: '', temperature: 0.4, top_p: 0.8, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'comms', name: 'PR Strategist', role: 'Communication', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'legal', name: 'Legal Advisor', role: 'Liability', system_prompt: '', temperature: 0.3, top_p: 0.8, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'ops', name: 'Operations Lead', role: 'Execution', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
    ],
    output_format: { sections: ['Immediate Actions', 'Communication Plan', 'Legal Risks', 'Recovery'], tone: 'Urgent' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'product_council',
    name: '📱 Product Council',
    description: 'Product decisions - features, roadmap, and user experience',
    agents: [
      { id: 'pm', name: 'Product Manager', role: 'User Value', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'ux', name: 'UX Designer', role: 'User Experience', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'data', name: 'Data Analyst', role: 'Metrics Focus', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'eng', name: 'Engineering Lead', role: 'Feasibility', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Feature Decision', 'User Impact', 'Effort', 'Metrics'], tone: 'Product' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'marketing_council',
    name: '📣 Marketing Council',
    description: 'Marketing strategy, campaigns, and brand decisions',
    agents: [
      { id: 'brand', name: 'Brand Strategist', role: 'Brand Voice', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'growth', name: 'Growth Marketer', role: 'Acquisition', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'content', name: 'Content Lead', role: 'Storytelling', system_prompt: '', temperature: 0.85, top_p: 0.95, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'analytics', name: 'Marketing Analyst', role: 'ROI Focus', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Strategy', 'Channels', 'Budget', 'KPIs'], tone: 'Marketing' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'legal_council',
    name: '⚖️ Legal Council',
    description: 'Legal decisions, contracts, and compliance matters',
    agents: [
      { id: 'corporate', name: 'Corporate Counsel', role: 'Business Law', system_prompt: '', temperature: 0.4, top_p: 0.8, provider: 'openai', model: 'gpt-4o' },
      { id: 'ip', name: 'IP Specialist', role: 'Intellectual Property', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'compliance', name: 'Compliance Officer', role: 'Regulatory', system_prompt: '', temperature: 0.3, top_p: 0.8, provider: 'groq', model: 'llama-3.3-70b-versatile' },
    ],
    output_format: { sections: ['Legal Opinion', 'Risks', 'Recommendations', 'Next Steps'], tone: 'Legal' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'research_council',
    name: '🔬 Research Council',
    description: 'Scientific and research decisions with rigorous analysis',
    agents: [
      { id: 'scientist', name: 'Lead Researcher', role: 'Scientific Method', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'stats', name: 'Statistician', role: 'Data Analysis', system_prompt: '', temperature: 0.4, top_p: 0.8, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'peer', name: 'Peer Reviewer', role: 'Critical Analysis', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
      { id: 'ethics', name: 'Ethics Board', role: 'Ethical Review', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
    ],
    output_format: { sections: ['Hypothesis', 'Methodology', 'Findings', 'Limitations'], tone: 'Academic' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'strategy_council',
    name: '♟️ Strategy Council',
    description: 'Long-term strategic planning and competitive analysis',
    agents: [
      { id: 'strategist', name: 'Chief Strategist', role: 'Long-term Vision', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'competitive', name: 'Competitive Intel', role: 'Market Analysis', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
      { id: 'finance', name: 'Financial Strategist', role: 'Resource Allocation', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'innovation', name: 'Innovation Lead', role: 'Disruption', system_prompt: '', temperature: 0.9, top_p: 0.95, provider: 'groq', model: 'llama-3.3-70b-versatile' },
    ],
    output_format: { sections: ['Strategic Direction', 'Competitive Position', 'Resources', 'Timeline'], tone: 'Executive' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'ethics_council',
    name: '🤔 Ethics Council',
    description: 'Ethical dilemmas and moral decision-making',
    agents: [
      { id: 'utilitarian', name: 'Utilitarian', role: 'Greatest Good', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'deontologist', name: 'Deontologist', role: 'Duty-Based Ethics', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'virtue', name: 'Virtue Ethicist', role: 'Character Focus', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'stakeholder', name: 'Stakeholder Advocate', role: 'Impact Analysis', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Ethical Analysis', 'Stakeholder Impact', 'Recommendation', 'Justification'], tone: 'Philosophical' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'debate_council',
    name: '🎭 Debate Council',
    description: 'Structured debate with opposing viewpoints for controversial topics',
    agents: [
      { id: 'pro', name: 'Pro Advocate', role: 'Supporting Arguments', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'con', name: 'Con Advocate', role: 'Opposing Arguments', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'moderator', name: 'Moderator', role: 'Balanced Analysis', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'openai', model: 'gpt-4o' },
      { id: 'fact_checker', name: 'Fact Checker', role: 'Verification', system_prompt: '', temperature: 0.3, top_p: 0.8, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Pro Arguments', 'Con Arguments', 'Key Facts', 'Balanced View'], tone: 'Debate' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  // ═══════════════════════════════════════════════════════════════════════════════
  // NEW TEMPLATES - Extended Council Types
  // ═══════════════════════════════════════════════════════════════════════════════
  {
    template_id: 'education_council',
    name: '📚 Education Council',
    description: 'Educational decisions - curriculum design, learning strategies, and student development',
    agents: [
      { id: 'pedagogy', name: 'Pedagogy Expert', role: 'Learning Science', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'curriculum', name: 'Curriculum Designer', role: 'Content Structure', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'student', name: 'Student Advocate', role: 'Learner Perspective', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'assessment', name: 'Assessment Specialist', role: 'Evaluation Methods', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Learning Objectives', 'Methodology', 'Assessment', 'Resources'], tone: 'Educational' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'healthcare_council',
    name: '🏥 Healthcare Council',
    description: 'Healthcare decisions - treatment options, patient care, and medical strategies',
    agents: [
      { id: 'clinical', name: 'Clinical Expert', role: 'Medical Evidence', system_prompt: '', temperature: 0.4, top_p: 0.8, provider: 'openai', model: 'gpt-4o' },
      { id: 'patient', name: 'Patient Advocate', role: 'Patient-Centered Care', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'ethics_med', name: 'Medical Ethicist', role: 'Bioethics', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'outcomes', name: 'Outcomes Analyst', role: 'Evidence-Based', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Clinical Assessment', 'Treatment Options', 'Risks/Benefits', 'Recommendation'], tone: 'Medical' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'gaming_council',
    name: '🎮 Gaming Council',
    description: 'Game development decisions - mechanics, monetization, and player experience',
    agents: [
      { id: 'game_designer', name: 'Game Designer', role: 'Core Mechanics', system_prompt: '', temperature: 0.85, top_p: 0.95, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'player_exp', name: 'Player Experience', role: 'Fun Factor', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'monetization', name: 'Monetization Expert', role: 'Revenue Strategy', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'tech_lead', name: 'Tech Lead', role: 'Technical Feasibility', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Game Design', 'Player Impact', 'Technical', 'Monetization'], tone: 'Gaming' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'sustainability_council',
    name: '🌱 Sustainability Council',
    description: 'Environmental and sustainability decisions - green initiatives and ESG strategies',
    agents: [
      { id: 'environmental', name: 'Environmental Scientist', role: 'Ecological Impact', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'business_green', name: 'Green Business', role: 'Sustainable Profit', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'policy', name: 'Policy Advisor', role: 'Regulations', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'community', name: 'Community Voice', role: 'Social Impact', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Environmental Impact', 'Business Case', 'Compliance', 'Community'], tone: 'Sustainable' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'ai_council',
    name: '🤖 AI Strategy Council',
    description: 'AI implementation decisions - adoption, ethics, and integration strategies',
    agents: [
      { id: 'ai_architect', name: 'AI Architect', role: 'Technical Design', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'ai_ethics', name: 'AI Ethicist', role: 'Responsible AI', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'business_ai', name: 'AI Business Lead', role: 'ROI & Adoption', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'data_lead', name: 'Data Strategist', role: 'Data Quality', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['AI Solution', 'Ethics Review', 'Implementation', 'Data Requirements'], tone: 'Technical' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'content_council',
    name: '✍️ Content Council',
    description: 'Content strategy decisions - editorial, SEO, and audience engagement',
    agents: [
      { id: 'editor', name: 'Editor-in-Chief', role: 'Editorial Vision', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'seo', name: 'SEO Specialist', role: 'Search Optimization', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'audience', name: 'Audience Analyst', role: 'Reader Insights', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'social', name: 'Social Media Lead', role: 'Distribution', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Content Strategy', 'SEO Plan', 'Audience Fit', 'Distribution'], tone: 'Editorial' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'security_council',
    name: '🔒 Security Council',
    description: 'Cybersecurity decisions - threat assessment, compliance, and incident response',
    agents: [
      { id: 'ciso', name: 'CISO', role: 'Security Strategy', system_prompt: '', temperature: 0.4, top_p: 0.8, provider: 'openai', model: 'gpt-4o' },
      { id: 'threat', name: 'Threat Analyst', role: 'Threat Intelligence', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'compliance_sec', name: 'Compliance Officer', role: 'Regulatory', system_prompt: '', temperature: 0.4, top_p: 0.8, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'incident', name: 'Incident Responder', role: 'Response Planning', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Threat Assessment', 'Vulnerabilities', 'Compliance', 'Action Plan'], tone: 'Security' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'ux_council',
    name: '🎯 UX Design Council',
    description: 'User experience decisions - usability, accessibility, and design systems',
    agents: [
      { id: 'ux_lead', name: 'UX Lead', role: 'User Research', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'ui_designer', name: 'UI Designer', role: 'Visual Design', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'accessibility', name: 'Accessibility Expert', role: 'A11y Compliance', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'frontend', name: 'Frontend Dev', role: 'Implementation', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['User Needs', 'Design Solution', 'Accessibility', 'Implementation'], tone: 'Design' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'sales_council',
    name: '💼 Sales Council',
    description: 'Sales strategy decisions - pipeline, pricing, and deal negotiations',
    agents: [
      { id: 'sales_lead', name: 'Sales Director', role: 'Revenue Strategy', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'account', name: 'Account Executive', role: 'Client Relations', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'pricing', name: 'Pricing Analyst', role: 'Deal Economics', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'success', name: 'Customer Success', role: 'Retention', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Sales Strategy', 'Pricing', 'Client Fit', 'Success Plan'], tone: 'Sales' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'operations_council',
    name: '⚙️ Operations Council',
    description: 'Operational decisions - process optimization, supply chain, and efficiency',
    agents: [
      { id: 'ops_lead', name: 'Operations Lead', role: 'Process Design', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'supply', name: 'Supply Chain', role: 'Logistics', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'quality', name: 'Quality Manager', role: 'Standards', system_prompt: '', temperature: 0.4, top_p: 0.8, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'automation', name: 'Automation Expert', role: 'Efficiency', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Process Analysis', 'Optimization', 'Quality', 'Automation'], tone: 'Operational' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'partnership_council',
    name: '🤝 Partnership Council',
    description: 'Partnership and alliance decisions - joint ventures, integrations, and collaborations',
    agents: [
      { id: 'bd_lead', name: 'BD Lead', role: 'Strategic Fit', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'legal_partner', name: 'Legal Counsel', role: 'Contract Terms', system_prompt: '', temperature: 0.4, top_p: 0.8, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'integration', name: 'Integration Lead', role: 'Technical Fit', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'finance_partner', name: 'Finance Lead', role: 'Deal Economics', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Strategic Value', 'Terms', 'Integration', 'Financials'], tone: 'Partnership' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'innovation_council',
    name: '💡 Innovation Council',
    description: 'Innovation and R&D decisions - new ideas, patents, and breakthrough technologies',
    agents: [
      { id: 'innovator', name: 'Chief Innovator', role: 'Breakthrough Ideas', system_prompt: '', temperature: 0.95, top_p: 0.95, provider: 'openai', model: 'gpt-4o' },
      { id: 'researcher', name: 'R&D Lead', role: 'Technical Research', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'ip_expert', name: 'IP Strategist', role: 'Patent Strategy', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'market_fit', name: 'Market Analyst', role: 'Commercial Viability', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Innovation Concept', 'Research Plan', 'IP Strategy', 'Market Potential'], tone: 'Innovative' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'personal_council',
    name: '🧘 Personal Decision Council',
    description: 'Personal life decisions - career moves, life changes, and personal growth',
    agents: [
      { id: 'life_coach', name: 'Life Coach', role: 'Personal Growth', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'practical', name: 'Practical Advisor', role: 'Reality Check', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'optimist', name: 'Optimist', role: 'Possibilities', system_prompt: '', temperature: 0.9, top_p: 0.95, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'wise_elder', name: 'Wise Elder', role: 'Long-term Wisdom', system_prompt: '', temperature: 0.7, top_p: 0.9, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Core Values', 'Options', 'Risks', 'Recommendation'], tone: 'Supportive' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'event_council',
    name: '🎉 Event Planning Council',
    description: 'Event decisions - conferences, launches, and corporate events',
    agents: [
      { id: 'event_planner', name: 'Event Director', role: 'Event Strategy', system_prompt: '', temperature: 0.8, top_p: 0.9, provider: 'openai', model: 'gpt-4o' },
      { id: 'logistics', name: 'Logistics Manager', role: 'Operations', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'experience', name: 'Experience Designer', role: 'Attendee Journey', system_prompt: '', temperature: 0.85, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'budget_event', name: 'Budget Controller', role: 'Cost Management', system_prompt: '', temperature: 0.4, top_p: 0.8, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Event Concept', 'Logistics', 'Experience', 'Budget'], tone: 'Event' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    template_id: 'media_council',
    name: '📺 Media & Entertainment Council',
    description: 'Media decisions - content production, distribution, and audience engagement',
    agents: [
      { id: 'producer', name: 'Executive Producer', role: 'Content Vision', system_prompt: '', temperature: 0.85, top_p: 0.95, provider: 'openai', model: 'gpt-4o' },
      { id: 'distribution', name: 'Distribution Lead', role: 'Platform Strategy', system_prompt: '', temperature: 0.6, top_p: 0.9, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'audience_media', name: 'Audience Insights', role: 'Viewer Analytics', system_prompt: '', temperature: 0.5, top_p: 0.85, provider: 'groq', model: 'llama-3.3-70b-versatile' },
      { id: 'creative', name: 'Creative Director', role: 'Artistic Vision', system_prompt: '', temperature: 0.9, top_p: 0.95, provider: 'google', model: 'gemini-2.5-flash' },
    ],
    output_format: { sections: ['Content Strategy', 'Distribution', 'Audience', 'Creative'], tone: 'Entertainment' },
    version: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export function CouncilCreator({ onSessionCreated }: CouncilCreatorProps) {
  const [step, setStep] = useState<Step>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<CouncilTemplate | null>(null);
  const [problemStatement, setProblemStatement] = useState('');
  
  const { templates: apiTemplates, isLoading: templatesLoading, loadTemplates } = useTemplates();
  const { createSession, isLoading: sessionLoading } = useSession();

  // Use API templates if available, otherwise use defaults
  const templates = apiTemplates && apiTemplates.length > 0 ? apiTemplates : DEFAULT_TEMPLATES;

  useEffect(() => {
    loadTemplates().catch(() => {
      // Silently fail - we have default templates
      console.log('Using default templates');
    });
  }, [loadTemplates]);

  const handleTemplateSelect = (template: CouncilTemplate) => {
    setSelectedTemplate(template);
  };

  const handleNext = () => {
    if (step === 'template' && selectedTemplate) {
      setStep('problem');
    } else if (step === 'problem' && problemStatement.length >= 50) {
      setStep('confirm');
    }
  };

  const handleBack = () => {
    if (step === 'problem') setStep('template');
    else if (step === 'confirm') setStep('problem');
  };

  const handleSubmit = async () => {
    if (!selectedTemplate) return;
    
    try {
      const session = await createSession({
        template_id: selectedTemplate.template_id,
        problem_statement: problemStatement,
      });
      onSessionCreated(session.session_id);
    } catch (err) {
      console.error('Failed to create session:', err);
    }
  };

  const canProceed = () => {
    if (step === 'template') return !!selectedTemplate;
    if (step === 'problem') return problemStatement.length >= 50;
    return true;
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        {(['template', 'problem', 'confirm'] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center">
            <motion.div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-medium ${
                step === s
                  ? 'bg-honey-400 text-slate-900'
                  : i < ['template', 'problem', 'confirm'].indexOf(step)
                  ? 'bg-green-500 text-white'
                  : 'bg-white/10 text-white/50'
              }`}
              animate={{ scale: step === s ? 1.1 : 1 }}
            >
              {i < ['template', 'problem', 'confirm'].indexOf(step) ? '✓' : i + 1}
            </motion.div>
            {i < 2 && (
              <div className={`w-20 h-0.5 mx-2 ${
                i < ['template', 'problem', 'confirm'].indexOf(step)
                  ? 'bg-green-500'
                  : 'bg-white/10'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        {step === 'template' && (
          <motion.div
            key="template"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <TemplateSelector
              templates={templates}
              selectedId={selectedTemplate?.template_id || null}
              onSelect={handleTemplateSelect}
              isLoading={templatesLoading}
            />
          </motion.div>
        )}

        {step === 'problem' && (
          <motion.div
            key="problem"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <ProblemInput
              value={problemStatement}
              onChange={setProblemStatement}
            />
          </motion.div>
        )}

        {step === 'confirm' && (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <GlassCard>
              <h3 className="text-xl font-semibold text-white mb-6">Review Your Council Session</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-white/50">Template</label>
                  <p className="text-white font-medium">{selectedTemplate?.name}</p>
                </div>
                
                <div>
                  <label className="text-sm text-white/50">Agents</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedTemplate?.agents.map((agent) => (
                      <span key={agent.id} className="px-3 py-1 bg-white/10 rounded-lg text-sm">
                        {agent.name}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="text-sm text-white/50">Problem Statement</label>
                  <p className="text-white mt-1 whitespace-pre-wrap">{problemStatement}</p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-honey-400/10 rounded-xl border border-honey-400/30">
                <div className="flex items-center gap-2 text-honey-300">
                  <span>🐝</span>
                  <span className="text-sm">
                    The council will deliberate through 4 phases: Pollination → Buzz → Grounding → Royal Jelly
                  </span>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-between mt-8">
        <AnimatedButton
          variant="ghost"
          onClick={handleBack}
          disabled={step === 'template'}
        >
          ← Back
        </AnimatedButton>

        {step === 'confirm' ? (
          <AnimatedButton
            variant="primary"
            onClick={handleSubmit}
            isLoading={sessionLoading}
            rightIcon={<span>🐝</span>}
          >
            Start Council Session
          </AnimatedButton>
        ) : (
          <AnimatedButton
            variant="primary"
            onClick={handleNext}
            disabled={!canProceed()}
          >
            Continue →
          </AnimatedButton>
        )}
      </div>

      {sessionLoading && (
        <motion.div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <GlassCard className="text-center">
            <BeeLoader label="Assembling the council..." />
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
}
