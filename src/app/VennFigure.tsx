import { Buyer, Plan } from "@/domain/model";
const num = (n: number) => new Intl.NumberFormat("id-ID").format(n);
export function VennFigure({
  buyers: [a, b, d],
  spec,
}: {
  buyers: Buyer[];
  spec: Plan["spec"];
}) {
  return (
    <figure className="pf-venn">
      <svg viewBox="0 0 520 500" role="img" aria-labelledby="venn-title">
        <title id="venn-title">
          Tiga lingkaran kebutuhan pembeli yang beririsan pada satu spesifikasi
          bersama
        </title>
        <defs>
          <clipPath id="clip-orange">
            <circle cx="185" cy="305" r="145" />
          </clipPath>
          <clipPath id="clip-teal">
            <circle cx="335" cy="305" r="145" />
          </clipPath>
        </defs>
        <g className="v v-blue">
          <circle cx="260" cy="175" r="145" />
          <text x="260" y="88" textAnchor="middle">
            <tspan className="v-name">{a.name}</tspan>
            <tspan x="260" dy="20">
              {num(a.quantity)} unit
            </tspan>
          </text>
        </g>
        <g className="v v-orange">
          <circle cx="185" cy="305" r="145" />
          <text x="128" y="375" textAnchor="middle">
            <tspan className="v-name">{b.name}</tspan>
            <tspan x="128" dy="20">
              {num(b.quantity)} unit
            </tspan>
          </text>
        </g>
        <g className="v v-teal">
          <circle cx="335" cy="305" r="145" />
          <text x="392" y="375" textAnchor="middle">
            <tspan className="v-name">{d.name}</tspan>
            <tspan x="392" dy="20">
              {num(d.quantity)} unit
            </tspan>
          </text>
        </g>
        <g clipPath="url(#clip-orange)">
          <g clipPath="url(#clip-teal)">
            <circle className="v-core" cx="260" cy="175" r="145" />
          </g>
        </g>
        <g className="v-dots" aria-hidden="true">
          <circle className="v-dot-blue" cx="260" cy="30" r="6" />
          <circle className="v-dot-orange" cx="40" cy="305" r="6" />
          <circle className="v-dot-teal" cx="480" cy="305" r="6" />
        </g>
        <g className="v-chip">
          <rect x="185" y="236" width="150" height="46" rx="23" />
          <text x="260" y="257" textAnchor="middle">
            {spec.panjang}×{spec.lebar} cm · {spec.bahan}
          </text>
          <text x="260" y="273" textAnchor="middle" className="v-sub">
            {spec.warna} warna cetak
          </text>
        </g>
      </svg>
      <figcaption>
        Spesifikasi yang diterima semua pihak, dari skenario S1.
      </figcaption>
    </figure>
  );
}
