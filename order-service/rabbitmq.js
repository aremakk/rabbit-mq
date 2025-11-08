import amqp from "amqplib";
import dotenv from "dotenv";

dotenv.config();

const EXCHANGE_NAME = "order-topic-exchange";
let channel;

export async function connectRabbitMQ() {
  try {
    const connection = await amqp.connect(process.env.RABBITMQ_URL);
    channel = await connection.createChannel();
    await channel.assertExchange(EXCHANGE_NAME, "topic", { durable: true });
    console.log("✅ Connected to RabbitMQ and exchange created");
  } catch (err) {
    console.error("❌ Failed to connect to RabbitMQ:", err);
  }
}

export async function sendOrder(region, order) {
  if (!channel) throw new Error("RabbitMQ channel not initialized");

  const routingKey = `order.${region}`;
  const queueName = routingKey;

  await channel.assertQueue(queueName, { durable: true });
  await channel.bindQueue(queueName, EXCHANGE_NAME, routingKey);

  // публикуем заказ
  channel.publish(EXCHANGE_NAME, routingKey, Buffer.from(JSON.stringify(order)));
  console.log(`📦 Sent order to ${queueName}`);
}
