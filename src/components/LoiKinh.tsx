// Convert markdown bold/italics to HTML with dynamic theme color
function formatInlineMarkdown(text: string): string {
  let res = text;
  // bold: **text**
  res = res.replace(/\*\*(.*?)\*\*/g, '<strong style="color: var(--color-dark); font-weight: 800;">$1</strong>');
  // italics: *text*
  res = res.replace(/\*(.*?)\*/g, '<em style="opacity: 0.9;">$1</em>');
  // Liturgical cues (Đ., Thưa., X:, Đ:)
  res = res.replace(/^((?:Đ\.|Thưa\.|X:|Đ:))\s*/, '<strong style="color: var(--color-red); font-weight: 800;">$1 </strong>');
  return res;
}

// Elegant Stanza Formatter with clean, solemn spacing
export default function LoiKinh({ content }: { content: string }) {
  const stanzas = content.split(/\n\s*\n/);

  return (
    <div className="loi-kinh">
      {stanzas.map((stanza, sIdx) => {
        const lines = stanza.split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.length === 0) return null;

        // Section header inside content
        if (lines[0].startsWith('### ')) {
          return (
            <div key={sIdx} style={{ margin: '20px 0 10px' }}>
              <h4
                style={{
                  fontSize: '1.1em',
                  fontWeight: 800,
                  color: 'var(--color-red)',
                  margin: 0,
                  paddingBottom: '4px',
                  borderBottom: '1px dashed var(--color-border-subtle)'
                }}
              >
                {lines[0].replace(/^###\s*/, '')}
              </h4>
              {lines.slice(1).map((l, lIdx) => (
                <div key={lIdx} style={{ margin: '4px 0' }} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(l) }} />
              ))}
            </div>
          );
        }

        // Bullet point list stanza
        if (lines[0].startsWith('• ') || lines[0].startsWith('- ')) {
          return (
            <div key={sIdx} style={{ margin: '10px 0', display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {lines.map((l, lIdx) => {
                const cleanText = l.replace(/^[•\-]\s*/, '');
                return (
                  <div key={lIdx} style={{ display: 'flex', gap: '8px', paddingLeft: '4px' }}>
                    <span style={{ color: 'var(--color-red)', fontWeight: 800 }}>•</span>
                    <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cleanText) }} />
                  </div>
                );
              })}
            </div>
          );
        }

        // Standard poetic verse stanza
        return (
          <div key={sIdx} style={{ marginBottom: '1.25rem' }}>
            {lines.map((line, lIdx) => (
              <div
                key={lIdx}
                style={{
                  minHeight: '1.5em',
                  fontStyle: line.startsWith('*') && line.endsWith('*') ? 'italic' : 'normal'
                }}
                dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line) }}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
