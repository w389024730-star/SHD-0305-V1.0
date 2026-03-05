import { NextRequest } from 'next/server';

const SUPPORTED_MODELS = [
  'qwen-turbo',
  'qwen-plus', 
  'qwen-max',
  'qwen-flash',
  'qwen-vl-max',
  'deepseek-v3.2',
  'qwen3-max'
];

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, model = 'qwen-plus', systemPrompt, dataContext } = body as { 
      messages: ChatMessage[]; 
      model?: string;
      systemPrompt?: string;
      dataContext?: string;
    };

    const selectedModel = SUPPORTED_MODELS.includes(model) ? model : 'qwen-plus';
    
    const apiKey = process.env.DASHSCOPE_API_KEY;
    if (!apiKey) {
      console.error('DASHSCOPE_API_KEY not found in environment');
      return new Response(
        JSON.stringify({ error: 'API配置错误，请联系管理员' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const defaultSystemPrompt = `你是一个专业的广告数据分析助手。你精通电商广告投放策略、ROAS分析、转化率优化等领域。
你的任务是帮助用户分析广告数据、提供优化建议、解答广告投放相关问题。

请用专业但易懂的语言回答问题，并提供具体的数据分析建议。
回答时请使用中文。

当用户提供JSON格式的数据时，请仔细分析数据并给出专业的见解和建议。`;

    const systemPromptContent = systemPrompt || defaultSystemPrompt;

    const systemPromptMessage: ChatMessage = {
      role: 'system',
      content: systemPromptContent
    };

    let processedMessages = [...messages];
    
    if (dataContext) {
      const lastUserMessage = processedMessages.findLast(m => m.role === 'user');
      if (lastUserMessage) {
        lastUserMessage.content = `${lastUserMessage.content}\n\n以下是相关的广告数据（JSON格式）：\n\`\`\`json\n${dataContext}\n\`\`\``;
      }
    }

    const allMessages = [systemPromptMessage, ...processedMessages];

    console.log(`Calling DashScope API with model: ${selectedModel} (streaming)`);

    const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: allMessages,
        temperature: 0.7,
        max_tokens: 4096,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DashScope API error:', response.status, errorText);
      return new Response(
        JSON.stringify({ error: `AI服务暂时不可用 (${response.status})` }),
        { status: response.status, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n').filter(line => line.trim() !== '');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') {
                  controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                  continue;
                }

                try {
                  const parsed = JSON.parse(data);
                  const content = parsed.choices?.[0]?.delta?.content;
                  if (content) {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
                  }
                } catch {
                  // Skip invalid JSON
                }
              }
            }
          }
        } catch (error) {
          console.error('Stream error:', error);
        } finally {
          reader.releaseLock();
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('AI Chat API error:', error);
    return new Response(
      JSON.stringify({ error: '抱歉，网络连接出现问题，请稍后重试。' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
