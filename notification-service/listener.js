import amqp from "amqplib";
import dotenv from "dotenv";

dotenv.config();

const RABBITMQ_URL = process.env.RABBITMQ_URL;
const EXCHANGE_NAME = "order-topic-exchange"; // одинаковое имя!

async function startListener() {
  const connection = await amqp.connect(RABBITMQ_URL);
  const channel = await connection.createChannel();

  await channel.assertExchange(EXCHANGE_NAME, "topic", { durable: true });

  const { queue } = await channel.assertQueue("", { exclusive: true });

  await channel.bindQueue(queue, EXCHANGE_NAME, "order.#");

  console.log(" Notification service listening for orders...");

  channel.consume(
    queue,
    (msg) => {
      if (msg?.content) {
        const order = JSON.parse(msg.content.toString());
        console.log(`Received order [${order.region}]:`, order);
      }
    },
    { noAck: true }
  );
}

startListener();
