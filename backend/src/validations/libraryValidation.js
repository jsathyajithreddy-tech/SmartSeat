import { body } from "express-validator";

export const libraryValidation = [
  body("name").notEmpty().withMessage("Library name is required."),
  body("address").notEmpty().withMessage("Address is required."),
  body("city").notEmpty().withMessage("City is required."),
  body("latitude").isFloat().withMessage("Latitude is required."),
  body("longitude").isFloat().withMessage("Longitude is required."),
  body("type").optional().isIn(["public", "college"]).withMessage("Library type must be public or college."),
  body("collegeName")
    .optional()
    .isString()
    .withMessage("College name must be a string."),
  body("collegeId")
    .optional()
    .isString()
    .withMessage("College ID must be a string."),
  body("allowedDomains")
    .optional()
    .isArray()
    .withMessage("Allowed domains must be an array."),
  body("adminId").optional().isMongoId().withMessage("Admin ID must be valid."),
  body("adminType")
    .optional()
    .isIn(["public", "college"])
    .withMessage("Admin type must be public or college."),
  body("allowedScannerAccess")
    .optional()
    .isBoolean()
    .withMessage("Allowed scanner access must be boolean."),
  body("allowedDomains.*")
    .optional()
    .isString()
    .withMessage("Allowed domains must contain valid domain strings."),
];

export const reviewValidation = [
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5."),
  body("comment").optional().isString(),
];
