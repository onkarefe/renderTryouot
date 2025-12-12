const http = require("http");

let lastShopifyOrder = null;

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  // health
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  // Shopify webhook
  if (req.method === "POST" && req.url === "/shopify/webhook") {
    const raw = await readBody(req);
    const data = JSON.parse(raw);

    lastShopifyOrder = {
      id: data.id,
      name: data.name,
      receivedAt: new Date().toISOString(),
    };

    console.log("SHOPIFY ORDER RECEIVED:", lastShopifyOrder);

    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("ok");
    return;
  }

  // main page
  res.writeHead(200, { "Content-Type": "text/plain" });

  if (lastShopifyOrder) {
    res.end(
      `✅ Shopify order received\nOrder: ${lastShopifyOrder.name}\nTime: ${lastShopifyOrder.receivedAt}`
    );
  } else {
    res.end("Render webhook service is running");
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () =>
  console.log("Server running on port", PORT)
);
