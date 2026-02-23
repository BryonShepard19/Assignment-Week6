const { body, validationResult } = require("express-validator");

const allowedCategories = ["appetizer", "entree", "dessert", "beverage"];

const menuRules = [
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

module.exports = { menuRules, validateMenuItem };