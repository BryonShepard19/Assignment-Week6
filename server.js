const express = require("express");
const { body, validationResult } = require("express-validator");
const menuStore = require("./data/menuStore");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

function requestLogger(req, res, next) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);

  if (req.method === "POST" || req.method === "PUT") {
    console.log("Body:", req.body);
  }

  next();
}

app.use(requestLogger);

const menuItems = [
  {
    id: 1,
    name: "Classic Burger",
    description: "Beef patty with lettuce, tomato, and cheese on a sesame seed bun",
    price: 12.99,
    category: "entree",
    ingredients: ["beef", "lettuce", "tomato", "cheese", "bun"],
    available: true
  },
  {
    id: 2,
    name: "Chicken Caesar Salad",
    description: "Grilled chicken breast over romaine lettuce with parmesan and croutons",
    price: 11.50,
    category: "entree",
    ingredients: ["chicken", "romaine lettuce", "parmesan cheese", "croutons", "caesar dressing"],
    available: true
  },
  {
    id: 3,
    name: "Mozzarella Sticks",
    description: "Crispy breaded mozzarella served with marinara sauce",
    price: 8.99,
    category: "appetizer",
    ingredients: ["mozzarella cheese", "breadcrumbs", "marinara sauce"],
    available: true
  },
  {
    id: 4,
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with molten center, served with vanilla ice cream",
    price: 7.99,
    category: "dessert",
    ingredients: ["chocolate", "flour", "eggs", "butter", "vanilla ice cream"],
    available: true
  },
  {
    id: 5,
    name: "Fresh Lemonade",
    description: "House-made lemonade with fresh lemons and mint",
    price: 3.99,
    category: "beverage",
    ingredients: ["lemons", "sugar", "water", "mint"],
    available: true
  },
  {
    id: 6,
    name: "Fish and Chips",
    description: "Beer-battered cod with seasoned fries and coleslaw",
    price: 14.99,
    category: "entree",
    ingredients: ["cod", "beer batter", "potatoes", "coleslaw", "tartar sauce"],
    available: false
  }
];

function getNextId(items) {
  let maxId = 0;
  for (const item of items) {
    if (item.id > maxId) maxId = item.id;
  }
  return maxId + 1;
}

const allowedCategories = ["appetizer", "entree", "dessert", "beverage"];

const menuValidationRules = [
  body("name")
    .exists({ checkFalsy: true }).withMessage("Name is required.")
    .isString().withMessage("Name must be a string.")
    .isLength({ min: 3 }).withMessage("Name must be at least 3 characters."),
  body("description")
    .exists({ checkFalsy: true }).withMessage("Description is required.")
    .isString().withMessage("Description must be a string.")
    .isLength({ min: 10 }).withMessage("Description must be at least 10 characters."),
  body("price")
    .exists().withMessage("Price is required.")
    .isFloat({ gt: 0 }).withMessage("Price must be a number greater than 0."),
  body("category")
    .exists({ checkFalsy: true }).withMessage("Category is required.")
    .isString().withMessage("Category must be a string.")
    .isIn(allowedCategories).withMessage(`Category must be one of: ${allowedCategories.join(", ")}.`),
  body("ingredients")
    .exists().withMessage("Ingredients is required.")
    .isArray({ min: 1 }).withMessage("Ingredients must be an array with at least 1 ingredient."),
  body("available")
    .optional()
    .isBoolean().withMessage("Available must be a boolean.")
];

function validateMenuItem(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }

  if (req.body.available === undefined) {
    req.body.available = true;
  }

  next();
}

app.get("/api/menu", (req, res) => {
  return res.status(200).json(menuItems);
});

app.get("/api/menu/:id", (req, res) => {
  const id = Number(req.params.id);
  const foundItem = menuItems.find(item => item.id === id);

  if (!foundItem) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  return res.status(200).json(foundItem);
});

app.post("/api/menu", menuValidationRules, validateMenuItem, (req, res) => {
  const newItem = {
    id: getNextId(menuItems),
    name: req.body.name,
    description: req.body.description,
    price: Number(req.body.price),
    category: req.body.category,
    ingredients: req.body.ingredients,
    available: req.body.available
  };

  menuItems.push(newItem);
  return res.status(201).json(newItem);
});

app.put("/api/menu/:id", menuValidationRules, validateMenuItem, (req, res) => {
  const id = Number(req.params.id);
  const index = menuItems.findIndex(item => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  const updatedItem = {
    id,
    name: req.body.name,
    description: req.body.description,
    price: Number(req.body.price),
    category: req.body.category,
    ingredients: req.body.ingredients,
    available: req.body.available
  };

  menuItems[index] = updatedItem;
  return res.status(200).json(updatedItem);
});

app.delete("/api/menu/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = menuItems.findIndex(item => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  menuItems.splice(index, 1);
  return res.status(200).json({ message: "Menu item deleted" });
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Tasty Bites API running on http://localhost:${PORT}`);
});