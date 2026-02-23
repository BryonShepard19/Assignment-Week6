const express = require("express");
const router = express.Router();

const store = require("../data/menuStore");
const { menuRules, validateMenuItem } = require("../middleware/menuValidation");

router.get("/", (req, res) => {
  res.status(200).json(store.getAll());
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = store.getById(id);

  if (!item) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  res.status(200).json(item);
});

router.post("/", menuRules, validateMenuItem, (req, res) => {
  const createdItem = store.create(req.body);
  res.status(201).json(createdItem);
});

router.put("/:id", menuRules, validateMenuItem, (req, res) => {
  const id = Number(req.params.id);
  const updatedItem = store.update(id, req.body);

  if (!updatedItem) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  res.status(200).json(updatedItem);
});

router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  const removed = store.remove(id);

  if (!removed) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  res.status(200).json({ message: "Menu item deleted" });
});

module.exports = router;