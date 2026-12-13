import clsx from 'clsx';

interface DishPlateProps {
  emoji: string;
  gradient: [string, string];
  dishId?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  steaming?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-12 h-12 text-2xl',
  md: 'w-16 h-16 text-3xl',
  lg: 'w-20 h-20 text-4xl',
  xl: 'w-28 h-28 text-5xl',
};

/** Handcrafted offline SVG culinary illustrations for signature hero dishes */
function HeroDishArt({ dishId }: { dishId?: string }) {
  if (dishId === 'd1') {
    // Litti Chokha: golden charcoal-roasted littis with ghee gloss + smoky chokha bowl + mint chutney
    return (
      <svg viewBox="0 0 64 64" className="w-[74%] h-[74%] drop-shadow-sm" aria-hidden="true">
        {/* Chokha brass katori */}
        <circle cx="43" cy="24" r="11" fill="#8C4A22" />
        <circle cx="43" cy="24" r="8.5" fill="#D97A36" />
        <circle cx="41" cy="22" r="2.2" fill="#F4B266" opacity="0.8" />
        <circle cx="46" cy="25" r="1.4" fill="#3D7A47" />
        {/* Green chutney dot */}
        <circle cx="20" cy="22" r="6" fill="#2F7D5B" />
        <circle cx="19" cy="20.5" r="1.8" fill="#6CC497" opacity="0.7" />
        {/* Two roasted golden Littis */}
        <circle cx="24" cy="40" r="11.5" fill="#B86B28" />
        <circle cx="23" cy="38.5" r="9" fill="#DC8F3D" />
        <ellipse cx="20.5" cy="35.5" rx="3.2" ry="1.8" fill="#FBE2B0" opacity="0.65" />
        <path d="M21 41 Q25 39 27 43" stroke="#6E3912" strokeWidth="1.4" fill="none" strokeLinecap="round" />

        <circle cx="41" cy="43" r="10.5" fill="#AC6122" />
        <circle cx="40" cy="41.5" r="8.2" fill="#D68634" />
        <ellipse cx="38" cy="38.8" rx="2.8" ry="1.5" fill="#FBE2B0" opacity="0.65" />
        <path d="M38 44 Q41 42 44 45" stroke="#6E3912" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (dishId === 'd2') {
    // Dal Baati Churma
    return (
      <svg viewBox="0 0 64 64" className="w-[74%] h-[74%] drop-shadow-sm" aria-hidden="true">
        {/* Panchmel Dal bowl */}
        <circle cx="24" cy="26" r="11" fill="#7D4318" />
        <circle cx="24" cy="26" r="8.5" fill="#E39B2D" />
        <path d="M20 24 Q24 21 28 25" stroke="#C43C24" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {/* Churma bowl */}
        <circle cx="45" cy="25" r="8" fill="#8C5327" />
        <circle cx="45" cy="25" r="6" fill="#F2C879" />
        {/* Crisp Baatis */}
        <circle cx="26" cy="44" r="9" fill="#C4782B" />
        <circle cx="25" cy="42.5" r="7" fill="#E69E45" />
        <circle cx="42" cy="43" r="9.5" fill="#BC7024" />
        <circle cx="41" cy="41.5" r="7.4" fill="#DF953D" />
      </svg>
    );
  }

  if (dishId === 'd12') {
    // Hyderabadi Dum Biryani Handi
    return (
      <svg viewBox="0 0 64 64" className="w-[76%] h-[76%] drop-shadow-sm" aria-hidden="true">
        <ellipse cx="32" cy="36" rx="21" ry="17" fill="#7B3E1D" />
        <ellipse cx="32" cy="34" rx="18" ry="14" fill="#F7E3B5" />
        {/* Saffron rice streaks */}
        <path d="M20 33 Q28 28 36 33" stroke="#FC8019" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <path d="M25 39 Q34 36 43 38" stroke="#E5982B" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        {/* Spiced pieces + mint leaf */}
        <ellipse cx="26" cy="35" rx="4.5" ry="3" fill="#B2421F" />
        <ellipse cx="38" cy="32" rx="4" ry="2.8" fill="#A1391A" />
        <ellipse cx="34" cy="26" rx="3.5" ry="1.8" transform="rotate(-20 34 26)" fill="#2F7D5B" />
      </svg>
    );
  }

  if (dishId === 'd20') {
    // Steamed Veg Momos + fiery red chutney
    return (
      <svg viewBox="0 0 64 64" className="w-[74%] h-[74%] drop-shadow-sm" aria-hidden="true">
        {/* Red chutney cup */}
        <circle cx="32" cy="32" r="7.5" fill="#C9332B" />
        <circle cx="30.5" cy="30.5" r="2" fill="#F2796B" opacity="0.65" />
        {/* Four pleated white momos around */}
        {[
          { cx: 20, cy: 20, rot: -35 },
          { cx: 44, cy: 20, rot: 35 },
          { cx: 20, cy: 44, rot: 35 },
          { cx: 44, cy: 44, rot: -35 },
        ].map((m, i) => (
          <g key={i} transform={`rotate(${m.rot} ${m.cx} ${m.cy})`}>
            <ellipse cx={m.cx} cy={m.cy} rx="8.5" ry="6" fill="#FFFDF9" stroke="#DECBB4" strokeWidth="1.2" />
            <path
              d={`M${m.cx - 4} ${m.cy - 1} Q${m.cx} ${m.cy - 3.5} ${m.cx + 4} ${m.cy - 1}`}
              stroke="#C9B49C"
              strokeWidth="1.1"
              fill="none"
            />
          </g>
        ))}
      </svg>
    );
  }

  if (dishId === 'd24') {
    // Maggi + Kulhad Chai Combo
    return (
      <svg viewBox="0 0 64 64" className="w-[76%] h-[76%] drop-shadow-sm" aria-hidden="true">
        {/* Noodle bowl */}
        <circle cx="24" cy="36" r="15" fill="#4A2C4F" />
        <circle cx="24" cy="36" r="12" fill="#F5C542" />
        <path d="M16 34 Q21 30 26 35 T33 34" stroke="#D98218" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M17 39 Q22 36 27 40 T32 39" stroke="#D98218" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="22" cy="32" r="1.5" fill="#2F7D5B" />
        <circle cx="28" cy="38" r="1.5" fill="#D64545" />
        {/* Terracotta Kulhad Chai */}
        <circle cx="46" cy="27" r="9.5" fill="#B85D32" />
        <circle cx="46" cy="27" r="7" fill="#C98A54" />
        <ellipse cx="44.5" cy="25" rx="2.4" ry="1.3" fill="#F4DFC4" opacity="0.7" />
      </svg>
    );
  }

  return null;
}

export function DishPlate({
  emoji,
  gradient,
  dishId,
  size = 'md',
  steaming = false,
  className,
}: DishPlateProps) {
  const customArt = HeroDishArt({ dishId });

  return (
    <div className={clsx('relative inline-flex shrink-0 select-none', className)} aria-hidden="true">
      {/* Gentle rising steam wisps for hot featured dishes */}
      {steaming && (
        <svg
          viewBox="0 0 48 18"
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-10 h-4 pointer-events-none z-20"
        >
          <path
            d="M14 15 Q11 10 14 5 Q17 2 15 0"
            stroke="var(--ink)"
            strokeOpacity="0.28"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            className="steam-wisp"
          />
          <path
            d="M24 16 Q21 11 24 6 Q27 3 25 1"
            stroke="var(--accent)"
            strokeOpacity="0.38"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            className="steam-wisp-delay"
          />
          <path
            d="M34 15 Q31 10 34 5 Q37 2 35 0"
            stroke="var(--ink)"
            strokeOpacity="0.24"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            className="steam-wisp"
          />
        </svg>
      )}

      <div
        className={clsx(
          'dish-plate relative rounded-full flex items-center justify-center overflow-hidden',
          SIZE_MAP[size]
        )}
        style={{
          background: `radial-gradient(circle at 28% 22%, ${gradient[0]}, ${gradient[1]})`,
        }}
      >
        {/* Double stoneware ceramic rim */}
        <div className="absolute inset-[3px] rounded-full border border-white/55 pointer-events-none" />
        <div className="absolute inset-[7px] rounded-full border border-white/25 pointer-events-none" />
        {/* Soft upper-left porcelain specular highlight */}
        <div
          className="absolute -top-2 -left-2 w-[65%] h-[50%] rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.45), transparent 70%)',
          }}
        />
        {customArt ? (
          <div className="relative z-10 w-full h-full flex items-center justify-center">
            {customArt}
          </div>
        ) : (
          <span className="relative z-10 drop-shadow-sm leading-none">{emoji}</span>
        )}
      </div>
    </div>
  );
}
