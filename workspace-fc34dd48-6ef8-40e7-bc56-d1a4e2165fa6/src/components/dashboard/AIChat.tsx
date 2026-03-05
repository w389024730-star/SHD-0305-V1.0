'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { 
  Send, 
  User, 
  Loader2, 
  Sparkles,
  AlertCircle,
  Trash2,
  ChevronDown,
  Bot,
  Plus,
  X,
  BarChart3,
  TrendingUp,
  Calendar,
  Pencil
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { DailyData, Campaign, SKU } from '@/lib/types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

interface Agent {
  id: string;
  name: string;
  description: string;
  avatar: string;
  icon: React.ReactElement;
  color: string;
  systemPrompt: string;
  isCustom?: boolean;
}

interface AIChatProps {
  dailyData?: DailyData[];
  campaigns?: Campaign[];
  skus?: SKU[];
  metrics?: {
    totalSales: number;
    totalSpend: number;
    overallRoas: number;
    totalOrders: number;
    totalVisitors: number;
  };
  dateRange?: {
    start: string;
    end: string;
  };
}

const DEFAULT_AGENTS: Agent[] = [
  {
    id: 'sam',
    name: 'Sam',
    description: '广告数据分析专家',
    avatar: '/ai-avatar.jpg',
    icon: <Sparkles className="w-4 h-4" />,
    color: 'from-purple-500 to-pink-500',
    systemPrompt: `你是一个专业的广告数据分析助手。你精通电商广告投放策略、ROAS分析、转化率优化等领域。
你的任务是帮助用户分析广告数据、提供优化建议、解答广告投放相关问题。
请用专业但易懂的语言回答问题，并提供具体的数据分析建议。回答时请使用中文。`
  },
];

const AGENT_COLORS = [
  'from-purple-500 to-pink-500',
  'from-blue-500 to-cyan-500',
  'from-green-500 to-emerald-500',
  'from-orange-500 to-yellow-500',
  'from-red-500 to-rose-500',
  'from-indigo-500 to-violet-500',
  'from-teal-500 to-cyan-500',
  'from-amber-500 to-orange-500',
];

const MODEL_OPTIONS = [
  { value: 'qwen-plus', label: 'Qwen Plus', description: '推荐 - 均衡性能' },
  { value: 'qwen-turbo', label: 'Qwen Turbo', description: '快速响应' },
  { value: 'qwen-max', label: 'Qwen Max', description: '最强性能' },
  { value: 'qwen3-max', label: 'Qwen3 Max', description: '最新版本' },
  { value: 'deepseek-v3.2', label: 'DeepSeek V3', description: '深度思考' },
];

export function AIChat({ dailyData = [], campaigns = [], skus = [], metrics, dateRange }: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState('qwen-plus');
  const [showModelSelect, setShowModelSelect] = useState(false);
  const [agents, setAgents] = useState<Agent[]>(DEFAULT_AGENTS);
  const [selectedAgent, setSelectedAgent] = useState<Agent>(agents[0]);
  const [showAgentSelect, setShowAgentSelect] = useState(false);
  const [showDataSelector, setShowDataSelector] = useState(false);
  
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentDescription, setNewAgentDescription] = useState('');
  const [newAgentPrompt, setNewAgentPrompt] = useState('');
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const agentSelectRef = useRef<HTMLDivElement>(null);

  const generateDataContext = useMemo(() => {
    if (dailyData.length === 0) return '';
    
    const sortedData = [...dailyData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const last7Days = sortedData.slice(-7);
    const previous7Days = sortedData.slice(-14, -7);
    
    const last7DaysSales = last7Days.reduce((sum, d) => sum + d.sales, 0);
    const last7DaysSpend = last7Days.reduce((sum, d) => sum + d.spend, 0);
    const last7DaysOrders = last7Days.reduce((sum, d) => sum + d.purchases, 0);
    const last7DaysVisitors = last7Days.reduce((sum, d) => sum + d.visitors, 0);
    const last7DaysRoas = last7DaysSpend > 0 ? last7DaysSales / last7DaysSpend : 0;
    
    const prev7DaysSales = previous7Days.reduce((sum, d) => sum + d.sales, 0);
    const prev7DaysSpend = previous7Days.reduce((sum, d) => sum + d.spend, 0);
    const prev7DaysOrders = previous7Days.reduce((sum, d) => sum + d.purchases, 0);
    const prev7DaysVisitors = previous7Days.reduce((sum, d) => sum + d.visitors, 0);
    const prev7DaysRoas = prev7DaysSpend > 0 ? prev7DaysSales / prev7DaysSpend : 0;
    
    const salesChange = prev7DaysSales > 0 ? ((last7DaysSales - prev7DaysSales) / prev7DaysSales * 100).toFixed(1) : '0';
    const spendChange = prev7DaysSpend > 0 ? ((last7DaysSpend - prev7DaysSpend) / prev7DaysSpend * 100).toFixed(1) : '0';
    const ordersChange = prev7DaysOrders > 0 ? ((last7DaysOrders - prev7DaysOrders) / prev7DaysOrders * 100).toFixed(1) : '0';
    const visitorsChange = prev7DaysVisitors > 0 ? ((last7DaysVisitors - prev7DaysVisitors) / prev7DaysVisitors * 100).toFixed(1) : '0';
    const roasChange = prev7DaysRoas > 0 ? ((last7DaysRoas - prev7DaysRoas) / prev7DaysRoas * 100).toFixed(1) : '0';
    
    const topCampaigns = [...campaigns]
      .sort((a, b) => b.roas - a.roas)
      .slice(0, 5)
      .map(c => ({ name: c.name, roas: c.roas.toFixed(2), sales: Math.round(c.sales), spend: Math.round(c.spend) }));
    
    const topSkus = [...skus]
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5)
      .map(s => ({ name: s.name, sales: Math.round(s.sales), orders: s.orders, avgPrice: s.avgPrice }));

    return JSON.stringify({
      dateRange: {
        start: last7Days[0]?.date || '',
        end: last7Days[last7Days.length - 1]?.date || '',
        previousStart: previous7Days[0]?.date || '',
        previousEnd: previous7Days[previous7Days.length - 1]?.date || ''
      },
      currentPeriod: {
        sales: Math.round(last7DaysSales),
        spend: Math.round(last7DaysSpend),
        orders: last7DaysOrders,
        visitors: last7DaysVisitors,
        roas: parseFloat(last7DaysRoas.toFixed(2)),
        dailyData: last7Days.map(d => ({
          date: d.date,
          sales: Math.round(d.sales),
          spend: Math.round(d.spend),
          orders: d.purchases,
          visitors: d.visitors,
          roas: d.spend > 0 ? parseFloat((d.sales / d.spend).toFixed(2)) : 0
        }))
      },
      previousPeriod: {
        sales: Math.round(prev7DaysSales),
        spend: Math.round(prev7DaysSpend),
        orders: prev7DaysOrders,
        visitors: prev7DaysVisitors,
        roas: parseFloat(prev7DaysRoas.toFixed(2))
      },
      changes: {
        sales: `${salesChange}%`,
        spend: `${spendChange}%`,
        orders: `${ordersChange}%`,
        visitors: `${visitorsChange}%`,
        roas: `${roasChange}%`
      },
      topCampaigns,
      topSkus
    }, null, 2);
  }, [dailyData, campaigns, skus]);

  const quickPrompts = [
    { label: '近7天数据分析', prompt: '请分析近7天的广告数据表现，包括销售额、广告花费、ROAS等关键指标，并与上周进行环比分析' },
    { label: 'Campaign表现', prompt: '请分析表现最好的Campaign，并给出优化建议' },
    { label: 'SKU分析', prompt: '请分析各SKU的销售表现，找出表现最好和需要改进的SKU' },
    { label: '优化建议', prompt: '基于当前数据，请给出广告投放优化建议' },
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px';
    }
  }, [input]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (agentSelectRef.current && !agentSelectRef.current.contains(event.target as Node)) {
        setShowAgentSelect(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const createAgent = () => {
    if (!newAgentName.trim() || !newAgentPrompt.trim()) return;
    
    if (editingAgent) {
      setAgents(prev => prev.map(a => 
        a.id === editingAgent.id 
          ? { 
              ...a, 
              name: newAgentName.trim(),
              description: newAgentDescription.trim() || '自定义智能体',
              systemPrompt: newAgentPrompt.trim()
            }
          : a
      ));
      if (selectedAgent.id === editingAgent.id) {
        setSelectedAgent({ ...editingAgent, name: newAgentName.trim(), description: newAgentDescription.trim(), systemPrompt: newAgentPrompt.trim() });
      }
    } else {
      const colorIndex = agents.length % AGENT_COLORS.length;
      const newAgent: Agent = {
        id: `custom-${Date.now()}`,
        name: newAgentName.trim(),
        description: newAgentDescription.trim() || '自定义智能体',
        avatar: '',
        icon: <Bot className="w-4 h-4" />,
        color: AGENT_COLORS[colorIndex],
        systemPrompt: newAgentPrompt.trim(),
        isCustom: true,
      };
      
      setAgents(prev => [...prev, newAgent]);
      setSelectedAgent(newAgent);
    }
    
    setShowCreateDialog(false);
    setEditingAgent(null);
    setNewAgentName('');
    setNewAgentDescription('');
    setNewAgentPrompt('');
  };

  const editAgent = (agent: Agent) => {
    setEditingAgent(agent);
    setNewAgentName(agent.name);
    setNewAgentDescription(agent.description);
    setNewAgentPrompt(agent.systemPrompt);
    setShowCreateDialog(true);
  };

  const deleteAgent = (agentId: string) => {
    const agentToDelete = agents.find(a => a.id === agentId);
    if (!agentToDelete?.isCustom) return;
    
    setAgents(prev => prev.filter(a => a.id !== agentId));
    if (selectedAgent.id === agentId) {
      setSelectedAgent(agents[0]);
    }
  };

  const sendMessage = async (withData: boolean = false) => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    const assistantMessageId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    };

    setMessages(prev => [...prev, userMessage, assistantMessage]);
    setInput('');
    setError(null);
    setIsLoading(true);

    try {
      const messageContent = withData && generateDataContext 
        ? `${input.trim()}\n\n以下是相关的广告数据（JSON格式）：\n\`\`\`json\n${generateDataContext}\n\`\`\``
        : input.trim();

      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
          model: selectedModel,
          systemPrompt: selectedAgent.systemPrompt,
          dataContext: withData ? generateDataContext : undefined,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '请求失败');
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('无法读取响应流');
      }

      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim() !== '');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.content;
              if (content) {
                fullContent += content;
                setMessages(prev => prev.map(m => 
                  m.id === assistantMessageId 
                    ? { ...m, content: fullContent }
                    : m
                ));
              }
            } catch {
              // Skip invalid JSON
            }
          }
        }
      }

      setMessages(prev => prev.map(m => 
        m.id === assistantMessageId 
          ? { ...m, isStreaming: false }
          : m
      ));

    } catch (err) {
      console.error('Chat error:', err);
      setError(err instanceof Error ? err.message : '发送失败，请重试');
      setMessages(prev => prev.filter(m => m.id !== assistantMessageId));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInput(prompt);
    setTimeout(() => {
      sendMessage(true);
    }, 100);
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  const selectedModelInfo = MODEL_OPTIONS.find(m => m.value === selectedModel);

  return (
    <div className="flex flex-col h-full bg-white rounded-lg border border-border">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center",
            selectedAgent.color
          )}>
            {selectedAgent.icon}
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">{selectedAgent.name}</h3>
            <p className="text-xs text-muted-foreground">{selectedAgent.description}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Model Selector */}
          <div className="relative">
            <button
              onClick={() => setShowModelSelect(!showModelSelect)}
              className="flex items-center gap-1 px-2 py-1 text-xs rounded-md border border-border hover:bg-muted/50 transition-colors"
            >
              <span className="text-muted-foreground">{selectedModelInfo?.label}</span>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>
            
            {showModelSelect && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-border rounded-lg shadow-lg z-10 py-1">
                {MODEL_OPTIONS.map(option => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSelectedModel(option.value);
                      setShowModelSelect(false);
                    }}
                    className={cn(
                      "w-full px-3 py-2 text-left hover:bg-muted/50 transition-colors",
                      selectedModel === option.value && "bg-muted/50"
                    )}
                  >
                    <div className="text-xs font-medium">{option.label}</div>
                    <div className="text-xs text-muted-foreground">{option.description}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          {/* Clear Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearChat}
            disabled={messages.length === 0}
            className="h-8 w-8 p-0"
          >
            <Trash2 className="w-4 h-4 text-muted-foreground" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center mb-4 overflow-hidden">
              {selectedAgent.avatar ? (
                <Image 
                  src={selectedAgent.avatar} 
                  alt={selectedAgent.name} 
                  width={64} 
                  height={64}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className={cn("w-full h-full bg-gradient-to-br flex items-center justify-center", selectedAgent.color)}>
                  {selectedAgent.icon}
                </div>
              )}
            </div>
            <h4 className="font-medium text-foreground mb-2">开始对话</h4>
            <p className="text-sm text-muted-foreground max-w-[280px]">
              {selectedAgent.description}，可以帮助你解决问题
            </p>
            
            {generateDataContext && (
              <div className="mt-4 w-full max-w-[320px]">
                <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                  <BarChart3 className="w-3 h-3" />
                  快捷数据分析
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {quickPrompts.map((qp) => (
                    <button
                      key={qp.label}
                      onClick={() => handleQuickPrompt(qp.prompt)}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-3 py-2 text-xs bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors text-left disabled:opacity-50"
                    >
                      <TrendingUp className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{qp.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            <div className="mt-6 space-y-2 w-full max-w-[280px]">
              <p className="text-xs text-muted-foreground">你可以问我：</p>
              <div className="flex flex-wrap gap-2">
                {['如何提高ROAS?', '分析Campaign表现', '优化建议'].map(q => (
                  <button
                    key={q}
                    onClick={() => setInput(q)}
                    className="px-3 py-1.5 text-xs bg-muted/50 rounded-full hover:bg-muted transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-3",
                message.role === 'user' ? "flex-row-reverse" : ""
              )}
            >
              <div className={cn(
                "flex flex-col items-center gap-1",
                message.role === 'user' && "items-end"
              )}>
                {message.role === 'assistant' && (
                  <span className="text-xs font-medium text-muted-foreground">{selectedAgent.name}</span>
                )}
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden",
                    message.role === 'user'
                      ? "bg-primary"
                      : "bg-gradient-to-br from-purple-100 to-pink-100"
                  )}
                >
                  {message.role === 'user' ? (
                    <User className="w-4 h-4 text-white" />
                  ) : selectedAgent.avatar ? (
                    <Image 
                      src={selectedAgent.avatar} 
                      alt={selectedAgent.name} 
                      width={32} 
                      height={32}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className={cn("w-full h-full bg-gradient-to-br flex items-center justify-center", selectedAgent.color)}>
                      {selectedAgent.icon}
                    </div>
                  )}
                </div>
              </div>
              <div
                className={cn(
                  "flex-1 max-w-[80%] rounded-lg px-4 py-3",
                  message.role === 'user'
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50"
                )}
              >
                <p className="text-sm whitespace-pre-wrap">
                  {message.content}
                  {message.isStreaming && (
                    <span className="inline-block w-1.5 h-4 ml-0.5 bg-purple-500 animate-pulse" />
                  )}
                </p>
                <p
                  className={cn(
                    "text-xs mt-1",
                    message.role === 'user'
                      ? "text-primary-foreground/70"
                      : "text-muted-foreground"
                  )}
                >
                  {message.timestamp.toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))
        )}
        
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}
      </div>

      {/* Agent Selector - Above Input */}
      <div className="px-4 py-2 border-t border-border/50">
        <div ref={agentSelectRef} className="relative">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {agents.map((agent) => (
              <div key={agent.id} className="relative group">
                <button
                  onClick={() => setSelectedAgent(agent)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all flex-shrink-0",
                    selectedAgent.id === agent.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:bg-muted/50"
                  )}
                >
                  <div className={cn(
                    "w-5 h-5 rounded-full bg-gradient-to-br flex items-center justify-center",
                    agent.color
                  )}>
                    {agent.icon}
                  </div>
                  <span className="text-xs font-medium">{agent.name}</span>
                </button>
                {agent.isCustom && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteAgent(agent.id);
                    }}
                    className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
                {agent.isCustom && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      editAgent(agent);
                    }}
                    className="absolute -top-1 left-1 w-4 h-4 bg-blue-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Pencil className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            ))}
            
            {/* Create New Agent Button */}
            <button
              onClick={() => setShowCreateDialog(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-dashed border-border hover:bg-muted/50 transition-colors flex-shrink-0"
            >
              <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center">
                <Plus className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-xs font-medium text-muted-foreground">新建智能体</span>
            </button>
          </div>
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`向 ${selectedAgent.name} 提问...`}
            className="flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary min-h-[40px] max-h-[120px]"
            rows={1}
            disabled={isLoading}
          />
          <div className="flex flex-col gap-1">
            <Button
              onClick={() => sendMessage(true)}
              disabled={!input.trim() || isLoading || !generateDataContext}
              className="h-10 px-3 bg-green-600 hover:bg-green-700"
              title="带数据分析发送"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <BarChart3 className="w-4 h-4" />
              )}
            </Button>
          </div>
          <Button
            onClick={() => sendMessage(false)}
            disabled={!input.trim() || isLoading}
            className="h-10 px-4"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          按 Enter 发送，Shift + Enter 换行
        </p>
      </div>

      {/* Create Agent Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={(open) => { if (!open) { setEditingAgent(null); setShowCreateDialog(false); } else { setShowCreateDialog(open); } }}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingAgent ? '编辑智能体' : '新建智能体'}</DialogTitle>
            <DialogDescription>
              {editingAgent ? '编辑 AI 智能体的名称、说明和指令' : '创建一个专属的 AI 智能体，设置名称、说明和指令'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">名称</label>
              <Input
                value={newAgentName}
                onChange={(e) => setNewAgentName(e.target.value)}
                placeholder="给智能体起个名字"
                maxLength={20}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">说明</label>
              <Input
                value={newAgentDescription}
                onChange={(e) => setNewAgentDescription(e.target.value)}
                placeholder="简短描述这个智能体的用途"
                maxLength={50}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">指令</label>
              <textarea
                value={newAgentPrompt}
                onChange={(e) => setNewAgentPrompt(e.target.value)}
                placeholder="设置智能体的角色、专业领域和行为方式..."
                className="w-full h-32 px-3 py-2 text-sm border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
              <p className="text-xs text-muted-foreground">
                例如：你是一个专业的电商客服专家，擅长处理售后问题...
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateDialog(false)}
            >
              取消
            </Button>
            <Button
              onClick={createAgent}
              disabled={!newAgentName.trim() || !newAgentPrompt.trim()}
            >
              {editingAgent ? '保存' : '创建'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
