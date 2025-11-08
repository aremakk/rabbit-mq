import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectRabbitMQ, sendOrder } from "./rabbitmq.js";

dotenv.config();
const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

await connectRabbitMQ();

app.post("/order", async (req, res) => {
  console.log(" Received POST /order");
  console.log("Body:", req.body);

  try {
    const { region } = req.body;
    if (!region) {
      console.log("Region not provided");
      return res.status(400).json({ error: "Region is required" });
    }

    const order = {
      restaurant: "Example Restaurant",
      courier: "Courier Name",
      foods: ["Pizza", "Burger"],
      status: "New",
      region,
      timestamp: new Date().toISOString(),
    };

    sendOrder(region, order);
    console.log(" Order sent:", order);
    res.json({ message: "Order sent to RabbitMQ", order });
  } catch (error) {
    console.error(" Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`🚀 Server running on port ${process.env.PORT}`);
});
