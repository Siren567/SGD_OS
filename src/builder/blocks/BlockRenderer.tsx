import type { BackgroundStyle, Block, Project } from '@/types/project';

const bgClass: Record<BackgroundStyle, string> = {
  light: 'bg-white text-zinc-900',
  soft: 'bg-zinc-50 text-zinc-900',
  dark: 'bg-zinc-950 text-white',
  brand: 'text-white',
  gradient: 'text-white',
};

function bgStyle(b: Block, theme: Project['theme']): React.CSSProperties {
  if (b.background === 'brand') return { background: theme.primaryColor };
  if (b.background === 'gradient')
    return { background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.accentColor})` };
  return {};
}

function CTA({ block, theme }: { block: Block; theme: Project['theme'] }) {
  if (!block.buttonText) return null;
  return (
    <a
      href={block.buttonLink || '#'}
      className="inline-flex items-center justify-center px-6 py-3 rounded-full font-semibold text-sm shadow-lg transition hover:opacity-90"
      style={{ background: theme.primaryColor, color: '#fff' }}
    >
      {block.buttonText}
    </a>
  );
}

function SectionHeader({ block, center = true, light }: { block: Block; center?: boolean; light?: boolean }) {
  return (
    <div className={`mb-8 ${center ? 'text-center' : ''}`}>
      {block.title && (
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">{block.title}</h2>
      )}
      {block.subtitle && (
        <p className={`mt-3 text-base ${light ? 'opacity-80' : 'text-zinc-600'}`}>
          {block.subtitle}
        </p>
      )}
    </div>
  );
}

export default function BlockRenderer({ block, theme }: { block: Block; theme: Project['theme'] }) {
  if (!block.visible) return null;
  const isLight = block.background === 'brand' || block.background === 'gradient' || block.background === 'dark';
  const alignClass = block.alignment === 'left' ? 'text-left' : block.alignment === 'right' ? 'text-right' : 'text-center';
  const spacingClass = block.spacing === 'compact' ? 'py-10' : block.spacing === 'spacious' ? 'py-24' : 'py-16';
  const widthClass = block.width === 'full' ? 'max-w-none' : 'max-w-6xl';
  const wrapper = `${bgClass[block.background]} px-6 md:px-12 py-16`;

  switch (block.type) {
    case 'hero':
      return (
        <section className={`${wrapper} ${spacingClass}`} style={bgStyle(block, theme)}>
          <div className={`max-w-5xl mx-auto ${alignClass}`}>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
              {block.title}
            </h1>
            {block.subtitle && (
              <p className="mt-5 text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
                {block.subtitle}
              </p>
            )}
            {block.image && (
              <img
                src={block.image}
                alt=""
                className="mt-10 mx-auto rounded-2xl shadow-2xl max-h-[420px] object-cover w-full"
              />
            )}
            <div className="mt-8"><CTA block={block} theme={theme} /></div>
          </div>
        </section>
      );

    case 'about':
      return (
        <section className={`${wrapper} ${spacingClass}`} style={bgStyle(block, theme)}>
          <div className={`${widthClass} mx-auto ${alignClass}`}>
            <SectionHeader block={block} center={block.alignment !== 'left'} light={isLight} />
            {block.body && <p className="text-lg leading-relaxed whitespace-pre-line">{block.body}</p>}
          </div>
        </section>
      );

    case 'services':
    case 'features':
      return (
        <section className={`${wrapper} ${spacingClass}`} style={bgStyle(block, theme)}>
          <div className={`${widthClass} mx-auto`}>
            <SectionHeader block={block} center={block.alignment !== 'left'} light={isLight} />
            <div className="grid md:grid-cols-3 gap-5">
              {(block.items ?? []).map((it, i) => (
                <div key={i} className="rounded-2xl p-6 bg-white shadow-md border border-zinc-100">
                  <div className="w-10 h-10 rounded-lg mb-4 border border-white/20" style={{ background: theme.primaryColor }} />
                  <h3 className="text-lg font-bold text-zinc-900">{it.title}</h3>
                  <p className="text-zinc-600 text-sm mt-2 leading-relaxed">{it.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'gallery':
      return (
        <section className={`${wrapper} ${spacingClass}`} style={bgStyle(block, theme)}>
          <div className={`${widthClass} mx-auto`}>
            <SectionHeader block={block} center={block.alignment !== 'left'} light={isLight} />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {(block.items ?? []).map((it, i) => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden bg-zinc-200">
                  {it.image && <img src={it.image} alt="" className="w-full h-full object-cover" />}
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'products':
    case 'pricing':
      return (
        <section className={`${wrapper} ${spacingClass}`} style={bgStyle(block, theme)}>
          <div className={`${widthClass} mx-auto`}>
            <SectionHeader block={block} center={block.alignment !== 'left'} light={isLight} />
            <div className="space-y-3">
              {(block.items ?? []).map((it, i) => (
                <div key={i} className="bg-white rounded-xl p-5 flex items-start justify-between gap-4 shadow-sm border border-zinc-100">
                  <div>
                    <h4 className="font-bold text-zinc-900">{it.title}</h4>
                    <p className="text-sm text-zinc-600 mt-1">{it.body}</p>
                  </div>
                  <div className="text-lg font-bold whitespace-nowrap" style={{ color: theme.primaryColor }}>
                    {it.subtitle}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'testimonials':
      return (
        <section className={`${wrapper} ${spacingClass}`} style={bgStyle(block, theme)}>
          <div className={`${widthClass} mx-auto`}>
            <SectionHeader block={block} center={block.alignment !== 'left'} light={isLight} />
            <div className="grid md:grid-cols-3 gap-5">
              {(block.items ?? []).map((it, i) => (
                <div key={i} className="rounded-2xl p-6 bg-white/5 border border-white/10 backdrop-blur">
                  <p className="text-sm leading-relaxed opacity-90">"{it.body}"</p>
                  <p className="mt-4 font-semibold text-sm">— {it.title}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'faq':
      return (
        <section className={`${wrapper} ${spacingClass}`} style={bgStyle(block, theme)}>
          <div className={`${widthClass} mx-auto`}>
            <SectionHeader block={block} center={block.alignment !== 'left'} light={isLight} />
            <div className="space-y-3">
              {(block.items ?? []).map((it, i) => (
                <details key={i} className="bg-white rounded-xl p-5 border border-zinc-100 group">
                  <summary className="cursor-pointer font-semibold text-zinc-900 list-none flex justify-between items-center">
                    {it.title}
                    <span className="text-zinc-400 group-open:rotate-45 transition">+</span>
                  </summary>
                  <p className="mt-3 text-zinc-600 text-sm">{it.body}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      );

    case 'contact':
      return (
        <section className={`${wrapper} ${spacingClass}`} style={bgStyle(block, theme)}>
          <div className={`${widthClass} mx-auto ${alignClass}`}>
            <SectionHeader block={block} center={block.alignment !== 'left'} light={isLight} />
            {block.body && (
              <p className="whitespace-pre-line leading-loose text-base mb-6">{block.body}</p>
            )}
            <CTA block={block} theme={theme} />
          </div>
        </section>
      );

    case 'whatsapp':
      return (
        <section className={`${wrapper} ${spacingClass}`} style={bgStyle(block, theme)}>
          <div className={`${widthClass} mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left`}>
            <div>
              <h3 className="text-2xl md:text-3xl font-extrabold">{block.title}</h3>
              {block.subtitle && <p className="opacity-90 mt-2">{block.subtitle}</p>}
            </div>
            <a
              href={block.buttonLink || '#'}
              className="inline-flex items-center gap-2 bg-white text-emerald-600 font-bold px-6 py-3 rounded-full shadow-lg"
            >
              {block.buttonText}
            </a>
          </div>
        </section>
      );

    case 'footer':
      return (
        <footer className={`${bgClass[block.background]} px-6 md:px-12 py-10 text-center`} style={bgStyle(block, theme)}>
          <p className="font-semibold">{block.title}</p>
          {block.subtitle && <p className="text-sm opacity-60 mt-1">{block.subtitle}</p>}
        </footer>
      );

    default:
      return null;
  }
}
