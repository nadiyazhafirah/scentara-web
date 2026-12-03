// Deretan 5 bintang rating.
export function Bintang({ nilai, ukuran = 16 }: { nilai: number; ukuran?: number }) {
  return (
    <span className="inline-flex gap-px align-[-3px]" aria-label={`Rating ${nilai} dari 5`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={ukuran} height={ukuran} viewBox="0 0 24 24" aria-hidden="true"
          className={i <= Math.round(nilai) ? "text-bintang" : "text-[#ddd]"}>
          <path fill="currentColor" d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
        </svg>
      ))}
    </span>
  );
}
