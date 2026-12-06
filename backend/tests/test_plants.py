import pytest

VALID = {"genus": "Acer", "species": "palmatum", "quantity": 2}


# ---- Create ----
def test_create_plant(client):
    res = client.post("/plants", json=VALID)
    assert res.status_code == 201
    data = res.json()
    assert data["genus"] == "Acer"
    assert data["quantity"] == 2
    assert "id" in data


@pytest.mark.parametrize("payload", [
    {**VALID, "quantity": -5},
    {**VALID, "quantity": 0},
    {**VALID, "genus": ""},
    {"genus": "Acer", "quantity": 1},  # missing species
])
def test_create_plant_invalid(client, payload):
    res = client.post("/plants", json=payload)
    assert res.status_code == 422


# ---- Read ----
def test_list_plants_empty(client):
    res = client.get("/plants")
    assert res.status_code == 200
    assert res.json() == []


def test_list_plants(client, plant):
    res = client.get("/plants")
    assert len(res.json()) == 1


def test_get_plant(client, plant):
    res = client.get(f"/plants/{plant['id']}")
    assert res.status_code == 200
    assert res.json()["species"] == "palmatum"


def test_get_plant_not_found(client):
    res = client.get("/plants/999")
    assert res.status_code == 404


# ---- Patch ----
def test_patch_only_changes_sent_fields(client, plant):
    res = client.patch(f"/plants/{plant['id']}", json={"quantity": 5})
    assert res.status_code == 200
    data = res.json()
    assert data["quantity"] == 5
    assert data["genus"] == "Acer"  # unchanged


def test_patch_null_rejected(client, plant):
    res = client.patch(f"/plants/{plant['id']}", json={"genus": None})
    assert res.status_code == 422


def test_patch_not_found(client):
    res = client.patch("/plants/999", json={"quantity": 5})
    assert res.status_code == 404


# ---- Delete ----
def test_delete_plant(client, plant):
    res = client.delete(f"/plants/{plant['id']}")
    assert res.status_code == 204
    assert client.get(f"/plants/{plant['id']}").status_code == 404


def test_delete_plant_not_found(client):
    res = client.delete("/plants/999")
    assert res.status_code == 404