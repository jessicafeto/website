/**
 * The name is always written in lowercase: "noova". This renders any text
 * with every "noova" forced to lowercase and shielded from CSS uppercase
 * (e.g. in uppercase labels), whatever case it was typed in.
 */
export default function BrandName({ text }: { text: string }) {
  const parts = text.split(/(noova)/i);
  return (
    <>
      {parts.map((p, i) =>
        /^noova$/i.test(p) ? (
          <span key={i} className="brand-name">
            noova
          </span>
        ) : (
          p
        ),
      )}
    </>
  );
}
