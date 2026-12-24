import { useEffect, useMemo, useRef, useState } from "react";
import {
  Attribute,
  Bound,
  Buyer,
  Config,
  Plan,
  Quote,
  Sample,
} from "@/domain/model";
import { buyers as initialBuyers, producer, scenario } from "@/domain/seed";
import { defaultConfig } from "@/domain/config";
import { solveGroup, reviseAfterRejection } from "@/solver";
import { parseState } from "@/domain/state";
import { recordSample, replaceQuote } from "@/domain/workflow";
import { useSolverResults } from "./useSolverResults";
// Fallback for hosts that cannot write files, such as the public demo.
const BROWSER_KEY = "irispek-state";
export function useProcurement() {
  const [buyers, setBuyers] = useState<Buyer[]>(initialBuyers),
    [config, setConfig] = useState<Config>(defaultConfig),
    [tab, setTab] = useState(0),
    [active, setActive] = useState("S0"),
    [selected, setSelected] = useState<string[]>(
      initialBuyers.slice(0, 4).map((b) => b.id),
    ),
    [editing, setEditing] = useState<Buyer | null>(null),
    [quotes, setQuotes] = useState<Quote[]>([]),
    [message, setMessage] = useState(""),
    [pinned, setPinned] = useState(false),
    [loaded, setLoaded] = useState(false),
    [mode, setMode] = useState("auto"),
    [sampleHistory, setSampleHistory] = useState<Sample[]>([]);
  const [reject, setReject] = useState<{ key: string; id: string } | null>(
      null,
    ),
    [rejectAttr, setRejectAttr] = useState<Attribute>("bahan"),
    [rejectNote, setRejectNote] = useState(""),
    [revision, setRevision] = useState("ivory"),
    [consent, setConsent] = useState(false);
  const [etag, setEtag] = useState<string | null>(null),
    [saving, setSaving] = useState(false),
    [saveFailed, setSaveFailed] = useState(false),
    [savedSnapshot, setSavedSnapshot] = useState<string | null>(null),
    [formError, setFormError] = useState("");
  const browserCopy = useRef<string | null>(null);
  // braces matter: Chrome's scrollTo now returns a Promise, which React would treat as cleanup
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);
  function notify(text: string, fromSave = false) {
    setMessage(text);
    setPinned(fromSave);
  }
  // A successful save also shows in the header, so its pinned note can leave.
  useEffect(() => {
    if (!message || !pinned || saveFailed) return;
    const timer = setTimeout(() => setMessage(""), 10000);
    return () => clearTimeout(timer);
  }, [message, pinned, saveFailed]);
  function showSuggestions() {
    setMode("auto");
    setTab(2);
  }
  const currentState = useMemo(
    () => ({ buyers, config, quotes, sampleHistory, active }),
    [buyers, config, quotes, sampleHistory, active],
  );
  const snapshot = JSON.stringify(currentState),
    dirty = loaded && snapshot !== savedSnapshot;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/state", { signal: controller.signal, cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw Error();
        setEtag(r.headers.get("ETag"));
        return r.json();
      })
      .then((stored) => {
        let value = stored;
        if (!value)
          try {
            browserCopy.current = localStorage.getItem(BROWSER_KEY);
            value =
              browserCopy.current &&
              parseState(JSON.parse(browserCopy.current));
          } catch {
            notify(
              "Data di browser ini rusak atau tidak dapat dibaca, jadi data contoh yang dimuat. Menyimpan akan menggantinya.",
            );
          }
        if (value) {
          const s = parseState(value);
          setSavedSnapshot(JSON.stringify(s));
          setBuyers(s.buyers);
          setConfig(s.config);
          setQuotes(s.quotes);
          setSampleHistory(s.sampleHistory ?? []);
          setActive(s.active ?? "S0");
          setSelected(s.buyers.slice(0, 4).map((b: Buyer) => b.id));
        } else
          // nothing saved yet: the untouched seed is the clean baseline, not "unsaved"
          setSavedSnapshot(
            JSON.stringify({
              buyers: initialBuyers,
              config: defaultConfig,
              quotes: [],
              sampleHistory: [],
              active: "S0",
            }),
          );
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setEtag(null);
          notify(
            "Data tersimpan gagal dimuat. Penyimpanan dikunci untuk melindungi file asli. Ekspor cadangan tersedia; periksa data/state.json lalu muat ulang.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoaded(true);
      });
    return () => controller.abort();
  }, []);
  const results = useSolverResults(buyers, config, selected);
  const samples = [...sampleHistory, ...quotes.flatMap((q) => q.samples)],
    accepted = samples.filter((s) => s.result === "diterima").length;
  function reset(id: string) {
    if (
      dirty &&
      !window.confirm(
        "Perubahan belum disimpan. Ganti skenario dan hapus perubahan aktif? Ekspor JSON tersedia untuk cadangan.",
      )
    )
      return;
    const s = scenario(id);
    setActive(id);
    setBuyers(s.buyers);
    setConfig(s.config);
    setSelected(s.buyers.map((b) => b.id));
    setQuotes([]);
    setSampleHistory([]);
    notify("Skenario dimuat. Klik Simpan untuk menyimpannya ke JSON lokal.");
    if (id === "S4") {
      const p = solveGroup(s.buyers, producer, s.config).plan!;
      setQuotes([
        {
          groupKey: p.ids.join("-"),
          plan: p,
          expires: "2026-10-25",
          status: "ditolak",
          samples: [
            {
              buyerId: "b4",
              result: "ditolak",
              attribute: "bahan",
              note: "Sampel kraft tidak cocok; pembeli meminta ivory.",
            },
          ],
        },
      ]);
      setTab(3);
    } else setTab(2);
  }
  function invalidateQuotes() {
    setSampleHistory((h) => [...h, ...quotes.flatMap((q) => q.samples)]);
    setQuotes([]);
  }
  function changeBuyers(next: Buyer[]) {
    setBuyers(next);
    invalidateQuotes();
    notify(
      "Kebutuhan diperbarui. Penawaran lama dibatalkan karena hasil solver berubah.",
    );
  }
  function saveInBrowser(text: string, serverError: string) {
    let current: string | null;
    try {
      current = localStorage.getItem(BROWSER_KEY);
      if (current === browserCopy.current)
        localStorage.setItem(BROWSER_KEY, text);
    } catch {
      throw Error(serverError);
    }
    if (current !== browserCopy.current)
      throw Error(
        "Data berubah di tab lain. Ekspor cadangan perubahan Anda, lalu muat ulang halaman.",
      );
    browserCopy.current = text;
    setSavedSnapshot(text);
    notify(
      "Tersimpan di browser ini saja, karena server demo tidak menyimpan data. Gunakan Ekspor JSON untuk cadangan atau pindah perangkat.",
      true,
    );
  }
  async function save() {
    if (!etag || saving) return;
    setSaving(true);
    setSaveFailed(false);
    const sent = snapshot;
    try {
      parseState(currentState);
      const r = await fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "If-Match": etag },
        body: sent,
      });
      const data = await r.json();
      if (r.status === 503) {
        saveInBrowser(sent, data.error);
        return;
      }
      if (!r.ok) throw Error(data.error);
      setEtag(r.headers.get("ETag"));
      setSavedSnapshot(sent);
      notify("Semua perubahan tersimpan.", true);
    } catch (e) {
      setSaveFailed(true);
      notify(e instanceof Error ? e.message : "Gagal menyimpan.", true);
    } finally {
      setSaving(false);
    }
  }
  async function importFile(file: File) {
    try {
      if (file.size > 200000) throw Error("Cadangan melebihi 200 KB.");
      const s = parseState(JSON.parse(await file.text()));
      if (
        dirty &&
        !window.confirm("Ganti perubahan aktif dengan cadangan ini?")
      )
        return;
      setBuyers(s.buyers);
      setConfig(s.config);
      setQuotes(s.quotes);
      setSampleHistory(s.sampleHistory);
      setActive(s.active);
      setSelected(s.buyers.map((b) => b.id));
      notify(
        "Cadangan dimuat dan divalidasi. Klik Simpan perubahan untuk menyimpannya.",
      );
    } catch (e) {
      notify(e instanceof Error ? e.message : "Cadangan gagal dimuat.");
    }
  }
  function offer(p: Plan) {
    const key = p.ids.join("-");
    const expires = new Date(Date.parse(config.date) + 7 * 86400000)
      .toISOString()
      .slice(0, 10);
    const result = replaceQuote(quotes, {
      groupKey: key,
      plan: p,
      expires,
      status: "ditawarkan",
      samples: [],
    });
    setSampleHistory((h) => [...h, ...result.archived]);
    setQuotes(result.quotes);
    setTab(3);
    notify(
      "Penawaran simulasi dibuat. Penawaran lama dengan anggota yang sama diarsipkan. Semua anggota harus menyetujui sampel baru.",
    );
  }
  function sample(
    key: string,
    id: string,
    result: "diterima" | "ditolak",
    attribute?: Attribute,
    note = "",
  ) {
    try {
      setQuotes(
        quotes.map((q) =>
          q.groupKey === key
            ? recordSample(
                q,
                { buyerId: id, result, attribute, note },
                config.date,
              )
            : q,
        ),
      );
    } catch (e) {
      notify(e instanceof Error ? e.message : "Respons gagal dicatat.");
    }
  }
  function revise() {
    if (!reject || !consent) return;
    const b = buyers.find((b) => b.id === reject.id)!;
    const value = rejectAttr === "bahan" ? revision : Number(revision);
    if (!producer.catalog[rejectAttr].includes(value)) {
      notify("Pilih nilai yang tersedia dalam katalog.");
      return;
    }
    const bound: Bound = {
      type: "wajib_tepat",
      choices: [value],
      ideal: value,
      weight: b.bounds[rejectAttr].weight,
    };
    const archived = quotes.flatMap((q) =>
      q.groupKey === reject.key
        ? [
            ...q.samples.filter((s) => s.buyerId !== reject.id),
            {
              buyerId: reject.id,
              result: "ditolak" as const,
              attribute: rejectAttr,
              note: rejectNote,
            },
          ]
        : q.samples,
    );
    setSampleHistory((h) => [...h, ...archived]);
    setBuyers(reviseAfterRejection(buyers, reject.id, rejectAttr, bound, true));
    setQuotes([]);
    notify(
      "Batas diperbarui dengan persetujuan pembeli. Penolakan diarsipkan dan kelompok dihitung ulang.",
    );
    setReject(null);
    setTab(2);
  }
  return {
    buyers,
    config,
    tab,
    setTab,
    active,
    selected,
    setSelected,
    editing,
    setEditing,
    quotes,
    setQuotes,
    message,
    setMessage,
    pinned,
    loaded,
    mode,
    setMode,
    setSampleHistory,
    reject,
    setReject,
    rejectAttr,
    setRejectAttr,
    rejectNote,
    setRejectNote,
    revision,
    setRevision,
    consent,
    setConsent,
    etag,
    saving,
    saveFailed,
    formError,
    setFormError,
    showSuggestions,
    currentState,
    dirty,
    setConfig,
    ...results,
    samples,
    accepted,
    reset,
    invalidateQuotes,
    changeBuyers,
    save,
    importFile,
    offer,
    sample,
    revise,
  };
}
export type Procurement = ReturnType<typeof useProcurement>;
