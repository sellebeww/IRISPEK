"use client";
import Image from "next/image";
import { BuyerModal } from "./_components/BuyerModal";
import { BuyersTab } from "./_components/BuyersTab";
import { EvaluationTab } from "./_components/EvaluationTab";
import { GroupsTab } from "./_components/GroupsTab";
import { Header } from "./_components/Header";
import { OverviewTab } from "./_components/OverviewTab";
import { QuotesTab } from "./_components/QuotesTab";
import { SampleModal } from "./_components/SampleModal";
import { Sidebar } from "./_components/Sidebar";
import { Toolbar } from "./_components/Toolbar";
import { useProcurement } from "./_components/useProcurement";
import { tabs } from "./_components/format";
export default function Home() {
  const app = useProcurement();
  const {
    active,
    config,
    editing,
    loaded,
    message,
    pinned,
    reject,
    setMessage,
    tab,
  } = app;
  if (!loaded)
    return (
      <main className="loading-screen" aria-busy="true">
        <Image
          className="loading-mark"
          src="/brand/irispek-mark.png"
          alt="IRISPEK"
          width={512}
          height={416}
          loading="eager"
        />
        <h1>Menyiapkan ruang pengadaan…</h1>
        <p>Memuat kebutuhan dan data tersimpan.</p>
      </main>
    );
  return (
    <div className="shell">
      <Sidebar app={app} />
      <main>
        <Header app={app} />
        <div className="content">
          <div className="heading">
            <div className="eyebrow">PENGADAAN BERBASIS KEBUTUHAN</div>
            <div className="row">
              <h1 key={tab}>
                {tabs[tab] === "Ringkasan"
                  ? "Beli bersama. Tetap sesuai."
                  : tabs[tab]}
              </h1>
              <span className="date">
                Simulasi ·{" "}
                {new Intl.DateTimeFormat("id-ID", {
                  dateStyle: "long",
                  timeZone: "UTC",
                }).format(new Date(config.date))}
              </span>
            </div>
            <p>
              Temukan irisan kebutuhan, bentuk kelompok yang cocok, dan ukur
              penghematan yang nyata.
            </p>
          </div>
          {message && (
            <div
              role="status"
              className={"notice toast " + (pinned ? "pinned" : "")}
            >
              {message}
              <button aria-label="Tutup pesan" onClick={() => setMessage("")}>
                ×
              </button>
            </div>
          )}
          <Toolbar app={app} />
          <div className="view" key={tab + active}>
            {tab === 0 && <OverviewTab app={app} />}
            {tab === 1 && <BuyersTab app={app} />}
            {tab === 2 && <GroupsTab app={app} />}
            {tab === 3 && <QuotesTab app={app} />}
            {tab === 4 && <EvaluationTab app={app} />}
          </div>
          <footer>
            IRISPEK <span>Irisan spesifikasi, pengadaan bersama.</span>
            {/* A full load keeps the beforeunload warning for unsaved changes. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="text-button" href="/">
              Profil perusahaan →
            </a>
            <small>Simulasi · tanpa pembayaran nyata</small>
          </footer>
        </div>
      </main>
      {editing && <BuyerModal app={app} editing={editing} />}
      {reject && <SampleModal app={app} reject={reject} />}
    </div>
  );
}
