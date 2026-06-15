export default function SourceBadge({ source }) {
  if (!source) return null;

  const isGemini = source === 'gemini';
  const label = {
    unavailable: 'Provider unavailable',
    'ai-service': 'AI service',
    deepseek: 'DeepSeek',
    openrouter: 'OpenRouter',
  }[source] || source;

  return (
    <span className={`source-badge ${isGemini ? 'gemini' : ''}`} title={`Data source: ${source}`}>
      {isGemini ? 'Gemini AI' : label}
    </span>
  );
}
