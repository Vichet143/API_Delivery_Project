// routes/transporterDeliveryRoutes.js
const router = require("express").Router();

const { acceptDelivery, updateDeliveryStatus, getDriverStats } = require("../controllers/createDeliveryController");


const authenticate = require("../middleware/createdeliveryMiddleware");

router.post("/accept", authenticate, acceptDelivery);

router.patch("/status", authenticate, updateDeliveryStatus);

router.get("/stats", authenticate, getDriverStats);

router.get("/test", (req, res) => {
  console.log("Test route hit");
  res.send("Transporter route working");
});

module.exports = router;
