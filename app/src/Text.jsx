// Formatare simplă și sigură: doar `cod inline` și **îngroșat**. Fără HTML.
const TOKEN = /(`[^`]+`|\*\*[^*]+\*\*)/g;

export default function Text({ children }) {
  const text = typeof children === 'string' ? children : children == null ? '' : String(children);
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((part, i) => {
        if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) {
          return <code key={i}>{part.slice(1, -1)}</code>;
        }
        if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) {
          // în textul îngroșat poate fi și `cod`
          return <strong key={i}><Text>{part.slice(2, -2)}</Text></strong>;
        }
        return part;
      })}
    </>
  );
}
