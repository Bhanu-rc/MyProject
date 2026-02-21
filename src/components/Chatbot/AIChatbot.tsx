import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, User, Globe } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { languages, translations, LanguageCode } from '../../lib/languages';

interface Message {
  id: string;
  message: string;
  is_bot: boolean;
  created_at: string;
}

interface AIChatbotProps {
  userId: string;
}

export default function AIChatbot({ userId }: AIChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadLanguagePreference();
  }, [userId]);

  useEffect(() => {
    if (isOpen && !conversationId) {
      initConversation();
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadLanguagePreference = async () => {
    try {
      const { data } = await supabase
        .from('language_preferences')
        .select('language_code')
        .eq('user_id', userId)
        .maybeSingle();

      if (data) {
        setLanguage(data.language_code as LanguageCode);
      }
    } catch (error) {
      console.error('Error loading language preference:', error);
    }
  };

  const changeLanguage = async (newLang: LanguageCode) => {
    setLanguage(newLang);
    setShowLanguageMenu(false);

    try {
      const { data: existing } = await supabase
        .from('language_preferences')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('language_preferences')
          .update({ language_code: newLang })
          .eq('user_id', userId);
      } else {
        await supabase
          .from('language_preferences')
          .insert({ user_id: userId, language_code: newLang });
      }
    } catch (error) {
      console.error('Error saving language preference:', error);
    }
  };

  const t = (key: string): string => {
    return (translations[language] as Record<string, string>)[key] || (translations['en'] as Record<string, string>)[key] || '';
  };

  const initConversation = async () => {
    try {
      const { data: existing } = await supabase
        .from('chat_conversations')
        .select('id')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existing) {
        setConversationId(existing.id);
        loadMessages(existing.id);
      } else {
        const { data: newConv, error } = await supabase
          .from('chat_conversations')
          .insert({ user_id: userId })
          .select()
          .single();

        if (error) throw error;
        setConversationId(newConv.id);

        const welcomeMsg = {
          conversation_id: newConv.id,
          message: t('hello'),
          is_bot: true,
        };

        const { data: msg, error: msgError } = await supabase
          .from('chat_messages')
          .insert(welcomeMsg)
          .select()
          .single();

        if (msgError) throw msgError;
        setMessages([msg]);
      }
    } catch (error) {
      console.error('Error initializing conversation:', error);
    }
  };

  const loadMessages = async (convId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', convId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const getBotResponse = (userMessage: string): string => {
    const lowerMsg = userMessage.toLowerCase();

    if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey') ||
        lowerMsg.includes('नमस्ते') || lowerMsg.includes('வணக்கம்') || lowerMsg.includes('హలో')) {
      return t('hello');
    }

    if (lowerMsg.includes('product') || lowerMsg.includes('buy') || lowerMsg.includes('purchase') ||
        lowerMsg.includes('उत्पाद') || lowerMsg.includes('பொருள்') || lowerMsg.includes('ఉత్పత్తి')) {
      return t('product_info');
    }

    if (lowerMsg.includes('order') || lowerMsg.includes('delivery') ||
        lowerMsg.includes('ऑर्डर') || lowerMsg.includes('ஆர்டர்') || lowerMsg.includes('ఆర్డర్')) {
      return t('order_tracking');
    }

    if (lowerMsg.includes('water') || lowerMsg.includes('watering') ||
        lowerMsg.includes('पानी') || lowerMsg.includes('நீர்') || lowerMsg.includes('నీరు')) {
      return t('watering_tips');
    }

    if (lowerMsg.includes('plant care') || lowerMsg.includes('how to grow') ||
        lowerMsg.includes('देखभाल') || lowerMsg.includes('பராமரிப்பு') || lowerMsg.includes('సంరక్షణ')) {
      return t('plant_care');
    }

    if (lowerMsg.includes('fertilizer') || lowerMsg.includes('nutrients') ||
        lowerMsg.includes('खाद') || lowerMsg.includes('உரம்') || lowerMsg.includes('సారం')) {
      return t('fertilizer_info');
    }

    if (lowerMsg.includes('payment') || lowerMsg.includes('pay') ||
        lowerMsg.includes('भुगतान') || lowerMsg.includes('பணம்') || lowerMsg.includes('చెల్లింపు')) {
      return t('payment_methods');
    }

    if (lowerMsg.includes('help') || lowerMsg.includes('support') ||
        lowerMsg.includes('मदद') || lowerMsg.includes('உதவி') || lowerMsg.includes('సహాయం')) {
      return t('help_available');
    }

    if (lowerMsg.includes('price') || lowerMsg.includes('cost') ||
        lowerMsg.includes('कीमत') || lowerMsg.includes('விலை') || lowerMsg.includes('ధర')) {
      return t('pricing');
    }

    return t('default_response');
  };

  const handleSend = async () => {
    if (!inputMessage.trim() || !conversationId) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setLoading(true);

    try {
      const { data: userMsg, error: userError } = await supabase
        .from('chat_messages')
        .insert({
          conversation_id: conversationId,
          message: userMessage,
          is_bot: false,
        })
        .select()
        .single();

      if (userError) throw userError;

      setMessages(prev => [...prev, userMsg]);

      await new Promise(resolve => setTimeout(resolve, 500));

      const botResponse = getBotResponse(userMessage);

      const { data: botMsg, error: botError } = await supabase
        .from('chat_messages')
        .insert({
          conversation_id: conversationId,
          message: botResponse,
          is_bot: true,
        })
        .select()
        .single();

      if (botError) throw botError;

      setMessages(prev => [...prev, botMsg]);

      await supabase
        .from('chat_conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', conversationId);
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-green-600 text-white p-4 rounded-full shadow-lg hover:bg-green-700 transition-all hover:scale-110 z-40"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-gray-200">
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-4 rounded-t-2xl flex items-center justify-between text-white relative">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-full">
                <Bot className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-bold">{t('chat_title')}</h3>
                <p className="text-xs text-green-100">{t('chat_subtitle')}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <button
                  onClick={() => setShowLanguageMenu(!showLanguageMenu)}
                  className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
                  title="Change language"
                >
                  <Globe className="w-5 h-5" />
                </button>
                {showLanguageMenu && (
                  <div className="absolute right-0 top-full mt-2 bg-white text-gray-800 rounded-lg shadow-lg z-50">
                    {(Object.entries(languages) as Array<[LanguageCode, string]>).map(([code, name]) => (
                      <button
                        key={code}
                        onClick={() => changeLanguage(code)}
                        className={`block w-full text-left px-4 py-2 hover:bg-green-50 ${
                          language === code ? 'bg-green-100 font-bold' : ''
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.is_bot ? 'justify-start' : 'justify-end'}`}
              >
                {msg.is_bot && (
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-green-600" />
                  </div>
                )}
                <div
                  className={`max-w-[75%] p-3 rounded-2xl ${
                    msg.is_bot
                      ? 'bg-white text-gray-800 shadow-sm'
                      : 'bg-green-600 text-white'
                  }`}
                >
                  <p className="text-sm whitespace-pre-line">{msg.message}</p>
                </div>
                {!msg.is_bot && (
                  <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-2 justify-start">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <Bot className="w-5 h-5 text-green-600" />
                </div>
                <div className="bg-white p-3 rounded-2xl shadow-sm">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t bg-white rounded-b-2xl">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder={t('type_message')}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500"
                disabled={loading}
              />
              <button
                onClick={handleSend}
                disabled={loading || !inputMessage.trim()}
                className="bg-green-600 text-white p-2 rounded-full hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
