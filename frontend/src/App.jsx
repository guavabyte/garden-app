import { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:8000';

function App() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // form state for creating a new plant
  const [form, setForm] = useState({ genus: '', species: '', quantity: '' });

  // track which plant is being edited (null = not editing)
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ genus: '', species: '', quantity: '' });

  useEffect(() => {
    fetchPlants();
  }, []);

  async function fetchPlants() {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/plants`);
      if (!res.ok) throw new Error(`Failed to fetch plants: ${res.status}`);
      const data = await res.json();
      setPlants(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.genus || !form.species || !form.quantity) return;

    if (form.quantity <= 0) {
      window.alert("quantity must be greater than zero")
      return
    }

    try {
      const res = await fetch(`${API_BASE}/plants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ genus: form.genus, species: form.species, quantity: Number(form.quantity), }),
      });
      if (!res.ok) throw new Error(`Failed to create plant: ${res.status}`);
      const newPlant = await res.json();
      setPlants((prev) => [...prev, newPlant]);
      setForm({ genus: "", species: "", quantity: "" });
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm('Delete this plant?');
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/plants/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Failed to delete plant: ${res.status}`);
      setPlants((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  function startEditing(plant) {
    setEditingId(plant.id);
    setEditForm({
      genus: plant.genus,
      species: plant.species,
      quantity: plant.quantity,
    });
  }

  function cancelEditing() {
    setEditingId(null);
    setEditForm({ genus: '', species: '', quantity: '' });
  }

  // Full update (PUT) - replaces all fields
  async function handleUpdate(id) {
    try {
      const res = await fetch(`${API_BASE}/plants/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          genus: editForm.genus,
          species: editForm.species,
          quantity: Number(editForm.quantity),
        }),
      });

      if (!res.ok) throw new Error(`Failed to update plant: ${res.status}`);

      const updatedPlant = await res.json();
      setPlants((prev) => prev.map((p) => (p.id === id ? updatedPlant : p)));
      cancelEditing();
    } catch (err) {
      setError(err.message);
    }
  }

  // Partial update (PATCH): change quantity by +1 or -1
  async function changeQuantity(plant, delta) {
    const newQuantity = plant.quantity + delta;
    if (newQuantity < 1) return;

    try {
      const res = await fetch(`${API_BASE}/plants/${plant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQuantity }),
      });
      if (!res.ok) throw new Error(`Failed to update plant: ${res.status}`);
      const updatedPlant = await res.json();
      setPlants((prev) => prev.map((p) => (p.id === plant.id ? updatedPlant : p)));
    } catch (err) {
      setError(err.message);
    }
  }

  // Partial update (PATCH) - example: bump quantity by 1 without full edit form
  async function handleQuantInc(plant) {
    try {
      const res = await fetch(`${API_BASE}/plants/${plant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: plant.quantity + 1 }),
      });
      if (!res.ok) throw new Error(`Failed to update plant: ${res.status}`);
      const updatedPlant = await res.json();

      setPlants((prev) =>
        prev.map((p) => (p.id === plant.id ? updatedPlant : p))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  // Partial update (PATCH) - example: decrement quantity by 1 without full edit form
  async function handleQuantDec(plant) {
    if (plant.quantity <= 1) return;
    try {
      const res = await fetch(`${API_BASE}/plants/${plant.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: plant.quantity - 1 }),
      });
      if (!res.ok) throw new Error(`Failed to update plant: ${res.status}`);
      const updatedPlant = await res.json();

      setPlants((prev) =>
        prev.map((p) => (p.id === plant.id ? updatedPlant : p))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className='body' >
      <h1>My Garden</h1>


      {error && (
        <div style={{ color: "red", marginBottom: "1rem" }}>
          Error: {error}
        </div>
      )}

      {/* Create form */}
      <form onSubmit={handleCreate} style={{ marginBottom: "2rem" }}>
        <h2>Add a Plant</h2>
        <input
          type="text"
          placeholder="Genus"
          value={form.genus}
          onChange={(e) => setForm({ ...form, genus: e.target.value })}
        />
        <input
          type="text"
          placeholder="Species"
          value={form.species}
          onChange={(e) => setForm({ ...form, species: e.target.value })}
        />
        <input
          type="number"
          placeholder="Quantity"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
        />
        <button type="submit">Add Plant</button>
      </form>

      {/* Plant list */}
      <h2>Plants</h2>
      {loading ? (
        <p>Loading...</p>
      ) : plants.length === 0 ? (
        <p>No plants yet. Add one above.</p>
      ) : (
        <ul className='list'>
          {plants.map((plant) => (
            <li className="item" key={plant.id}>
              {editingId === plant.id ? (
                <div>
                  <input
                    type="text"
                    value={editForm.genus}
                    onChange={(e) =>
                      setEditForm({ ...editForm, genus: e.target.value })
                    }
                  />
                  <input
                    type="text"
                    value={editForm.species}
                    onChange={(e) =>
                      setEditForm({ ...editForm, species: e.target.value })
                    }
                  />
                  <input
                    type="number"
                    value={editForm.quantity}
                    onChange={(e) =>
                      setEditForm({ ...editForm, quantity: e.target.value })
                    }
                  />
                  <button onClick={() => handleUpdate(plant.id)}>Save</button>
                  <button onClick={cancelEditing}>Cancel</button>
                </div>
              ) : (
                <div className='non-editing-item'>
                  <span>
                    <em>{plant.genus} {plant.species}</em> — {plant.quantity} total
                  </span>
                  <span>
                    <button onClick={() => changeQuantity(plant, 1)}>+1</button>
                    <button onClick={() => changeQuantity(plant, -1)} disabled={plant.quantity <= 1}>-1</button>
                    <button onClick={() => startEditing(plant)}>Edit</button>
                    <button onClick={() => handleDelete(plant.id)}>Delete</button>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>


  );
}

export default App;