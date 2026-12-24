import { attributes, Buyer } from "@/domain/model";
import { producer } from "@/domain/seed";
import { buyerError } from "@/domain/validation";
import { Modal } from "@/components/Modal";
import { BoundEditor } from "./BoundEditor";
import type { Procurement } from "./useProcurement";
export function BuyerModal({
  app,
  editing,
}: {
  app: Procurement;
  editing: Buyer;
}) {
  const { buyers, setEditing, formError, setFormError, changeBuyers } = app;
  return (
    <Modal label="Kebutuhan pembeli" onClose={() => setEditing(null)}>
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault();
          const error = buyerError(editing, producer);
          if (error) {
            setFormError(error);
            return;
          }
          changeBuyers(buyers.map((b) => (b.id === editing.id ? editing : b)));
          setEditing(null);
        }}
      >
        <div className="row">
          <h2>Kebutuhan pembeli</h2>
          <button
            type="button"
            className="text-button"
            onClick={() => setEditing(null)}
          >
            Tutup ×
          </button>
        </div>
        {formError && (
          <p role="alert" className="form-error">
            {formError}
          </p>
        )}
        <div className="form-grid">
          <label>
            Nama usaha
            <input
              required
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            />
          </label>
          <label>
            Zona
            <select
              value={editing.zone}
              onChange={(e) => setEditing({ ...editing, zone: e.target.value })}
            >
              {Object.keys(producer.shipping).map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </label>
          <label>
            Kebutuhan unit
            <input
              required
              type="number"
              min="1"
              step="1"
              value={editing.quantity}
              onChange={(e) =>
                setEditing({ ...editing, quantity: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Tenggat
            <input
              required
              type="date"
              value={editing.deadline}
              onChange={(e) =>
                setEditing({ ...editing, deadline: e.target.value })
              }
            />
          </label>
        </div>
        {attributes.map((a) => (
          <BoundEditor
            key={a}
            attribute={a}
            bound={editing.bounds[a]}
            update={(bound) =>
              setEditing({
                ...editing,
                bounds: { ...editing.bounds, [a]: bound },
              })
            }
          />
        ))}
        <button type="submit">Simpan kebutuhan & hitung ulang</button>
      </form>
    </Modal>
  );
}
