export default function SourceBadge({ source }) {
  if (!source) return null;
  const isGemini = source === 'gemini';
  return (
    <span className={`source-badge ${isGemini ? 'gemini' : ''}`} title={`Data source: ${source}`}>
      {isGemini ? '✨ Gemini AI' : source === 'mock' ? 'Demo data' : source}
    </span>
  );
}
