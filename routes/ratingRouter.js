const router = require("express").Router();
const { addRating, getAllRatings } = require("../controllers/ratingController");
const ratingMiddleware = require("../middleware/ratingMiddleware");

router.post("/rating", ratingMiddleware, addRating);

router.get("/rating",getAllRatings);

module.exports = router;
