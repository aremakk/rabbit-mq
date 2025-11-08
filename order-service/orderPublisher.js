import { sendOrder } from "./rabbitmq.js";

export function createOrder(region) {
  const order = {
    restaurant: "Example Restaurant",
    courier: "Courier Name",
    foods: ["Pizza", "Burger"],
    status: "New",
    region,
    timestamp: new Date().toISOString(),
  };

  sendOrder(region, order);
  return order;
}
