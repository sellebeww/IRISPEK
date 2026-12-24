import { producer } from "@/domain/seed";
import { Icon } from "@/components/Icon";
import { tabs } from "./format";
import Image from "next/image";
import type { Procurement } from "./useProcurement";
const tabIcons = [
  "overview",
  "buyers",
  "groups",
  "samples",
  "evaluation",
] as const;
export function Sidebar({ app }: { app: Procurement }) {
  const { buyers, tab, setTab } = app;
  return (
    <aside>
      <a className="brand" href="/app" aria-label="Beranda aplikasi IRISPEK">
        <Image
          className="brand-mark"
          src="/brand/irispek-mark.png"
          alt=""
          width={512}
          height={416}
          loading="eager"
        />
        <Image
          className="brand-word"
          src="/brand/irispek-wordmark.png"
          alt=""
          width={600}
          height={98}
          loading="eager"
        />
      </a>
      <div className="workspace">
        <span className="avatar">UM</span>
        <div>
          <b>Pengadaan UMKM</b>
          <small>Ruang simulasi</small>
        </div>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav style={{ "--tab": tab } as React.CSSProperties}>
        {tabs.map((t, i) => (
          <button
            aria-label={t}
            aria-current={tab === i ? "page" : undefined}
            title={t}
            data-count={i === 1 ? buyers.length : undefined}
            className={tab === i ? "active" : ""}
            key={t}
            onClick={() => setTab(i)}
          >
            <Icon name={tabIcons[i]} />
            <span className="nav-text">{t}</span>
            <span className="mobile-nav-label">
              {["Ringkasan", "Pembeli", "Kelompok", "Sampel", "Evaluasi"][i]}
            </span>
          </button>
        ))}
      </nav>
      {/* A full load keeps the beforeunload warning for unsaved changes. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="about-link" href="/" title="Profil perusahaan">
        <Icon name="info" />
        <span className="nav-text">Tentang IRISPEK</span>
      </a>
      <div className="sidebar-note">
        <Icon name="groups" />
        <b>Kebutuhan jadi batas.</b>
        <p>Hemat bersama, tanpa mengorbankan syarat siapa pun.</p>
      </div>
      <div className="producer">
        <span className="online" /> {producer.name}
        <small>1 produsen · kemasan kertas</small>
      </div>
    </aside>
  );
}
